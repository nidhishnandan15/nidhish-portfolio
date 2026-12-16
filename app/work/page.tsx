import type { Metadata } from "next";
import WorkList from "@/components/WorkList";
import { allProjects, registerCounts } from "@/data/projects";

export const metadata: Metadata = {
  title: "Work",
  description: `${registerCounts.total} pieces of work across ${registerCounts.industries} industries — ${registerCounts.delivered} delivered for clients, ${registerCounts.completed} enterprise architectures authored end to end.`,
};

export default function WorkPage() {
  return (
    <section className="section">
      <div className="wrap">
        <p className="eyebrow">Work</p>
        <h1 className="section-title">{registerCounts.total} pieces of work</h1>
        <p className="lede" style={{ marginBottom: "2.5rem" }}>
          <strong>Delivered</strong> ({registerCounts.delivered}) means shipped for a client and
          running in production. <strong>Completed</strong> ({registerCounts.completed}) means the
          enterprise architecture was authored end to end — problem, design, build sequence, risk
          position. Every entry opens to the full technical breakdown.
        </p>
        <WorkList projects={allProjects} />
      </div>
    </section>
  );
}
