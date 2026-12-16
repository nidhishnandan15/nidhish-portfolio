import Link from "next/link";
import WorkSphere from "@/components/WorkSphere";
import { Reveal } from "@/components/Chrome";
import { WorkItem } from "@/components/WorkList";
import { profile, roles } from "@/data/profile";
import { deliveredProjects, featuredProjects, registerCounts } from "@/data/projects";

export default function Home() {
  const delivered = deliveredProjects.slice(0, 6);
  const otherFeatured = featuredProjects
    .filter((p) => p.recordClass !== "delivered")
    .slice(0, 4);

  return (
    <>
      {/* ------------------------------------------------------- orange hero */}
      <section className="hero-block">
        <span className="hero-ghost" aria-hidden="true">
          NIDHISH
        </span>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="hero-cutout"
          src="/portrait-cutout.webp"
          alt={`${profile.name}, ${profile.titles[0]}`}
          width={616}
          height={810}
        />

        <div className="wrap hero-block-inner">
          <div className="hero-top-row">
            <p className="hero-statement-top">
              I take enterprise products from requirement to release — owning architecture,
              delivery and the whole SDLC, not a slice of it.
            </p>
            <span className="hero-year">©{new Date().getFullYear()}</span>
          </div>

          <h1 className="hero-block-name">
            Nidhish
            <br />
            Nandan
          </h1>

          <div className="hero-card">
            <div>
              <small>Let’s talk</small>
              <b>{profile.name}</b>
              <span>{profile.titles[0]}</span>
            </div>
            <Link href="/contact/" aria-label="Go to contact">
              ↗
            </Link>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- trust */}
      <section>
        <div className="wrap trust">
          <p className="trust-label">Delivered across</p>
          <div className="trust-items">
            <span>SAP</span>
            <span>NetSuite</span>
            <span>Salesforce</span>
            <span>AWS</span>
            <span>Azure</span>
            <span>GCP</span>
            <span>Jira</span>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ stats */}
      <section className="section">
        <div className="wrap">
          <Reveal>
            <div className="stats">
              {profile.metrics.map((m) => (
                <div className="stat" key={m.label}>
                  <b>
                    {m.value}
                    <i>{m.unit}</i>
                  </b>
                  <span>{m.label}</span>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------- the work, in 3D */}
      <section className="section" style={{ position: "relative", overflow: "hidden" }}>
        <div className="sphere-holder">
          <WorkSphere />
        </div>
        <div className="wrap" style={{ position: "relative", zIndex: 2 }}>
          <Reveal>
            <p className="eyebrow">The register</p>
            <h2 className="section-title" style={{ maxWidth: "18ch" }}>
              Every system I have designed, in one object.
            </h2>
            <p className="lede">
              Each tile is a real architecture — the same drawing that appears on its record
              page. {registerCounts.total} in total across {registerCounts.industries} industries.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ---------------------------------------------------------- what I do */}
      <section className="section">
        <div className="wrap">
          <Reveal>
            <p className="eyebrow">What I do</p>
            <h2 className="section-title" style={{ maxWidth: "22ch" }}>
              I turn an ambiguous commercial intention into something an engineer can build
              against — then run the programme that builds it.
            </h2>
            <p className="lede">
              Requirements, architecture, delivery governance, QA and release. Cross-functional
              teams of up to 40, five metro locations on one operating model, SAP and NetSuite
              integrations in production, and an AI-augmented SDLC applied to live products.
            </p>
            <div className="btns mt">
              <Link className="btn" href="/about/">
                How I work
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* -------------------------------------------------------- delivered */}
      <section className="section">
        <div className="wrap">
          <Reveal>
            <p className="eyebrow">Delivered</p>
            <h2 className="section-title">Shipped for clients, running in production</h2>
            <p className="lede" style={{ marginBottom: "2.5rem" }}>
              {registerCounts.delivered} engagements I delivered end to end — live streaming,
              ERP with SAP, hospital systems, NetSuite operations and AI-managed SDLC.
            </p>
            <div className="work-list">
              {delivered.map((p, i) => (
                <WorkItem key={p.ref} p={p} index={i + 1} />
              ))}
            </div>
            <div className="btns mt">
              <Link className="btn btn-primary" href="/work/?status=delivered">
                All {registerCounts.delivered} delivered
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* -------------------------------------------------------- completed */}
      <section className="section">
        <div className="wrap">
          <Reveal>
            <p className="eyebrow">Completed architectures</p>
            <h2 className="section-title">
              {registerCounts.completed} enterprise systems, designed end to end
            </h2>
            <p className="lede" style={{ marginBottom: "2.5rem" }}>
              Ground-up architectures across {registerCounts.industries} industries — grid
              flexibility, battery passports, post-quantum migration, agentic SDLC. Each with the
              problem, the design, the build sequence and the risk position.
            </p>
            <div className="work-list">
              {otherFeatured.map((p, i) => (
                <WorkItem key={p.ref} p={p} index={i + 1} />
              ))}
            </div>
            <div className="btns mt">
              <Link className="btn" href="/work/?status=completed">
                Browse all {registerCounts.completed}
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------- experience */}
      <section className="section">
        <div className="wrap">
          <Reveal>
            <p className="eyebrow">Experience</p>
            <h2 className="section-title">Where I have done it</h2>
            {roles.map((r) => (
              <article className="role" key={r.org}>
                <div className="role-when">
                  <b>
                    {r.start} — {r.end}
                  </b>
                  {r.location}
                </div>
                <div>
                  <h3>{r.title}</h3>
                  <p className="role-org">{r.org}</p>
                  <p className="muted" style={{ margin: 0, fontSize: "var(--t-sm)" }}>
                    {r.summary}
                  </p>
                </div>
              </article>
            ))}
            <div className="btns mt">
              <Link className="btn" href="/about/#experience">
                Full detail
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* -------------------------------------------------------------- cta */}
      <section className="section">
        <div className="wrap">
          <Reveal>
            <h2 className="shout">
              Let’s <em>talk</em>
            </h2>
            <p className="lede">
              Tell me what the programme is, what is stuck, and when it needs to move. I reply
              within a working day.
            </p>
            <div className="btns mt">
              <Link className="btn btn-primary" href="/contact/">
                Start a conversation
              </Link>
              <a className="btn" href={`mailto:${profile.email}`}>
                {profile.email}
              </a>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
