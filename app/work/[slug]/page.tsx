import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Schematic from "@/components/Schematic";
import { allProjects, neighbours, projectBySlug } from "@/data/projects";
import { statusOf } from "@/data/status";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return allProjects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const p = projectBySlug(slug);
  if (!p) return { title: "Not found" };
  return {
    title: p.title,
    description: `${p.tagline} ${statusOf(p.recordClass).label} work in ${p.industry}.`,
    openGraph: { title: p.title, description: p.tagline },
  };
}

export default async function WorkDetail({ params }: Params) {
  const { slug } = await params;
  const p = projectBySlug(slug);
  if (!p) notFound();

  const { prev, next } = neighbours(slug);
  const s = statusOf(p.recordClass);

  return (
    <article>
      <div className="wrap detail-head">
        <Link href="/work/" className="eyebrow" style={{ display: "inline-block" }}>
          ← All work
        </Link>
        <h1>{p.title}</h1>
        <p className="lede" style={{ fontSize: "var(--t-md)" }}>
          {p.tagline}
        </p>
        <div className="work-meta" style={{ marginTop: "1.25rem" }}>
          <span className="pill" data-tone={s.tone}>
            <i />
            {s.label}
          </span>
          <span>{s.meaning}</span>
        </div>
      </div>

      <div className="wrap" style={{ marginBottom: "clamp(2.5rem,5vw,4rem)" }}>
        <Schematic architecture={p.architecture} height={480} caption="System architecture" compact />
      </div>

      <section className="wrap" style={{ paddingBottom: "clamp(3rem,6vw,5rem)" }}>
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
              <h2>How it was built</h2>
              <div className="phases">
                {p.phases.map((ph) => (
                  <div className="phase" key={ph.name}>
                    <div>
                      <h3>{ph.name}</h3>
                      <p>{ph.detail}</p>
                      <ul className="tags">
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
                    <h4>{g.group}</h4>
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
                <ul className="tags">
                  {p.integrations.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="block">
              <h2>Outcomes</h2>
              <ul className="bullets">
                {p.outcomes.map((o) => (
                  <li key={o}>{o}</li>
                ))}
              </ul>
            </div>

            <div className="block">
              <h2>Risks and mitigations</h2>
              {p.risks.map((r) => (
                <div className="risk" key={r.risk}>
                  <b>{r.risk}</b>
                  <p>{r.mitigation}</p>
                </div>
              ))}
            </div>
          </div>

          <aside>
            <dl className="facts">
              <div>
                <dt>Status</dt>
                <dd>{s.label}</dd>
              </div>
              <div>
                <dt>Practice</dt>
                <dd>{p.practice === "ai" ? "AI" : "Engineering"}</dd>
              </div>
              <div>
                <dt>Industry</dt>
                <dd>{p.industry}</dd>
              </div>
              {p.context && (
                <div>
                  <dt>Context</dt>
                  <dd>{p.context}</dd>
                </div>
              )}
              <div>
                <dt>Period</dt>
                <dd>{p.period}</dd>
              </div>
              <div>
                <dt>Role</dt>
                <dd>{p.role}</dd>
              </div>
              <div>
                <dt>Tags</dt>
                <dd>
                  <ul className="tags" style={{ marginTop: "0.4rem" }}>
                    {p.tags.map((t) => (
                      <li key={t}>
                        <Link href={`/work/?q=${encodeURIComponent(t)}`}>{t}</Link>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <p className="eyebrow">Keep reading</p>
          <div className="work-list">
            {prev && (
              <Link href={`/work/${prev.slug}/`} className="work-item">
                <div>
                  <h3>{prev.title}</h3>
                  <p>{prev.tagline}</p>
                  <div className="work-meta">
                    <span>{prev.industry}</span>
                  </div>
                </div>
                <div className="work-right">
                  <span className="pill" data-tone={statusOf(prev.recordClass).tone}>
                    <i />
                    {statusOf(prev.recordClass).short}
                  </span>
                </div>
              </Link>
            )}
            {next && (
              <Link href={`/work/${next.slug}/`} className="work-item">
                <div>
                  <h3>{next.title}</h3>
                  <p>{next.tagline}</p>
                  <div className="work-meta">
                    <span>{next.industry}</span>
                  </div>
                </div>
                <div className="work-right">
                  <span className="pill" data-tone={statusOf(next.recordClass).tone}>
                    <i />
                    {statusOf(next.recordClass).short}
                  </span>
                </div>
              </Link>
            )}
          </div>
        </div>
      </section>
    </article>
  );
}
