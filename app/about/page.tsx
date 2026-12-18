import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import { Reveal } from "@/components/Chrome";
import { methodCounts, stages, threads } from "@/data/methodology";
import { profile, roles, skillGroups } from "@/data/profile";
import { deliveredProjects, registerCounts } from "@/data/projects";

export const metadata: Metadata = {
  alternates: { canonical: "/about/" },
  title: "About",
  description:
    "How Nidhish Nandan works, where he has worked, and what he can do: ten years of enterprise SaaS, ERP and AI-enabled delivery, with the full capability matrix and résumé.",
};

const skillCount = skillGroups.reduce((n, g) => n + g.skills.length, 0);

export default function AboutPage() {
  return (
    <>
      <PageHeader
        image="head-about"
        eyebrow="About"
        title={<>I own the whole path from a conversation with a CXO to a <em>release</em>.</>}
      />

      {/* ------------------------------------------------------------ intro */}
      <section className="section">
        <div className="wrap-narrow">
          <p className="lede">{profile.summary}</p>

          <h2 style={{ fontSize: "var(--t-lg)", marginTop: "3rem", marginBottom: "0.75rem" }}>
            Architecture before code
          </h2>
          <p className="lede">
            I decide the shape of a system before anyone writes against it: the integration
            contracts, where the system of record sits, what happens when a dependency fails. On
            an ERP programme the hardest question is rarely technical: it is which system owns
            the material master. Settling that first is worth more than any framework choice.
          </p>

          <h2 style={{ fontSize: "var(--t-lg)", marginTop: "2.5rem", marginBottom: "0.75rem" }}>
            Delivery health as a measurement
          </h2>
          <p className="lede">
            I own Jira as the delivery backbone rather than as a reporting chore. Boards,
            workflows, definitions of done and dashboards are standardised so a status means the
            same thing in every squad, and health reports to leadership and clients come from live
            data instead of an authored deck.
          </p>

          <h2 style={{ fontSize: "var(--t-lg)", marginTop: "2.5rem", marginBottom: "0.75rem" }}>
            AI inside the process, not beside it
          </h2>
          <p className="lede">
            I use Claude Code and OpenAI Codex across the SDLC: requirements, design, test cases,
            documentation and code. The discipline is simple: AI drafts, the architect decides,
            and the test suite is the gate. I have shipped a production ERP integration built
            ground-up this way, and applied the method to live products without loosening the
            quality bar.
          </p>

          <h2 style={{ fontSize: "var(--t-lg)", marginTop: "2.5rem", marginBottom: "0.75rem" }}>
            About the work on this site
          </h2>
          <p className="lede">
            {registerCounts.delivered} pieces are engagements I delivered for clients, running in
            production. The other {registerCounts.completed} are enterprise architectures I
            authored end to end for emerging industries and technologies: grid flexibility,
            battery passports, post-quantum migration, agentic SDLC and more. Each carries the
            problem, the design, the build sequence and the risk position. Both are finished work;
            the labels tell you which kind.
          </p>
        </div>
      </section>

      {/* ------------------------------------------------------- experience */}
      <section className="section" id="experience">
        <div className="wrap">
          <Reveal>
            <p className="eyebrow">Experience</p>
            <h2 className="section-title">2017 to today</h2>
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
                  <ul className="bullets">
                    {r.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                  <ul className="tags mt-s">
                    {r.stack.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------ achievements */}
      <section className="section">
        <div className="wrap">
          <Reveal>
            <p className="eyebrow">Achievements</p>
            <h2 className="section-title">What it added up to</h2>
            <ul className="bullets">
              {profile.achievements.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
            <div className="btns mt">
              <Link className="btn" href="/work/?status=delivered">
                The {deliveredProjects.length} delivered engagements
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------- methodology */}
      <section className="section" id="methodology">
        <div className="wrap">
          <Reveal>
            <p className="eyebrow">Methodology</p>
            <h2 className="section-title">How the work actually gets done</h2>
            <p className="lede" style={{ marginBottom: "2.5rem" }}>
              Five stages that run in order, and two threads that run across all of them,
              {" "}{methodCounts.practices} named practices and {methodCounts.artefacts} artefacts
              a client can actually review. This is the method I bring on day one, not a framework
              I quote.
            </p>

            <ol className="method">
              {stages.map((st) => (
                <li className="method-stage" key={st.step}>
                  <div className="method-step" aria-hidden="true">
                    {st.step}
                  </div>
                  <div className="method-body">
                    <h3>{st.name}</h3>
                    <p className="method-intent">{st.intent}</p>
                    <p>{st.body}</p>
                    <div className="method-cols">
                      <div>
                        <h4>Practice</h4>
                        <ul className="skills">
                          {st.practice.map((x) => (
                            <li key={x}>{x}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h4>Artefacts</h4>
                        <ul className="skills">
                          {st.artefacts.map((x) => (
                            <li key={x} data-core="true">
                              {x}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ol>

            <h3 className="method-thread-head">Running across every stage</h3>
            <div className="method-threads">
              {threads.map((t) => (
                <section className="method-thread" key={t.name}>
                  <h4>{t.name}</h4>
                  <p className="method-intent">{t.intent}</p>
                  <p>{t.body}</p>
                  <ul className="skills">
                    {t.practice.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </Reveal>
        </div>
      </section>


      {/* ------------------------------------------------------ capabilities */}
      <section className="section" id="capabilities">
        <div className="wrap">
          <Reveal>
            <p className="eyebrow">Capabilities</p>
            <h2 className="section-title">{skillCount} capabilities, {skillGroups.length} groups</h2>
            <p className="lede" style={{ marginBottom: "1rem" }}>
              Each group opens with what it buys the business, because a list of tools is not a
              capability. Highlighted entries are ones I have owned end to end on delivered work.
            </p>
            {skillGroups.map((g) => (
              <section className="skill-group" key={g.name}>
                <h3>{g.name}</h3>
                <p>{g.intent}</p>
                <ul className="skills">
                  {g.skills.map((s) => (
                    <li key={s.name} data-core={s.depth === 3} title={s.note}>
                      {s.name}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </Reveal>
        </div>
      </section>

      {/* ----------------------------------------------------------- résumé */}
      <section className="section" id="resume">
        <div className="wrap-narrow">
          <Reveal>
            <p className="eyebrow">Résumé</p>
            <h2 className="section-title">Education and languages</h2>
            <ul className="bullets">
              {profile.education.map((e) => (
                <li key={e.qualification}>
                  {e.qualification}, {e.institution}
                </li>
              ))}
              <li>Languages: {profile.languages.join(", ")}</li>
              <li>References: available on request</li>
            </ul>
            <p className="faint mt" style={{ fontSize: "var(--t-sm)" }}>
              This page is the résumé. Use your browser’s print to PDF for a copy.
            </p>
            <div className="btns mt">
              <Link className="btn btn-primary" href="/contact/">
                Get in touch
              </Link>
              <Link className="btn" href="/work/">
                See the work
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
