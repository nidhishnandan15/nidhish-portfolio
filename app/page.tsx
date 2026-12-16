import Link from "next/link";
import Hero3D from "@/components/Hero3D";
import { Reveal } from "@/components/Chrome";
import { WorkItem } from "@/components/WorkList";
import { profile, roles } from "@/data/profile";
import { featuredProjects, registerCounts } from "@/data/projects";

export default function Home() {
  return (
    <>
      <section className="hero">
        <Hero3D />
        <div className="wrap hero-inner">
          <p className="eyebrow">{profile.location} · {profile.availability}</p>
          <h1>Enterprise products, from requirement to release.</h1>
          <p className="hero-sub">
            Technical Program Manager and Solutions Architect. Ten years delivering cloud-native
            SaaS, ERP, mobile and AI-enabled platforms — owning the whole SDLC, not a slice of it.
          </p>
          <div className="btns">
            <Link className="btn btn-primary" href="/work/">
              See the work
            </Link>
            <Link className="btn" href="/contact/">
              Get in touch
            </Link>
          </div>
        </div>
      </section>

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

      <section className="section">
        <div className="wrap">
          <Reveal>
            <p className="eyebrow">What I do</p>
            <h2 className="section-title" style={{ maxWidth: "20ch" }}>
              I turn an ambiguous commercial intention into something an engineer can build
              against — then run the programme that builds it.
            </h2>
            <p className="lede">
              Requirements, architecture, delivery governance, QA and release. I have run
              cross-functional teams of up to 40, opened five metro locations on one operating
              model, and put SAP and NetSuite integrations into production. I was an early adopter
              of AI-augmented development, and I use it where it compounds.
            </p>
            <div className="btns mt">
              <Link className="btn" href="/about/">
                More about how I work
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal>
            <p className="eyebrow">Selected work</p>
            <h2 className="section-title">Delivered and completed</h2>
            <p className="lede" style={{ marginBottom: "2.5rem" }}>
              {registerCounts.total} pieces of work across {registerCounts.industries} industries.{" "}
              {registerCounts.delivered} shipped for clients and running in production;{" "}
              {registerCounts.completed} are enterprise architectures authored end to end.
            </p>
            <div className="work-list">
              {featuredProjects.slice(0, 8).map((p) => (
                <WorkItem key={p.ref} p={p} />
              ))}
            </div>
            <div className="btns mt">
              <Link className="btn" href="/work/">
                All {registerCounts.total}
              </Link>
              <Link className="btn" href="/work/?status=delivered">
                Delivered only
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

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

      <section className="section">
        <div className="wrap">
          <Reveal>
            <h2 className="section-title" style={{ maxWidth: "18ch" }}>
              Have a programme that needs an owner?
            </h2>
            <p className="lede">
              Tell me what is stuck and I will tell you how I would run it. I reply within a
              working day.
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
