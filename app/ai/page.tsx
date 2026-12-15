import type { Metadata } from "next";
import Link from "next/link";
import Schematic from "@/components/Schematic";
import Register from "@/components/Register";
import { Reveal } from "@/components/Chrome";
import { arch } from "@/data/arch";
import { aiProjects } from "@/data/projects";

export const metadata: Metadata = {
  title: "AI practice",
  description:
    "AI-driven SDLC with Claude Code and OpenAI Codex, applied to live products — plus 32 ground-up AI solution blueprints across regulated industries, operations and frontier research.",
};

/** The AI-augmented SDLC as actually practised: AI drafts, the architect decides. */
const aiSdlc = arch(
  [
    ["intake", "Discovery input", 0, 0.16, "client"],
    ["arch", "Architect", 0, 0.5, "client", "Reviews, corrects, decides"],
    ["team", "Engineering squads", 0, 0.84, "client"],
    ["req", "AI requirement authoring", 1, 0.14, "model", "BRD, FRD, SRS"],
    ["des", "AI design authoring", 1, 0.44, "model", "HLD, LLD"],
    ["tc", "AI test case generation", 1, 0.74, "model", "Before implementation"],
    ["doc", "AI documentation", 1, 0.96, "model"],
    ["rev", "Architect review gate", 2, 0.3, "ops", "Nothing proceeds unreviewed"],
    ["code", "AI-assisted development", 2, 0.68, "model", "Claude Code, OpenAI Codex"],
    ["suite", "Automated test suite", 3, 0.28, "service", "The release gate"],
    ["cr", "Code review", 3, 0.62, "ops", "Same standard as any contribution"],
    ["jira", "Jira instrumentation", 3, 0.92, "ops", "Velocity and defect flow"],
    ["rel", "Release", 4, 0.45, "service"],
    ["meas", "Measured effect", 4, 0.82, "ops", "Honest comparison, not anecdote"],
  ],
  [
    "intake>req",
    "req>des",
    "des>tc",
    "req>doc",
    "req>rev",
    "des>rev",
    "tc>rev",
    "rev>code:approved design only",
    "team>code",
    "code>cr",
    "tc>suite",
    "cr>suite",
    "suite>rel:gate",
    "arch>rev",
    "jira~meas",
    "rel>meas",
    "meas>arch",
  ],
);

export default function AiPage() {
  const delivered = aiProjects.filter((p) => p.recordClass === "delivered");

  return (
    <>
      <section className="sec">
        <div className="wrap">
          <div className="sec-head">
            <h2>AI practice</h2>
            <span className="anno">{aiProjects.length} RECORDS</span>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "minmax(0,1fr) minmax(0,1.1fr)",
              gap: "clamp(2rem,5vw,4rem)",
              alignItems: "center",
            }}
          >
            <div>
              <p className="lede">
                I was an early adopter of AI-augmented development, and I use it where it
                compounds: requirements, design and test cases before code, because those
                artefacts constrain everything downstream. Generated output is a draft that passes
                the same review and the same test gate as any contribution. The gate does not move
                for AI.
              </p>
              <p className="lede">
                The three delivered records below are real: a production ERP integration built
                ground-up with Claude Code managing every SDLC stage, an AI claims platform, and
                the AI-accelerated delivery method applied across live products.
              </p>
              <div className="btn-row mt-l">
                <Link className="btn btn--solid" href="/work/ai-accelerated-delivery-programme/">
                  How the method works
                </Link>
              </div>
            </div>
            <Schematic architecture={aiSdlc} height={480} caption="AI-DRIVEN SDLC — HOVER A NODE" />
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <Reveal>
            <div className="sec-head">
              <h2>Delivered with AI</h2>
              <span className="anno">AI / DELIVERED</span>
            </div>
            <div className="register">
              {delivered.map((p) => (
                <Link key={p.ref} href={`/work/${p.slug}/`} className="reg-row">
                  <span className="ref">{p.ref}</span>
                  <h3>{p.title}</h3>
                  <p>{p.tagline}</p>
                  <span className="reg-meta">{p.industry}</span>
                  <span className="chip chip--delivered">
                    <i className="chip-dot" />
                    Delivered
                  </span>
                </Link>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <div className="sec-head">
            <h2>The full AI register</h2>
            <span className="anno">AI / ALL RECORDS</span>
          </div>
          <p className="lede" style={{ marginBottom: "2rem" }}>
            Beyond delivered work, these are ground-up AI solution architectures — the platform
            substrate (agentic SDLC, retrieval, gateways, guardrails, evaluation, governance),
            regulated industry applications, operational and physical-world systems, and frontier
            research. Each carries a full technical breakdown.
          </p>
          <Register projects={aiProjects} showPractice={false} />
        </div>
      </section>
    </>
  );
}
