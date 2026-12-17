"use client";

import { useState } from "react";
import { profile } from "@/data/profile";

type State = "idle" | "sending" | "sent" | "error" | "unconfigured";

export default function ContactForm() {
  const [state, setState] = useState<State>("idle");
  const [message, setMessage] = useState("");
  const [draft, setDraft] = useState({
    name: "",
    email: "",
    org: "",
    subject: "",
    body: "",
    // Honeypot. Hidden from people and from assistive technology; bots fill it.
    website: "",
  });

  const mailto = `mailto:${profile.email}?subject=${encodeURIComponent(
    draft.subject || "Enquiry from your portfolio",
  )}&body=${encodeURIComponent(
    `${draft.body}\n\n--\n${draft.name}${draft.org ? `, ${draft.org}` : ""}\n${draft.email}`,
  )}`;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(draft),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; unconfigured?: boolean };
      if (res.ok && data.ok) {
        setState("sent");
        setMessage("Message sent. I reply within a working day.");
        return;
      }
      if (data.unconfigured) {
        setState("unconfigured");
        setMessage(
          "The form is not wired to a mail provider yet. Use the button below to send the same message from your own email client.",
        );
        return;
      }
      setState("error");
      setMessage(data.error ?? "Something went wrong. Email me directly and it will reach me.");
    } catch {
      setState("error");
      setMessage("The message did not send. Email me directly and it will reach me.");
    }
  }

  if (state === "sent") {
    return (
      <div className="form-note" role="status">
        {message}
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate={false}>
      {(state === "error" || state === "unconfigured") && (
        <div className="form-note" role="alert">
          {message}{" "}
          <a href={mailto} style={{ color: "inherit" }}>
            Open it in your email client
          </a>
          , or write to {profile.email}.
        </div>
      )}

      <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", top: 0 }}>
        <label htmlFor="c-website">Leave this field empty</label>
        <input
          id="c-website"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={draft.website}
          onChange={(e) => setDraft({ ...draft, website: e.target.value })}
        />
      </div>

      <div className="field">
        <label htmlFor="c-name">YOUR NAME</label>
        <input
          id="c-name"
          required
          autoComplete="name"
          value={draft.name}
          onChange={(e) => setDraft({ ...draft, name: e.target.value })}
        />
      </div>

      <div className="field">
        <label htmlFor="c-email">EMAIL</label>
        <input
          id="c-email"
          type="email"
          required
          autoComplete="email"
          value={draft.email}
          onChange={(e) => setDraft({ ...draft, email: e.target.value })}
        />
      </div>

      <div className="field">
        <label htmlFor="c-org">ORGANISATION (OPTIONAL)</label>
        <input
          id="c-org"
          autoComplete="organization"
          value={draft.org}
          onChange={(e) => setDraft({ ...draft, org: e.target.value })}
        />
      </div>

      <div className="field">
        <label htmlFor="c-subject">WHAT IS THIS ABOUT</label>
        <input
          id="c-subject"
          required
          placeholder="e.g. ERP programme needs a delivery owner"
          value={draft.subject}
          onChange={(e) => setDraft({ ...draft, subject: e.target.value })}
        />
      </div>

      <div className="field">
        <label htmlFor="c-body">THE DETAIL</label>
        <textarea
          id="c-body"
          required
          placeholder="What is the programme, what is stuck, and when do you need it moving?"
          value={draft.body}
          onChange={(e) => setDraft({ ...draft, body: e.target.value })}
        />
      </div>

      <div className="btn-row">
        <button className="btn btn-primary" type="submit" disabled={state === "sending"}>
          {state === "sending" ? "Sending…" : "Send message"}
        </button>
        <a className="btn" href={mailto}>
          Use my own email client
        </a>
      </div>
    </form>
  );
}
