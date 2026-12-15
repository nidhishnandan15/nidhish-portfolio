import type { Metadata } from "next";
import Link from "next/link";
import { profile } from "@/data/profile";
import { registerCounts } from "@/data/projects";

export const metadata: Metadata = {
  title: "About",
  description:
    "How Nidhish Nandan works: end-to-end SDLC ownership, architecture before code, delivery health as an instrument reading, and AI inside the process rather than beside it.",
};

export default function AboutPage() {
  return (
    <>
      <section className="sec">
        <div className="wrap wrap--narrow">
          <p className="anno" style={{ marginBottom: "1.25rem" }}>
            ABOUT — {profile.location.toUpperCase()}
          </p>
          <h1 style={{ fontSize: "var(--t-3xl)", marginBottom: "1.5rem" }}>
            I own the whole path from a conversation with a CXO to a release in production.
          </h1>

          <p className="lede">
            Most delivery problems are not engineering problems. They are decisions nobody made,
            dependencies nobody tracked, and requirements that were clear to the person who wrote
            them and to nobody else. My job is to remove that — to turn an ambiguous commercial
            intention into something an engineer can build against, then run the programme that
            builds it.
          </p>

          <h2 style={{ fontSize: "var(--t-lg)", marginTop: "3rem", marginBottom: "0.75rem" }}>
            Architecture before code
          </h2>
          <p className="lede">
            I decide the shape of a system before anyone writes against it: the integration
            contracts, where the system of record sits, what happens when a dependency fails. On
            an ERP programme the hardest question is rarely technical — it is which system owns
            the material master. Settling that first is worth more than any framework choice.
          </p>

          <h2 style={{ fontSize: "var(--t-lg)", marginTop: "3rem", marginBottom: "0.75rem" }}>
            Delivery health as an instrument reading
          </h2>
          <p className="lede">
            I own Jira as the delivery backbone rather than as a reporting chore. Boards,
            workflows, definitions of done and dashboards are standardised so a status means the
            same thing in every squad, and health reports to leadership and clients come from live
            data instead of an authored deck. That removes the incentive to present a status
            rather than report one.
          </p>

          <h2 style={{ fontSize: "var(--t-lg)", marginTop: "3rem", marginBottom: "0.75rem" }}>
            AI inside the process, not beside it
          </h2>
          <p className="lede">
            I use Claude Code and OpenAI Codex across the SDLC — requirements, design, test cases,
            documentation and code. The discipline is simple: AI drafts, the architect decides,
            and the test suite is the gate. I have shipped a production ERP integration built
            ground-up this way, and applied the method to live products without loosening the
            quality bar.
          </p>

          <h2 style={{ fontSize: "var(--t-lg)", marginTop: "3rem", marginBottom: "0.75rem" }}>
            About this register
          </h2>
          <p className="lede">
            This site is organised as a drawing register because that is how I think about work:
            numbered records, each with a problem, an architecture, a build sequence and a risk
            position. {registerCounts.delivered} records are engagements I delivered. The other{" "}
            {registerCounts.blueprint} are solution blueprints — ground-up architectures I have
            authored for emerging industries and technologies, from grid flexibility and battery
            passports to agentic SDLC and post-quantum migration. They are design work, clearly
            labelled as such, and they are here because architecture is the part of this job I
            would do anyway.
          </p>

          <div className="btn-row mt-l">
            <Link className="btn btn--solid" href="/work/">
              Open the register
            </Link>
            <Link className="btn" href="/resume/">
              Résumé
            </Link>
            <Link className="btn" href="/contact/">
              Contact
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
