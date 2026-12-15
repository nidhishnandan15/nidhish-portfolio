import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Payload = {
  name?: string;
  email?: string;
  org?: string;
  subject?: string;
  body?: string;
  /** Honeypot: real people leave this empty. */
  website?: string;
};

/** Where enquiries land. Also the address the Resend account must be registered to
 *  while the default resend.dev sender is in use. */
const TO = "nidhishnandan15@gmail.com";

/**
 * Resend's shared sender works without any domain setup, but it will only deliver
 * to the address the Resend account itself is registered to. That is exactly this
 * case, so the form works with one environment variable and no DNS. Set
 * CONTACT_FROM once a branded domain is verified.
 */
const DEFAULT_FROM = "Portfolio <onboarding@resend.dev>";

function clean(v: unknown, max: number) {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

/**
 * Per-instance flood control. A serverless deployment runs several instances, so
 * this bounds abuse rather than eliminating it — it is the cheap half of the job,
 * and the honeypot plus Resend's own quota cover the rest.
 */
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function rateLimited(key: string) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 2000) {
    // Keep the map from growing without bound on a long-lived instance.
    for (const [k, v] of hits) {
      if (v.every((t) => now - t >= WINDOW_MS)) hits.delete(k);
    }
  }
  return false;
}

function clientKey(request: Request) {
  const fwd = request.headers.get("x-forwarded-for");
  return (fwd?.split(",")[0] ?? request.headers.get("x-real-ip") ?? "unknown").trim();
}

/** Configuration check for the site owner. Reports presence, never values. */
export function GET() {
  const hasKey = Boolean(process.env.RESEND_API_KEY);
  return NextResponse.json({
    configured: hasKey,
    sender: process.env.CONTACT_FROM ? "custom" : "resend.dev default",
    recipient: TO,
    note: hasKey
      ? "The form will send."
      : "RESEND_API_KEY is not set, so the form offers visitors a mailto fallback instead of pretending to send.",
  });
}

export async function POST(request: Request) {
  let payload: Payload;
  try {
    payload = (await request.json()) as Payload;
  } catch {
    return NextResponse.json({ ok: false, error: "Could not read the message." }, { status: 400 });
  }

  if (clean(payload.website, 80)) {
    // Honeypot filled: accept silently so a bot learns nothing.
    return NextResponse.json({ ok: true });
  }

  const name = clean(payload.name, 120);
  const email = clean(payload.email, 160);
  const org = clean(payload.org, 160);
  const subject = clean(payload.subject, 200);
  const body = clean(payload.body, 6000);

  if (!name || !email || !subject || !body) {
    return NextResponse.json(
      { ok: false, error: "Name, email, subject and detail are all needed." },
      { status: 400 },
    );
  }

  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return NextResponse.json({ ok: false, error: "That email address looks wrong." }, { status: 400 });
  }

  // Counted only once the message is well formed, so a visitor who mistypes
  // their address does not spend their allowance on the correction.
  if (rateLimited(clientKey(request))) {
    return NextResponse.json(
      {
        ok: false,
        error: "That is several messages in a short time. Try again shortly, or email me directly.",
      },
      { status: 429 },
    );
  }

  const key = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM || DEFAULT_FROM;

  if (!key) {
    // No provider configured. Say so, so the client can offer a mailto fallback
    // rather than pretending the message was delivered.
    return NextResponse.json({ ok: false, unconfigured: true }, { status: 503 });
  }

  // Header injection guard: a newline in a header-bound value must never pass through.
  const safeSubject = subject.replace(/[\r\n]+/g, " ");
  const safeReplyTo = /[\r\n]/.test(email) ? TO : email;

  const text = [
    `From: ${name}${org ? ` (${org})` : ""}`,
    `Email: ${email}`,
    "",
    body,
  ].join("\n");

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        authorization: `Bearer ${key}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [TO],
        reply_to: safeReplyTo,
        subject: `[Portfolio] ${safeSubject}`,
        text,
      }),
    });

    if (!res.ok) {
      // Log the provider's reason for the owner; never return it to the visitor.
      const detail = await res.text().catch(() => "");
      console.error("[contact] Resend rejected the message", res.status, detail.slice(0, 500));
      return NextResponse.json(
        { ok: false, error: "The message could not be sent just now." },
        { status: 502 },
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[contact] Request to Resend failed", err);
    return NextResponse.json(
      { ok: false, error: "The message could not be sent just now." },
      { status: 502 },
    );
  }
}
