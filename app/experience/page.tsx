import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/Chrome";
import { profile, roles } from "@/data/profile";
import { deliveredProjects } from "@/data/projects";

export const metadata: Metadata = {
  title: "Experience",
  description:
    "Ten years of delivery: Sr. Technical Project Manager at TryCyfer Technologies, Senior Manager at Antilog Vacations, and Project & Operations Analyst on eClerx (Comcast) engagements.",
};

export default function ExperiencePage() {
  return (
    <>
      <section className="sec">
        <div className="wrap">
          <div className="sec-head">
            <h2>Experience</h2>
            <span className="anno">2017 — PRESENT</span>
          </div>
          <p className="lede">{profile.summary}</p>
        </div>
      </section>

      <section className="sec" style={{ paddingTop: 0, borderTop: 0 }}>
        <div className="wrap">
          {roles.map((r, i) => (
            <Reveal key={r.org} delay={i * 60}>
              <article className="role">
                <div className="role-when">
                  <b>
                    {r.start} — {r.end}
                  </b>
                  {r.location}
                  {r.current && (
                    <>
                      <br />
                      <span className="chip chip--delivered" style={{ marginTop: "0.6rem" }}>
                        <i className="chip-dot" />
                        Current
                      </span>
                    </>
                  )}
                </div>
                <div>
                  <h3>{r.title}</h3>
                  <p className="role-org">{r.org}</p>
                  <p className="dim">{r.summary}</p>
                  <ul className="bullets" style={{ marginTop: "1.25rem" }}>
                    {r.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                  <ul className="artefacts" style={{ marginTop: "1.25rem" }}>
                    {r.stack.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <div className="sec-head">
            <h2>Delivered records</h2>
            <span className="anno">{deliveredProjects.length} ENGAGEMENTS</span>
          </div>
          <p className="lede" style={{ marginBottom: "2rem" }}>
            Every engagement below traces to the roles above, with the full technical breakdown on
            its own record.
          </p>
          <div className="register">
            {deliveredProjects.map((p) => (
              <Link key={p.ref} href={`/work/${p.slug}/`} className="reg-row">
                <span className="ref">{p.ref}</span>
                <h3>{p.title}</h3>
                <p>{p.tagline}</p>
                <span className="reg-meta">{p.context ?? p.industry}</span>
                <span className="reg-meta">{p.period}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <div className="sec-head">
            <h2>Education and languages</h2>
            <span className="anno">BACKGROUND</span>
          </div>
          <div className="cols">
            {profile.education.map((e) => (
              <div className="col" key={e.qualification}>
                <h4>{e.institution.toUpperCase()}</h4>
                <p style={{ margin: 0, fontSize: "var(--t-sm)" }}>{e.qualification}</p>
              </div>
            ))}
            <div className="col">
              <h4>LANGUAGES</h4>
              <p style={{ margin: 0, fontSize: "var(--t-sm)" }}>{profile.languages.join(" · ")}</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
