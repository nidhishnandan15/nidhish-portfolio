import Link from "next/link";
import WorkSphere from "@/components/WorkSphere";
import { Reveal } from "@/components/Chrome";
import { methodCounts, stages } from "@/data/methodology";
import { WorkItem } from "@/components/WorkList";
import { profile, roles } from "@/data/profile";
import { deliveredProjects, featuredProjects, registerCounts } from "@/data/projects";

export const metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  const delivered = deliveredProjects.slice(0, 6);
  const otherFeatured = featuredProjects
    .filter((p) => p.recordClass !== "delivered")
    .slice(0, 4);

  return (
    <>
      {/* ------------------------------------------------------------- hero */}
      <section className="hero-photo">
        <picture>
          <source media="(max-width: 860px)" srcSet="/img/portrait-hero-sm.webp" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="hero-photo-img"
            src="/img/portrait-hero.webp"
            alt={`${profile.name}, ${profile.role}`}
            width={1600}
            height={900}
            fetchPriority="high"
          />
        </picture>

        <div className="wrap hero-photo-inner">
          <p className="hero-id">
            <span>{profile.name}</span>
          </p>
          <h1>
            Enterprise products, from requirement to <em>release</em>.
          </h1>
          <p className="hero-photo-sub">
            Developer, Technical Project Manager and Solutions Architect. Ten years building and
            shipping the whole SDLC: code, architecture, delivery governance, QA and release,
            across cloud-native SaaS, ERP, mobile and AI-enabled platforms.
          </p>
          <div className="btns">
            <Link className="btn btn-primary" href="/work/">
              See the work
            </Link>
            <Link className="btn btn-on-dark" href="/contact/">
              Let’s talk
            </Link>
          </div>
        </div>

        <div className="hero-bar">
          <div className="wrap hero-bar-in">
            {profile.metrics.map((m) => (
              <div className="hero-bar-item" key={m.label}>
                <b>
                  {m.value}
                  <i>{m.unit}</i>
                </b>
                <span>{m.label}</span>
              </div>
            ))}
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

      {/* ---------------------------------------------------------- what I do */}
      <section className="band">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <picture>
          <source media="(max-width: 860px)" srcSet="/img/desk-sm.webp" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/desk.webp" alt="" width={1600} height={820} loading="lazy" />
        </picture>
        <div className="wrap band-inner">
          <p className="eyebrow eyebrow-on-dark">What I do</p>
          <h2>
            I turn an ambiguous commercial intention into something an engineer can build
            against.
          </h2>
          <p>
            Then I run the programme that builds it. Requirements, architecture, delivery
            governance, QA and release: cross-functional teams of up to 40, five metro locations
            on one operating model, SAP and NetSuite integrations in production.
          </p>
          <div className="btns mt">
            <Link className="btn btn-on-dark" href="/about/">
              How I work
            </Link>
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------- delivered */}
      <section className="section">
        <div className="wrap">
          <Reveal>
            <p className="eyebrow">Delivered</p>
            <h2 className="section-title">Shipped for clients, running in production</h2>
            <p className="lede" style={{ marginBottom: "2.5rem" }}>
              {registerCounts.delivered} engagements owned end to end: live streaming, ERP with
              SAP, hospital systems, NetSuite operations and an AI-managed SDLC.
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

      {/* -------------------------------------------------- the work, in 3D */}
      <section className="section sphere-section">
        <div className="wrap sphere-grid">
          <Reveal>
            <p className="eyebrow">The register</p>
            <h2 className="section-title" style={{ maxWidth: "18ch" }}>
              Every system I have designed, in one object.
            </h2>
            <p className="lede">
              Each tile is a real architecture: the same drawing that appears on its record page.{" "}
              {registerCounts.total} in total across {registerCounts.industries} industries.
            </p>
            <div className="btns mt">
              <Link className="btn" href="/work/?status=completed">
                Browse all {registerCounts.completed}
              </Link>
            </div>
          </Reveal>
          {/* The sphere used to be an absolutely positioned backdrop across
              the whole section, so it drew centred: under the copy on one
              side and nothing on the other. As a column of its own it has
              its own space to fill. */}
          <div className="sphere-holder">
            <WorkSphere />
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------- architectures */}
      <section className="section">
        <div className="wrap">
          <Reveal>
            <p className="eyebrow">Completed architectures</p>
            <h2 className="section-title">
              {registerCounts.completed} enterprise systems, designed end to end
            </h2>
            <p className="lede" style={{ marginBottom: "2.5rem" }}>
              Grid flexibility, battery passports, post-quantum migration, agentic SDLC. Each with
              the problem, the design, the build sequence and the risk position.
            </p>
            <div className="work-list">
              {otherFeatured.map((p, i) => (
                <WorkItem key={p.ref} p={p} index={i + 1} />
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------- methodology */}
      <section className="section">
        <div className="wrap">
          <Reveal>
            <p className="eyebrow">Methodology</p>
            <h2 className="section-title">How the work actually gets done</h2>
            <p className="lede" style={{ maxWidth: "58ch", marginBottom: "2rem" }}>
              Five stages that run in order, two threads that run across all of them, and
              {" "}{methodCounts.practices} named practices behind them. The method is the
              product as much as the code is.
            </p>
            <ol className="method-brief">
              {stages.map((s) => (
                <li key={s.step}>
                  <span className="method-brief-step">{s.step}</span>
                  <span className="method-brief-name">{s.name}</span>
                  <span className="method-brief-intent">{s.intent}</span>
                </li>
              ))}
            </ol>
            <Link className="btn" href="/about/#methodology">
              Read the full method
            </Link>
          </Reveal>
        </div>
      </section>


      {/* -------------------------------------------------------- experience */}
      <section className="section">
        <div className="wrap">
          <Reveal>
            <p className="eyebrow">Experience</p>
            <h2 className="section-title">Where I have done it</h2>
            {roles.map((r) => (
              <article className="role" key={r.org}>
                <div className="role-when">
                  <b>
                    {r.start} to {r.end}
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

      {/* --------------------------------------------------------------- cta */}
      <section className="band">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/ride.webp" alt="" width={1600} height={900} loading="lazy" />
        <div className="wrap band-inner">
          <p className="eyebrow eyebrow-on-dark">Next</p>
          <h2>
            Have a programme that needs an <em>owner</em>?
          </h2>
          <p>
            Tell me what it is, what is stuck, and when it needs to move. I reply within a working
            day.
          </p>
          <div className="btns mt">
            <Link className="btn btn-primary" href="/contact/">
              Start a conversation
            </Link>
            <a className="btn btn-on-dark" href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
