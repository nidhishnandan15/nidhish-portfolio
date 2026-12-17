/**
 * How the work actually gets done. Written as data rather than page markup so
 * the About page and any future surface render the same source, and so the
 * content can be asserted in tests like every other register on this site.
 */

export type MethodStage = {
  /** Ordered position. The delivery spine genuinely is a sequence. */
  step: string;
  name: string;
  /** What this stage buys the business, in one line. */
  intent: string;
  body: string;
  /** The concrete practices applied. */
  practice: string[];
  /** What leaves the stage and can be reviewed. */
  artefacts: string[];
};

export type MethodThread = {
  name: string;
  intent: string;
  body: string;
  practice: string[];
};

/** The delivery spine, in the order it runs. */
export const stages: MethodStage[] = [
  {
    step: "01",
    name: "Discovery and definition",
    intent: "Turn a conversation with a CXO into something an engineer can build against.",
    body:
      "The hardest question on an enterprise programme is rarely technical. It is which system owns which record, and who is accountable when two of them disagree. I settle that before any framework choice, because a wrong answer there is expensive for years and a right one makes most later decisions obvious. Requirements are written down and traced: every acceptance criterion maps back to a stated business need, so scope arguments later are settled by the document rather than by seniority.",
    practice: [
      "Stakeholder and CXO interviews",
      "Requirement analysis and process mapping",
      "System-of-record and data ownership definition",
      "User stories with explicit acceptance criteria",
      "Traceability from requirement to test",
      "Scope, assumption and exclusion registers",
    ],
    artefacts: [
      "Business Requirements Document (BRD)",
      "Functional Requirements Document (FRD)",
      "Software Requirements Specification (SRS)",
      "Solution definition and scope baseline",
    ],
  },
  {
    step: "02",
    name: "Architecture before code",
    intent: "Decide the shape of the system while changing it is still cheap.",
    body:
      "Architecture is the set of decisions that are expensive to reverse, so they get made deliberately and written down. I work API-first: the contract between two systems is agreed and versioned before either side is built, which lets teams work in parallel without integrating on faith. Failure is designed for rather than discovered — idempotency on anything that touches money, retry with backoff, dead-letter queues that surface to an operator instead of failing silently. Where a distributed system is not warranted, I say so and build a modular monolith, because unnecessary microservices are a tax paid every sprint.",
    practice: [
      "API-first contract design (REST and SOAP)",
      "Domain boundaries and domain-driven design",
      "Event-driven and message-based integration",
      "Microservices, or a modular monolith where that is the honest answer",
      "Multi-tenancy, RBAC and ABAC access models",
      "Idempotency, retry, backoff and dead-letter handling",
      "Non-functional requirements: performance, scale, retention, recovery",
    ],
    artefacts: [
      "High-level and low-level design (HLD / LLD)",
      "Integration contracts and schema definitions",
      "Architecture decision records",
      "Threat and failure-mode analysis",
    ],
  },
  {
    step: "03",
    name: "Agile delivery, governed",
    intent: "Keep multi-squad delivery predictable when scope, people and dates all move.",
    body:
      "Scrum or Kanban depending on whether the work arrives in batches or as a stream — the choice is made on the shape of the demand, not on preference. Jira is the delivery backbone rather than a reporting chore: boards, workflows, definitions of ready and done configured so a status means the same thing in every squad. Delivery health reports are generated from live board data, never authored in a slide, because a report that can be edited is a report nobody can rely on. Estimation is revisited against actual velocity rather than defended.",
    practice: [
      "Scrum and Kanban, chosen on demand shape",
      "Sprint planning, backlog refinement and prioritisation by business impact",
      "Estimation, capacity and resource planning",
      "Definitions of ready and done, applied consistently across squads",
      "Ceremony facilitation: stand-ups, reviews, retrospectives",
      "Velocity, burndown and cycle-time tracking",
      "Dependency and cross-squad sequencing",
    ],
    artefacts: [
      "Configured Jira boards, workflows and sprint structures",
      "Live delivery dashboards for leadership and clients",
      "Release plan and sequencing model",
    ],
  },
  {
    step: "04",
    name: "Engineering practice",
    intent: "Make quality a property of the pipeline rather than of the person reviewing.",
    body:
      "Main is protected and every change arrives by pull request, including my own. Continuous integration runs the type checker, the test suite and static analysis on every commit, and a red pipeline blocks the merge rather than starting a conversation. Dependencies are kept current deliberately, in grouped and reviewed batches, because the alternative is a single unavoidable upgrade under time pressure. Code review is for design and consequence; formatting is the machine's job.",
    practice: [
      "Pull-request-only main with branch protection",
      "Continuous integration on every commit",
      "Automated testing: unit, contract and content assertions",
      "Static analysis and security scanning in the pipeline",
      "Grouped, reviewed dependency maintenance",
      "Code review focused on design, not formatting",
    ],
    artefacts: [
      "CI configuration and quality gates",
      "Test suites committed alongside the change",
      "Reviewed, attributable commit history",
    ],
  },
  {
    step: "05",
    name: "Release and assurance",
    intent: "Ship without asking the business to hold its breath.",
    body:
      "Releases are phased by default. A change reaches production behind a flag or a slice of traffic, is observed against named signals, and widens only when those signals hold. Rollback is designed before launch, not improvised during one — if a release cannot be reversed, that is a design defect and gets fixed before the date. User acceptance is planned with the people who will actually sign it, against the acceptance criteria written in discovery, so sign-off is a check rather than a negotiation.",
    practice: [
      "UAT planning, execution and formal sign-off",
      "Blue-green and phased release",
      "Zero-downtime deployment and live migration",
      "Designed rollback and reversibility",
      "Observability, alerting and post-release verification",
      "Reconciliation against the system of record",
    ],
    artefacts: [
      "Release and rollback plan",
      "UAT scripts and signed acceptance",
      "Post-release verification and reconciliation report",
    ],
  },
];

