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

const TO = "nidhishnandan15@gmail.com";

function clean(v: unknown, max: number) {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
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

  const key = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM; // e.g. "Portfolio <site@yourdomain.com>"

  if (!key || !from) {
    // No mail provider configured yet. Tell the client so it offers a mailto fallback
    // rather than pretending the message was delivered.
    return NextResponse.json({ ok: false, unconfigured: true }, { status: 503 });
  }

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
        reply_to: email,
        subject: `[Portfolio] ${subject}`,
        text,
      }),
    });

    if (!res.ok) {
      return NextResponse.json(
        { ok: false, error: "The mail provider refused the message." },
        { status: 502 },
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, error: "The message could not be sent just now." },
      { status: 502 },
    );
  }
}
