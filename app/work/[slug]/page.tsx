import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Schematic from "@/components/Schematic";
import { allProjects, neighbours, projectBySlug } from "@/data/projects";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return allProjects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const p = projectBySlug(slug);
  if (!p) return { title: "Record not found" };
  return {
    title: `${p.ref} — ${p.title}`,
    description: `${p.tagline} ${p.recordClass === "delivered" ? "Delivered engagement" : "Solution blueprint"} in ${p.industry}. ${p.problem.slice(0, 140)}…`,
    openGraph: { title: `${p.ref} — ${p.title}`, description: p.tagline },
  };
}

export default async function RecordPage({ params }: Params) {
  const { slug } = await params;
  const p = projectBySlug(slug);
  if (!p) notFound();

  const { prev, next } = neighbours(slug);
  const delivered = p.recordClass === "delivered";

  return (
    <article>
      {/* ---------------------------------------------------------- header */}
      <section className="sec" style={{ paddingBottom: "clamp(2rem,4vw,3rem)" }}>
        <div className="wrap">
          <p style={{ marginBottom: "1rem", display: "flex", gap: "0.75rem", alignItems: "center", flexWrap: "wrap" }}>
            <Link href="/work/" className="anno" style={{ textDecoration: "none" }}>
              ← REGISTER
            </Link>
            <span className="ref">{p.ref}</span>
            <span className={`chip chip--${p.recordClass}`}>
              <i className="chip-dot" />
              {delivered ? "Delivered engagement" : "Solution blueprint"}
            </span>
          </p>

          <h1 style={{ fontSize: "var(--t-3xl)", marginBottom: "0.75rem", maxWidth: "20ch" }}>
            {p.title}
          </h1>
          <p className="lede" style={{ fontSize: "var(--t-lg)", lineHeight: 1.4 }}>
            {p.tagline}
          </p>

          {!delivered && (
            <p className="form-note" style={{ marginTop: "1.5rem", maxWidth: "60ch" }}>
              This is a solution architecture authored by Nidhish for an emerging industry — a
              complete, ground-up design. It is not a record of a client engagement. Delivered work
              is marked separately throughout the register.
            </p>
          )}
        </div>
      </section>

      {/* -------------------------------------------------------- schematic */}
      <section className="sec" style={{ paddingBlock: 0, borderTop: 0 }}>
        <div className="wrap">
          <Schematic architecture={p.architecture} height={520} caption={`${p.ref} — SYSTEM ARCHITECTURE`} />
        </div>
      </section>

      {/* ------------------------------------------------------------ body */}
      <section className="sec">
        <div className="wrap">
          <div className="detail-grid">
            <div>
              <div className="block">
                <h2>The problem</h2>
                <p className="lede">{p.problem}</p>
              </div>

              <div className="block">
                <h2>The approach</h2>
                <p className="lede">{p.approach}</p>
              </div>

              <div className="block">
                <h2>Solution breakdown</h2>
                <div className="phases">
                  {p.phases.map((ph) => (
                    <div className="phase" key={ph.name}>
                      <div>
                        <h3>{ph.name}</h3>
                        <p>{ph.detail}</p>
                        <ul className="artefacts">
                          {ph.artefacts.map((a) => (
                            <li key={a}>{a}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="block">
                <h2>Technology and method</h2>
                <div className="cols">
                  {p.stack.map((g) => (
                    <div className="col" key={g.group}>
                      <h4>{g.group.toUpperCase()}</h4>
                      <ul>
                        {g.items.map((i) => (
                          <li key={i}>{i}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              {p.integrations && p.integrations.length > 0 && (
                <div className="block">
                  <h2>Integrates with</h2>
                  <ul className="artefacts">
                    {p.integrations.map((i) => (
                      <li key={i}>{i}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="block">
                <h2>{delivered ? "Outcomes" : "Target outcomes"}</h2>
                <ul className="bullets">
                  {p.outcomes.map((o) => (
                    <li key={o}>{o}</li>
                  ))}
                </ul>
              </div>

              <div className="block">
                <h2>Risks and mitigations</h2>
                <div className="risks">
                  {p.risks.map((r) => (
                    <div className="risk" key={r.risk}>
                      <b>{r.risk}</b>
                      <p>{r.mitigation}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ------------------------------------------------------ aside */}
            <aside className="aside">
              <dl>
                <div>
                  <dt>REFERENCE</dt>
                  <dd className="ref">{p.ref}</dd>
                </div>
                <div>
                  <dt>PRACTICE</dt>
                  <dd>{p.practice === "ai" ? "AI" : "Engineering"}</dd>
                </div>
                <div>
                  <dt>INDUSTRY</dt>
                  <dd>{p.industry}</dd>
                </div>
                {p.context && (
                  <div>
                    <dt>CONTEXT</dt>
                    <dd>{p.context}</dd>
                  </div>
                )}
                <div>
                  <dt>PERIOD</dt>
                  <dd>{p.period}</dd>
                </div>
                <div>
                  <dt>ROLE</dt>
                  <dd>{p.role}</dd>
                </div>
                <div>
                  <dt>TAGS</dt>
                  <dd>
                    <ul className="artefacts" style={{ marginTop: "0.3rem" }}>
                      {p.tags.map((t) => (
                        <li key={t}>
                          <Link
                            href={`/work/?q=${encodeURIComponent(t)}`}
                            style={{ textDecoration: "none", color: "inherit" }}
                          >
                            {t}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              </dl>
            </aside>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------ prev / next */}
      <section className="sec">
        <div className="wrap">
          <div className="sec-head">
            <h2 style={{ fontSize: "var(--t-lg)" }}>Adjacent records</h2>
            <span className="anno">REGISTER / NAVIGATION</span>
          </div>
          <div className="register">
            {prev && (
              <Link href={`/work/${prev.slug}/`} className="reg-row">
                <span className="ref">← {prev.ref}</span>
                <h3>{prev.title}</h3>
                <p>{prev.tagline}</p>
                <span className="reg-meta">{prev.industry}</span>
                <span className={`chip chip--${prev.recordClass}`}>
                  <i className="chip-dot" />
                  {prev.recordClass === "delivered" ? "Delivered" : "Blueprint"}
                </span>
              </Link>
            )}
            {next && (
              <Link href={`/work/${next.slug}/`} className="reg-row">
                <span className="ref">{next.ref} →</span>
                <h3>{next.title}</h3>
                <p>{next.tagline}</p>
                <span className="reg-meta">{next.industry}</span>
                <span className={`chip chip--${next.recordClass}`}>
                  <i className="chip-dot" />
                  {next.recordClass === "delivered" ? "Delivered" : "Blueprint"}
                </span>
              </Link>
            )}
          </div>
        </div>
      </section>
    </article>
  );
}