/** Cross-cutting: these run across every stage above, not after them. */
export const threads: MethodThread[] = [
  {
    name: "AI-augmented SDLC",
    intent: "Run the SDLC with AI inside it rather than beside it.",
    body:
      "I use Claude Code and OpenAI Codex across the whole lifecycle — drafting BRD and FRD content, proposing architecture, writing and refactoring code, generating test cases and technical documentation. The method matters more than the tool: AI drafts, a human decides, and nothing reaches main without review. I am explicit about where it does not belong. It does not set the system of record, it does not sign off acceptance, and it does not get the final word on anything irreversible. Used that way it compresses timelines and raises documentation quality; used without gates it produces confident, plausible, wrong work at speed.",
    practice: [
      "AI-assisted BRD, FRD and technical documentation",
      "Prompt-driven development with human review gates",
      "AI-generated test cases and code review support",
      "Agentic workflow design and human-in-the-loop checkpoints",
      "Model evaluation, guardrails and token-cost governance",
      "Explicit boundaries on irreversible and accountable decisions",
    ],
  },
  {
    name: "Governance, risk and compliance",
    intent: "Make the programme survive an audit without slowing it down.",
    body:
      "Risks are registered with an owner, an impact and a mitigation that someone has actually agreed to, and reviewed on a cadence rather than at escalation. Dependencies are tracked across squads and vendors because the critical path usually runs through someone else's backlog. Where the domain is regulated — healthcare, finance, personal data — controls are designed into the system rather than documented around it: audit trails that record who did what against which record, retention and deletion that work, and access decisions evaluated per request.",
    practice: [
      "RAID: risks, assumptions, issues and dependencies with named owners",
      "Change advisory and release approval",
      "Audit trail and evidence design",
      "HIPAA and GDPR controls built into the system",
      "SLA definition and contract structuring",
      "Vendor management and third-party dependency tracking",
    ],
  },
];

export const methodCounts = {
  stages: stages.length,
  threads: threads.length,
  practices:
    stages.reduce((n, s) => n + s.practice.length, 0) +
    threads.reduce((n, t) => n + t.practice.length, 0),
  artefacts: stages.reduce((n, s) => n + s.artefacts.length, 0),
};
