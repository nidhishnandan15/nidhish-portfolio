import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/Chrome";
import { skillGroups } from "@/data/profile";
import { registerCounts } from "@/data/projects";

export const metadata: Metadata = {
  title: "Capabilities",
  description:
    "The full capability matrix: programme management, Agile delivery and Jira, architecture and engineering, AI and development tooling, requirements, enterprise platforms, cloud and DevOps, and governance.",
};

const total = skillGroups.reduce((n, g) => n + g.skills.length, 0);

function Depth({ n }: { n: 1 | 2 | 3 }) {
  return (
    <span className="depth" aria-label={`Depth ${n} of 3`}>
      {[1, 2, 3].map((i) => (
        <i key={i} data-on={i <= n} />
      ))}
    </span>
  );
}

export default function CapabilitiesPage() {
  return (
    <section className="sec">
      <div className="wrap">
        <div className="sec-head">
          <h2>Capability matrix</h2>
          <span className="anno">
            {total} CAPABILITIES — {skillGroups.length} GROUPS
          </span>
        </div>

        <p className="lede" style={{ marginBottom: "1rem" }}>
          Each group opens with what it buys the business, because a list of tools is not a
          capability. Depth marks are honest: three means I have owned it end to end on delivered
          work, two means I have worked in it substantially, one means working familiarity.
        </p>
        <p className="lede">
          Every capability here is exercised somewhere in the{" "}
          <Link href="/work/">{registerCounts.total}-record register</Link>.
        </p>

        <div className="mt-l">
          {skillGroups.map((g, gi) => (
            <Reveal key={g.name} delay={gi * 40}>
              <section className="skill-group">
                <h3>{g.name}</h3>
                <p className="lede">{g.intent}</p>
                <ul className="skill-list">
                  {g.skills.map((s) => (
                    <li className="skill" key={s.name} title={s.note}>
                      <Depth n={s.depth} />
                      <span>{s.name}</span>
                      {s.note && <span className="anno">{s.note}</span>}
                    </li>
                  ))}
                </ul>
              </section>
            </Reveal>
          ))}
        </div>

        <div className="btn-row mt-l">
          <Link className="btn btn--solid" href="/work/">
            See it applied — {registerCounts.total} records
          </Link>
          <Link className="btn" href="/contact/">
            Discuss a mandate
          </Link>
        </div>
      </div>
    </section>
  );
}
