import type { Metadata } from "next";
import Link from "next/link";
import { profile, roles, skillGroups } from "@/data/profile";
import { deliveredProjects } from "@/data/projects";

export const metadata: Metadata = {
  title: "Résumé",
  description:
    "Résumé of Nidhish Nandan — Technical Program Manager, Solutions Architect, Product Development & Management, AI-driven SDLC delivery.",
};

export default function ResumePage() {
  return (
    <section className="sec">
      <div className="wrap wrap--narrow">
        <div className="sec-head">
          <h2>Résumé</h2>
          <span className="anno">PRINT-READY — USE YOUR BROWSER’S PRINT TO PDF</span>
        </div>

        <header style={{ marginBottom: "2.5rem" }}>
          <h1 style={{ fontSize: "var(--t-2xl)", marginBottom: "0.5rem" }}>{profile.name}</h1>
          <p className="dim" style={{ marginBottom: "0.5rem" }}>
            {profile.titles.join("  |  ")}
          </p>
          <p className="anno">
            {profile.phone} · <a href={`mailto:${profile.email}`}>{profile.email}</a> ·{" "}
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>{" "}
            ·{" "}
            <a href={profile.github} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>{" "}
            · {profile.location}
          </p>
        </header>

        <section className="block">
          <h2>Professional summary</h2>
          <p className="lede">{profile.summary}</p>
        </section>

        <section className="block">
          <h2>Core skills and technologies</h2>
          <div className="cols">
            {skillGroups.map((g) => (
              <div className="col" key={g.name}>
                <h4>{g.name.toUpperCase()}</h4>
                <p style={{ margin: 0, fontSize: "var(--t-sm)", color: "var(--text-dim)" }}>
                  {g.skills.map((s) => s.name).join(", ")}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="block">
          <h2>AI-driven product development</h2>
          <ul className="bullets">
            <li>
              <strong>Built products from scratch using Claude, full SDLC managed by AI:</strong>{" "}
              architected and shipped the Lead Enrichment Pipeline ground-up with Claude Code
              driving every SDLC stage — BRD and FRD authoring, HLD/LLD architecture, development,
              automated testing and deployment — into a live, source-agnostic, schema-driven ERP
              integration across three to four external APIs.
            </li>
            <li>
              <strong>AI-accelerated delivery across live products:</strong> applied Claude Code
              and OpenAI Codex to accelerate partial development and full delivery management of
              Barseen, Quotivo and KrylinPro, generating requirements, code, test cases and
              technical documentation to compress timelines and raise quality.
            </li>
          </ul>
        </section>

        <section className="block">
          <h2>Professional experience</h2>
          {roles.map((r) => (
            <article key={r.org} style={{ marginBottom: "2rem" }}>
              <h3 style={{ fontSize: "var(--t-md)" }}>{r.title}</h3>
              <p className="anno" style={{ marginBottom: "0.75rem" }}>
                {r.org.toUpperCase()} — {r.location.toUpperCase()} — {r.start.toUpperCase()} TO{" "}
                {r.end.toUpperCase()}
              </p>
              <ul className="bullets">
                {r.points.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
            </article>
          ))}
        </section>

        <section className="block">
          <h2>Key projects</h2>
          <ul className="bullets">
            {deliveredProjects.map((p) => (
              <li key={p.ref}>
                <strong>{p.title}</strong>
                {p.context ? ` — ${p.context}.` : "."} {p.tagline}{" "}
                <Link href={`/work/${p.slug}/`}>Full record ({p.ref})</Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="block">
          <h2>Key achievements</h2>
          <ul className="bullets">
            {profile.achievements.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </section>

        <section className="block">
          <h2>Education and languages</h2>
          <ul className="bullets">
            {profile.education.map((e) => (
              <li key={e.qualification}>
                {e.qualification} — {e.institution}
              </li>
            ))}
            <li>Languages: {profile.languages.join(", ")}</li>
            <li>References: available on request</li>
          </ul>
        </section>

        <div className="btn-row">
          <Link className="btn btn--solid" href="/contact/">
            Get in touch
          </Link>
          <Link className="btn" href="/work/">
            See the full register
          </Link>
        </div>
      </div>
    </section>
  );
}
