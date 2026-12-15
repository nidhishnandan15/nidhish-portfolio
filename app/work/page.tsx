import type { Metadata } from "next";
import Register from "@/components/Register";
import { allProjects, registerCounts } from "@/data/projects";

export const metadata: Metadata = {
  title: "Drawing register",
  description: `All ${registerCounts.total} records: ${registerCounts.delivered} delivered engagements and ${registerCounts.blueprint} solution blueprints across ${registerCounts.industries} industries, each with full technical breakdown and architecture.`,
};

export default function WorkPage() {
  return (
    <section className="sec">
      <div className="wrap">
        <div className="sec-head">
          <h2>Drawing register</h2>
          <span className="anno">
            {registerCounts.total} RECORDS — {registerCounts.engineering} ENGINEERING /{" "}
            {registerCounts.ai} AI
          </span>
        </div>

        <p className="lede" style={{ marginBottom: "2rem" }}>
          Two classes of record, never mixed. <strong>Delivered</strong> marks engagements I
          shipped, drawn from my own work history. <strong>Blueprint</strong> marks ground-up
          solution architectures I have authored for emerging industries and technologies —
          complete designs, not client deliveries. Each record carries the problem, the approach,
          the build phases, a live architecture schematic, the technology choices and the risks
          with their mitigations.
        </p>

        <Register projects={allProjects} />
      </div>
    </section>
  );
}
