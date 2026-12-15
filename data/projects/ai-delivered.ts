import { arch } from "../arch";
import type { ProjectRecord } from "../types";

/** Delivered AI work. Every record here traces to work on Nidhish's CV. */
export const aiDelivered: ProjectRecord[] = [
  {
    ref: "AI-001",
    slug: "lead-enrichment-pipeline-ai-sdlc",
    title: "Lead Enrichment Pipeline — built from scratch with Claude",
    tagline: "A production ERP integration where AI ran every stage of the SDLC.",
    practice: "ai",
    recordClass: "delivered",
    industry: "Enterprise software",
    context: "TryCyfer Technologies — client ERP",
    period: "2025",
    role: "Architect and delivery owner; Claude Code drove the SDLC",
    featured: true,
    problem:
      "A client needed inbound leads enriched from three to four external data APIs and written into their ERP — but 'their ERP' meant a schema that differed per deployment, and the integration had to survive customers whose field names, required attributes and validation rules were all their own.",
    approach:
      "Built the pipeline source-agnostic and schema-driven: the ERP target is described as configuration and the pipeline adapts, rather than the integration being rewritten per customer. The notable part was the method — Claude Code drove every SDLC stage, from BRD and FRD authoring through HLD/LLD architecture, development, automated testing and deployment, with me architecting, reviewing and owning the delivery decisions.",
    phases: [
      {
        name: "AI-authored requirements and architecture",
        detail:
          "Claude Code produced BRD, FRD and the high- and low-level design from discovery input, with each artefact reviewed and corrected against the client's actual constraints before anything was built. The review step is what makes the method work — the AI drafts fast, the architect decides.",
        artefacts: ["BRD", "FRD", "HLD", "LLD", "Review and correction log"],
      },
      {
        name: "Schema-driven integration design",
        detail:
          "The ERP target is a schema definition, not hard-coded fields. Mapping, validation and required-field rules come from configuration so a new deployment is onboarded by description rather than by code change.",
        artefacts: ["Schema definition format", "Mapping configuration", "Validation rules"],
      },
      {
        name: "Source-agnostic enrichment",
        detail:
          "Three to four external data APIs behind one enrichment interface, with per-source rate limits, failure isolation and a precedence policy for conflicting values so one slow provider cannot stall the pipeline.",
        artefacts: ["Provider adapters", "Precedence policy", "Rate limit and isolation design"],
      },
      {
        name: "AI-driven testing and deployment",
        detail:
          "Claude Code generated the automated test suite and deployment path, with the pipeline shipped into the client's live environment and the test suite retained as the regression gate.",
        artefacts: ["Automated test suite", "Deployment pipeline", "Regression gate"],
      },
    ],
    architecture: arch(
      [
        ["intake", "Lead intake", 0, 0.2, "client"],
        ["admin", "Configuration console", 0, 0.62, "client", "Schema and mapping"],
        ["obs", "Operations view", 0, 0.9, "client"],
        ["gw", "Pipeline API", 1, 0.4, "edge"],
        ["norm", "Normalisation", 2, 0.16, "service"],
        ["enr", "Enrichment orchestrator", 2, 0.44, "service", "Per-source isolation"],
        ["map", "Schema mapping engine", 2, 0.72, "service", "Configuration driven"],
        ["val", "Validation", 2, 0.94, "service"],
        ["schema", "Schema definitions", 3, 0.3, "data"],
        ["queue", "Work queue & retries", 3, 0.6, "data"],
        ["api1", "Data API 1", 4, 0.2, "external"],
        ["api2", "Data API 2", 4, 0.4, "external"],
        ["api3", "Data API 3+", 4, 0.6, "external"],
        ["erp", "Client ERP", 4, 0.85, "external"],
      ],
      [
        "intake>gw",
        "admin>schema",
        "gw>norm",
        "norm>enr",
        "enr>api1",
        "enr>api2",
        "enr>api3",
        "enr~queue:retries",
        "enr>map",
        "schema>map",
        "map>val",
        "val>erp:write",
        "queue>obs",
      ],
    ),
    stack: [
      { group: "AI-driven SDLC", items: ["Claude Code", "AI-authored BRD/FRD", "AI-generated HLD/LLD", "AI-generated test suite", "Architect review gate"] },
      { group: "Integration", items: ["Schema-driven mapping", "Source-agnostic enrichment", "Per-provider isolation", "Precedence policy"] },
      { group: "Delivery", items: ["Automated testing", "Deployment pipeline", "Regression gate"] },
    ],
    integrations: ["Three to four external enrichment data APIs", "Client ERP"],
    outcomes: [
      "Shipped a live, source-agnostic, schema-driven ERP integration built ground-up with Claude Code managing every SDLC stage.",
      "A new ERP deployment is onboarded through schema configuration rather than code changes.",
      "One slow or failing data provider degrades enrichment quality rather than stopping the pipeline.",
    ],
    risks: [
      {
        risk: "AI-generated code is plausible but wrong in ways tests do not catch.",
        mitigation: "The architect reviews design artefacts before build and reviews code against the design; the AI drafts, a human decides.",
      },
      {
        risk: "A client schema change silently breaks writes.",
        mitigation: "Schema definitions are versioned and validated before use; a mismatch fails loudly at configuration time rather than at write time.",
      },
      {
        risk: "External API rate limits stall the pipeline.",
        mitigation: "Per-source rate limiting with queued retry and failure isolation, so one provider cannot block the others.",
      },
    ],
    tags: ["Claude Code", "AI-driven SDLC", "ERP integration", "Schema-driven", "Data enrichment"],
  },

  {
    ref: "AI-002",
    slug: "project-horizon-ai-claims-platform",
    title: "Project Horizon — AI claims management platform",
    tagline: "Claims from intake to settlement, with AI handling the part that was waiting.",
    practice: "ai",
    recordClass: "delivered",
    industry: "Insurance & service operations",
    context: "Zucora, Canada",
    period: "2025",
    role: "Delivery lead",
    featured: true,
    problem:
      "Claims turnaround was dominated by queue time rather than work time. Intake arrived in inconsistent formats, adjudication waited on information that was already in the file, dispatch and settlement were manual handoffs — and every delay was visible to the customer.",
    approach:
      "Built an API-first, event-driven claims platform covering intake, adjudication, dispatch and settlement, with NetSuite integrated through middleware. AI-assisted workflows handle the classification and completeness work that created the queues, while adjudication decisions stay with humans supported by assembled evidence rather than replaced by a model.",
    phases: [
      {
        name: "Claims lifecycle on an event-driven core",
        detail:
          "Modelled intake, adjudication, dispatch and settlement as explicit states on an API-first, event-driven architecture, so each stage progresses on events rather than on someone noticing.",
        artefacts: ["Claims state model", "Event contracts", "API specification"],
      },
      {
        name: "AI-assisted intake and completeness",
        detail:
          "Classification and extraction at intake, with automated completeness checking that requests the missing item immediately rather than discovering the gap at adjudication.",
        artefacts: ["Intake classification", "Completeness rules", "Information request workflow"],
      },
      {
        name: "Adjudication support",
        detail:
          "Evidence assembled and summarised for the adjudicator with the source for each point, keeping the decision and the accountability with the human.",
        artefacts: ["Evidence assembly", "Source attribution", "Decision capture"],
      },
      {
        name: "NetSuite integration and settlement",
        detail:
          "Middleware integration carrying settlement and financial state into NetSuite, with dispatch coordination and exception handling on the same event backbone.",
        artefacts: ["Middleware integration", "Settlement flow", "Exception handling"],
      },
    ],
    architecture: arch(
      [
        ["cust", "Claimants", 0, 0.16, "client"],
        ["adj", "Adjudicators", 0, 0.44, "client"],
        ["disp", "Dispatch & service", 0, 0.72, "client"],
        ["fin", "Finance", 0, 0.94, "client"],
        ["gw", "API gateway", 1, 0.45, "edge"],
        ["intake", "Intake & classification", 2, 0.14, "service", "AI assisted"],
        ["comp", "Completeness engine", 2, 0.38, "service"],
        ["adjs", "Adjudication support", 2, 0.62, "service", "Evidence assembly"],
        ["dispatch", "Dispatch service", 2, 0.88, "service"],
        ["bus", "Event backbone", 3, 0.45, "service"],
        ["claims", "Claims store", 3, 0.75, "data"],
        ["mw", "NetSuite middleware", 4, 0.4, "service"],
        ["ns", "NetSuite", 4, 0.75, "external"],
      ],
      [
        "cust>gw",
        "adj>gw",
        "disp>gw",
        "fin>gw",
        "gw>intake",
        "intake>comp",
        "comp~cust:information request",
        "intake~bus",
        "comp~bus",
        "bus>adjs",
        "adjs>adj:assembled evidence",
        "adj>claims:decision",
        "bus>dispatch",
        "claims~mw:settlement events",
        "mw>ns",
      ],
    ),
    stack: [
      { group: "Platform", items: ["API-first services", "Event-driven architecture", "Explicit claims state model"] },
      { group: "AI", items: ["Intake classification and extraction", "Completeness checking", "Evidence assembly with source attribution"] },
      { group: "Integration", items: ["NetSuite middleware", "Dispatch coordination", "Settlement flow"] },
    ],
    integrations: ["NetSuite", "Service dispatch", "Customer communication channels"],
    outcomes: [
      "Claims intake, adjudication, dispatch and settlement delivered on one API-first, event-driven platform.",
      "AI-assisted workflows cut turnaround by removing the waiting rather than the deciding.",
      "NetSuite integrated via middleware so financial state follows the claim automatically.",
    ],
    risks: [
      {
        risk: "AI misclassification sends a claim down the wrong path.",
        mitigation: "Classification carries confidence; low confidence routes to human triage rather than proceeding, and reclassification is a tracked event.",
      },
      {
        risk: "Adjudicators over-trust an AI summary.",
        mitigation: "Every assembled point cites its source in the file; the summary is a navigation aid, not the evidence.",
      },
      {
        risk: "Event-driven flow leaves claims stuck invisibly.",
        mitigation: "Explicit state model with age monitoring per state, so a claim that stops moving raises itself.",
      },
    ],
    tags: ["AI claims", "Event-driven", "NetSuite", "Human in the loop", "Insurance operations"],
  },

  {
    ref: "AI-003",
    slug: "ai-accelerated-delivery-programme",
    title: "AI-accelerated delivery across live products",
    tagline: "Using Claude Code and Codex on products that were already in production.",
    practice: "ai",
    recordClass: "delivered",
    industry: "Software delivery",
    context: "TryCyfer Technologies — Barseen, Quotivo, KrylinPro",
    period: "2024–present",
    role: "Delivery owner for the AI-augmented SDLC method",
    featured: true,
    problem:
      "Applying AI tooling to a greenfield project is easy to demonstrate and easy to dismiss. The harder question was whether Claude Code and OpenAI Codex could compress timelines on products already live, with existing codebases, real users and no appetite for experimentation-driven regressions.",
    approach:
      "Applied AI at the stages where it compounds — requirements, test cases and technical documentation — before applying it to code, because those artefacts constrain everything downstream. Generated code is treated as a draft requiring the same review as any contribution, and the test suite is the gate. Across Barseen, Quotivo and KrylinPro this shortened the path from requirement to tested change without loosening the quality bar.",
    phases: [
      {
        name: "Requirements and documentation first",
        detail:
          "Used AI to generate BRD, FRD and technical documentation from discovery material, then reviewed and corrected against real constraints — the stage where errors are cheapest to catch.",
        artefacts: ["AI-generated requirements", "Technical documentation", "Review and correction process"],
      },
      {
        name: "Test case generation",
        detail:
          "Generated test cases from the requirements before implementation, which both accelerates QA and exposes requirement ambiguity early, when it is still a conversation rather than a defect.",
        artefacts: ["Generated test cases", "Ambiguity findings", "Coverage baselines"],
      },
      {
        name: "Partial development on live products",
        detail:
          "Applied AI-assisted development to defined scopes within Barseen, Quotivo and KrylinPro, with generated code reviewed against the design and gated by the test suite like any other change.",
        artefacts: ["Scoped work packages", "Review standard", "Test gate"],
      },
      {
        name: "Delivery governance of the method",
        detail:
          "Tracked the method in Jira alongside everything else, so its effect on velocity and defect flow was visible rather than anecdotal.",
        artefacts: ["Jira tracking", "Velocity and defect comparison", "Method guidance for squads"],
      },
    ],
    architecture: arch(
      [
        ["pm", "Product & stakeholders", 0, 0.2, "client"],
        ["dev", "Engineering squads", 0, 0.55, "client"],
        ["qa", "QA", 0, 0.86, "client"],
        ["req", "AI requirements generation", 1, 0.2, "service", "BRD, FRD, SRS"],
        ["tc", "AI test case generation", 1, 0.55, "service"],
        ["code", "AI-assisted development", 1, 0.86, "service", "Claude Code, Codex"],
        ["rev", "Architect review gate", 2, 0.35, "ops", "Design and code"],
        ["suite", "Automated test suite", 2, 0.72, "ops", "The actual gate"],
        ["jira", "Jira delivery tracking", 3, 0.3, "ops"],
        ["prod", "Live products", 3, 0.72, "service", "Barseen, Quotivo, KrylinPro"],
      ],
      [
        "pm>req",
        "req>rev",
        "rev>tc",
        "tc>qa",
        "tc>suite",
        "dev>code",
        "code>rev",
        "rev>suite",
        "suite>prod:gated release",
        "jira>pm:velocity and defect flow",
        "prod>jira",
      ],
    ),
    stack: [
      { group: "AI tooling", items: ["Claude Code", "OpenAI Codex", "GitHub Copilot", "Prompt-driven development"] },
      { group: "Method", items: ["Requirements-first AI application", "Pre-implementation test generation", "Architect review gate", "Test suite as the release gate"] },
      { group: "Governance", items: ["Jira tracking of AI-assisted work", "Velocity and defect comparison", "Squad guidance"] },
    ],
    outcomes: [
      "Applied Claude Code and OpenAI Codex to accelerate partial development and full delivery management across Barseen, Quotivo and KrylinPro.",
      "Generated requirements, code, test cases and technical documentation to compress timelines and raise quality.",
      "AI-assisted work tracked in Jira like any other, so the method's effect was measured rather than claimed.",
    ],
    risks: [
      {
        risk: "AI-generated code introduces regressions into live products.",
        mitigation: "Generated code is a draft subject to the same review and the same test gate as any contribution; the gate does not move for AI.",
      },
      {
        risk: "Teams over-rely on generated requirements.",
        mitigation: "Every generated artefact passes an architect review against real constraints before it drives downstream work.",
      },
      {
        risk: "Claimed acceleration is anecdotal.",
        mitigation: "Velocity and defect flow are tracked in the same Jira instrumentation as all other delivery, allowing honest comparison.",
      },
    ],
    tags: ["Claude Code", "OpenAI Codex", "AI-driven SDLC", "Delivery method", "Quality gates"],
  },
];
