import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import WorkList from "@/components/WorkList";
import { allProjects, registerCounts } from "@/data/projects";

export const metadata: Metadata = {
  alternates: { canonical: "/work/" },
  title: "Work",
  description: `${registerCounts.total} pieces of work across ${registerCounts.industries} industries: ${registerCounts.delivered} delivered for clients, ${registerCounts.completed} enterprise architectures authored end to end.`,
};

export default function WorkPage() {
  return (
    <>
      <PageHeader
        image="head-work"
        eyebrow="Work"
        title={<>{registerCounts.total} systems, <em>documented</em>.</>}
      >
        <p>
          <strong>Delivered</strong> ({registerCounts.delivered}) means shipped for a client and
          running in production. <strong>Completed</strong> ({registerCounts.completed}) means the
          enterprise architecture was authored end to end.
        </p>
      </PageHeader>

      <section className="section">
        <div className="wrap">
          <p className="lede" style={{ marginBottom: "2.5rem" }}>
            Every entry opens to the full technical breakdown: the problem, the approach, a
            phased build sequence, a live architecture diagram, the technology choices, the
            outcomes and the risks with their mitigations.
          </p>
          <WorkList projects={allProjects} />
        </div>
      </section>
    </>
  );
}
