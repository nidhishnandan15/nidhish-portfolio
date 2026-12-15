import Link from "next/link";
import DepthField from "@/components/DepthField";
import Schematic from "@/components/Schematic";
import { Reveal } from "@/components/Chrome";
import { RegisterRow } from "@/components/Register";
import { arch } from "@/data/arch";
import { profile, roles, skillGroups } from "@/data/profile";
import { featuredProjects, registerCounts } from "@/data/projects";

/** The delivery model Nidhish actually runs, drawn as a schematic. */
const deliveryModel = arch(
  [
    ["cxo", "CXO & stakeholders", 0, 0.14, "client"],
    ["prod", "Product", 0, 0.46, "client"],
    ["client", "Clients", 0, 0.8, "client"],
    ["disc", "Requirement analysis", 1, 0.1, "edge", "Discovery, constraints, success criteria"],
    ["docs", "BRD / FRD / SRS", 1, 0.44, "service", "AI-authored, architect-reviewed"],
    ["arch", "Solution architecture", 1, 0.78, "service", "HLD, LLD, integration contracts"],
    ["jira", "Jira delivery backbone", 2, 0.12, "ops", "Boards, workflows, sprints, dashboards"],
    ["squads", "Parallel squads", 2, 0.44, "service", "18 to 40+ across engineering, QA, design"],
    ["ai", "AI-assisted build", 2, 0.78, "model", "Claude Code, OpenAI Codex"],
    ["qa", "QA & test gate", 3, 0.2, "service", "Generated cases, regression gate"],
    ["rel", "Release management", 3, 0.52, "service", "Phased, zero-downtime where needed"],
    ["ent", "Enterprise integration", 3, 0.84, "external", "SAP, NetSuite, Salesforce"],
    ["prodn", "Production", 4, 0.38, "service"],
    ["kpi", "KPI & delivery health", 4, 0.74, "ops", "Published weekly to leadership and clients"],
  ],
  [
    "cxo>disc",
    "prod>docs",
    "client>disc",
    "disc>docs",
    "docs>arch",
    "docs>jira:epics and stories",
    "arch>squads",
    "arch>ai",
    "jira>squads",
    "squads>qa",
    "ai>qa:same gate",
    "qa>rel",
    "arch>ent:contracts",
    "rel>prodn",
    "ent>prodn",
    "prodn~kpi:telemetry",
    "kpi>cxo:delivery health",
    "jira~kpi",
  ],
);

export default function Home() {
  const topSkills = skillGroups.slice(0, 4);

  return (
    <>
      {/* ------------------------------------------------------------ hero */}
      <section className="hero">
        <DepthField />
        <div className="wrap" style={{ position: "relative", zIndex: 1 }}>
          <div className="hero-grid">
            <div>
              <p className="anno" style={{ marginBottom: "1.25rem" }}>
                SHEET 01 — {profile.location.toUpperCase()} — {profile.availability.toUpperCase()}
              </p>
              <h1>
                I take enterprise products from requirement to release — and I run the whole
                SDLC with AI inside it.
              </h1>
              <p className="hero-sub">
                Technical Program Manager and Solutions Architect. Ten years of cloud-native SaaS,
                ERP, mobile and AI-enabled delivery across global markets.
              </p>
              <div className="hero-titles">
                {profile.titles.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
              <div className="btn-row">
                <Link className="btn btn--solid" href="/work/">
                  Open the register — {registerCounts.total} records
                </Link>
                <Link className="btn" href="/contact/">
                  Start a conversation
                </Link>
              </div>
            </div>

            <div>
              <Schematic
                architecture={deliveryModel}
                height={470}
                caption="HOW DELIVERY RUNS — HOVER A NODE"
              />
            </div>
          </div>

          <div className="metrics mt-l">
            {profile.metrics.map((m) => (
              <div className="metric" key={m.label}>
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

      {/* ---------------------------------------------------------- summary */}
      <section className="sec">
        <div className="wrap">
          <Reveal>
            <div className="sec-head">
              <h2>What I do</h2>
              <span className="anno">PROFILE / 01</span>
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "minmax(0,1.2fr) minmax(0,1fr)",
                gap: "clamp(2rem,5vw,4rem)",
                alignItems: "start",
              }}
            >
              <div>
                <p className="lede">{profile.summary}</p>
                <ul className="bullets mt-l">
                  {profile.achievements.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </div>
              <div className="cols" style={{ gridTemplateColumns: "1fr" }}>
                {topSkills.map((g) => (
                  <div className="col" key={g.name}>
                    <h4>{g.name.toUpperCase()}</h4>
                    <p style={{ fontSize: "var(--t-sm)", color: "var(--text-dim)", margin: 0 }}>
                      {g.intent}
                    </p>
                  </div>
                ))}
                <div className="col">
                  <Link className="btn" href="/capabilities/" style={{ width: "100%", justifyContent: "center" }}>
                    Full capability matrix
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* --------------------------------------------------------- register */}
      <section className="sec">
        <div className="wrap">
          <Reveal>
            <div className="sec-head">
              <h2>Selected records</h2>
              <p className="lede" style={{ flexBasis: "100%", order: 3, marginTop: "0.5rem" }}>
                The register holds {registerCounts.engineering} engineering and {registerCounts.ai}{" "}
                AI records across {registerCounts.industries} industries.{" "}
                {registerCounts.delivered} are engagements I delivered; the rest are ground-up
                solution blueprints for emerging industries and technologies. Every record is
                labelled, so you always know which you are reading.
              </p>
              <span className="anno">REGISTER / EXTRACT</span>
            </div>
            <div className="register">
              {featuredProjects.map((p) => (
                <RegisterRow key={p.ref} p={p} />
              ))}
            </div>
            <div className="btn-row mt-l">
              <Link className="btn" href="/work/">
                All {registerCounts.total} records
              </Link>
              <Link className="btn" href="/work/?class=delivered">
                Delivered only
              </Link>
              <Link className="btn" href="/ai/">
                AI practice
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------- experience */}
      <section className="sec">
        <div className="wrap">
          <Reveal>
            <div className="sec-head">
              <h2>Where I have done it</h2>
              <span className="anno">EXPERIENCE / SUMMARY</span>
            </div>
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
                  <p className="dim" style={{ marginBottom: 0 }}>
                    {r.summary}
                  </p>
                </div>
              </article>
            ))}
            <div className="btn-row mt-l">
              <Link className="btn" href="/experience/">
                Full experience detail
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* -------------------------------------------------------------- cta */}
      <section className="sec">
        <div className="wrap">
          <Reveal>
            <div style={{ maxWidth: "44ch" }}>
              <h2 style={{ fontSize: "var(--t-2xl)", marginBottom: "1rem" }}>
                Have a programme that needs an owner?
              </h2>
              <p className="lede">
                I take end-to-end accountability: requirements, architecture, delivery governance,
                QA and release. Tell me what is stuck and I will tell you how I would run it.
              </p>
              <div className="btn-row mt-l">
                <Link className="btn btn--solid" href="/contact/">
                  Get in touch
                </Link>
                <a className="btn" href={`mailto:${profile.email}`}>
                  {profile.email}
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
