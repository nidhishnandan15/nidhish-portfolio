import { arch } from "../arch";
import type { ProjectRecord } from "../types";

/** Solution architectures — the AI engineering substrate. */
export const aiPlatform: ProjectRecord[] = [
  {
    ref: "AI-004",
    slug: "agentic-sdlc-factory",
    title: "Agentic SDLC factory",
    tagline: "Agents that open pull requests, and a gate that decides whether they land.",
    practice: "ai",
    recordClass: "completed",
    industry: "Software delivery",
    period: "2026",
    role: "Solutions architect — authored design",
    featured: true,
    problem:
      "Coding agents can produce a change in minutes, which moves the bottleneck to review and shifts the risk to whatever the tests do not cover. Run unsupervised across a real codebase they generate volume no team can absorb; run with a human watching every step they save nothing.",
    approach:
      "Treat agents as contributors with restricted rights and raise the floor of the gate they must pass. Every agent works from a specification artefact, in an isolated workspace, against a defined scope, and its output enters the same pipeline as any other change — with additional checks that target the ways generated code fails specifically. Throughput is governed: the factory limits concurrent work to what review capacity can actually absorb.",
    phases: [
      {
        name: "Specification-first task intake",
        detail:
          "Work enters as a specification with acceptance criteria and explicit scope boundaries, generated with AI and approved by a human, so the agent is never inferring intent from a one-line ticket.",
        artefacts: ["Specification format", "Scope boundary declaration", "Approval step"],
      },
      {
        name: "Isolated execution and least privilege",
        detail:
          "Each agent runs in an isolated workspace with scoped credentials, no production access and a declared file boundary, so a mistake is contained to a branch.",
        artefacts: ["Workspace isolation", "Credential scoping", "File boundary enforcement"],
      },
      {
        name: "Layered verification gate",
        detail:
          "Existing pipeline checks plus generated-code-specific ones: specification conformance, test quality assessment, dependency and licence checks, and a diff-size discipline that keeps review feasible.",
        artefacts: ["Verification layers", "Spec conformance check", "Diff discipline rules"],
      },
      {
        name: "Throughput governance and learning",
        detail:
          "Concurrency limited to reviewable capacity, with outcome tracking per task class so the factory learns which work agents do reliably and which should not be delegated.",
        artefacts: ["Concurrency policy", "Outcome tracking", "Task class suitability model"],
      },
    ],
    architecture: arch(
      [
        ["pm", "Product & architects", 0, 0.22, "client"],
        ["rev", "Reviewers", 0, 0.56, "client"],
        ["ops", "Platform owners", 0, 0.86, "client"],
        ["spec", "Specification service", 1, 0.25, "service", "Approved before dispatch"],
        ["sched", "Work scheduler", 1, 0.68, "service", "Concurrency governed"],
        ["agent", "Agent workers", 2, 0.3, "model", "Isolated workspaces"],
        ["gate", "Verification gate", 2, 0.7, "service", "Layered checks"],
        ["vcs", "Version control", 3, 0.35, "service"],
        ["ci", "CI pipeline", 3, 0.68, "service"],
        ["track", "Outcome tracking", 3, 0.92, "data"],
        ["prod", "Production", 4, 0.6, "external"],
      ],
      [
        "pm>spec",
        "spec>sched:approved specs",
        "sched>agent:scoped tasks",
        "agent>vcs:branch + PR",
        "vcs>ci",
        "ci>gate",
        "spec>gate:conformance check",
        "gate>rev:reviewable changes only",
        "rev>vcs:merge",
        "vcs>prod",
        "gate>track",
        "rev>track",
        "track>sched:task suitability",
        "ops>sched:concurrency policy",
      ],
    ),
    stack: [
      { group: "Agents", items: ["Coding agents", "Isolated workspaces", "Scoped credentials", "Declared file boundaries"] },
      { group: "Gate", items: ["Specification conformance", "Test quality assessment", "Dependency and licence checks", "Diff-size discipline"] },
      { group: "Governance", items: ["Review-capacity concurrency limits", "Per-task-class outcome tracking", "Delegation suitability model"] },
    ],
    integrations: ["Version control and CI", "Issue tracking", "Secret management", "Artefact and dependency registries"],
    outcomes: [
      "Agent output enters the same pipeline as human work, with extra checks aimed at how generated code fails.",
      "Throughput is bounded by review capacity, so the factory cannot flood the team.",
      "Outcome tracking shows which work agents handle reliably rather than assuming all of it.",
    ],
    risks: [
      { risk: "Agents produce more change than the team can review.", mitigation: "Concurrency is governed against measured review capacity, and oversized diffs are rejected at the gate." },
      { risk: "Generated tests pass while testing nothing.", mitigation: "Test quality assessment, including mutation-style checks, forms part of the gate rather than coverage alone." },
      { risk: "An agent reaches beyond its scope.", mitigation: "Isolated workspaces, scoped credentials, declared file boundaries and no production access." },
    ],
    tags: ["Agentic AI", "SDLC automation", "Quality gates", "Governance", "Developer platform"],
  },

  {
    ref: "AI-005",
    slug: "enterprise-rag-knowledge-platform",
    title: "Enterprise RAG knowledge platform",
    tagline: "Answers from internal documents, with permissions that actually hold.",
    practice: "ai",
    recordClass: "completed",
    industry: "Enterprise software",
    period: "2026",
    role: "Solutions architect — authored design",
    featured: true,
    problem:
      "Retrieval over internal knowledge fails in two specific ways: it answers confidently from documents the asker is not entitled to see, and it answers from a version that was superseded two years ago. Both are worse than not answering, and neither is visible in a demo.",
    approach:
      "Enforce permissions at retrieval using the asker's own entitlements, so the index can never become a privilege-escalation path. Freshness and authority are first-class — superseded documents are marked, and answers cite the version they used. The system is designed to decline: when retrieval confidence or entitlement coverage is insufficient, it says so rather than generating from whatever it found.",
    phases: [
      {
        name: "Permission-aware ingestion and indexing",
        detail:
          "Ingest with source permissions preserved per chunk, so an index entry carries the access control of its origin and retrieval can filter before the model sees anything.",
        artefacts: ["Ingestion pipeline", "Permission propagation", "Chunking strategy"],
      },
      {
        name: "Authority, versioning and freshness",
        detail:
          "Track document authority and supersession so retrieval prefers the current, authoritative version and can tell the user when the only match is outdated.",
        artefacts: ["Authority model", "Supersession tracking", "Freshness signals"],
      },
      {
        name: "Retrieval, grounding and refusal",
        detail:
          "Hybrid retrieval with re-ranking, strict grounding to retrieved passages, and explicit refusal when confidence or entitlement coverage is insufficient.",
        artefacts: ["Hybrid retrieval", "Re-ranking", "Grounding constraints", "Refusal policy"],
      },
      {
        name: "Evaluation and feedback",
        detail:
          "A maintained evaluation set covering correctness, citation accuracy and refusal behaviour, with user feedback routed to content owners rather than only to the model.",
        artefacts: ["Evaluation suite", "Citation accuracy metric", "Content owner feedback loop"],
      },
    ],
    architecture: arch(
      [
        ["user", "Employees", 0, 0.22, "client"],
        ["own", "Content owners", 0, 0.58, "client"],
        ["gov", "Security & governance", 0, 0.88, "client"],
        ["gw", "Query gateway", 1, 0.4, "edge", "Carries user entitlements"],
        ["ret", "Retrieval service", 2, 0.16, "service", "Filters before the model"],
        ["rank", "Re-ranking", 2, 0.4, "service"],
        ["gen", "Grounded generation", 2, 0.66, "model", "Cites or declines"],
        ["ev", "Evaluation harness", 2, 0.92, "service"],
        ["vec", "Vector + keyword index", 3, 0.25, "data", "Permission tagged"],
        ["meta", "Authority & version store", 3, 0.55, "data"],
        ["fb", "Feedback store", 3, 0.85, "data"],
        ["src", "Source systems", 4, 0.3, "external", "Wiki, drive, tickets, code"],
        ["iam", "Identity & entitlements", 4, 0.7, "external"],
      ],
      [
        "user>gw",
        "own>meta",
        "gov>gw",
        "src>vec:ingest with permissions",
        "src>meta",
        "iam>gw:entitlements",
        "gw>ret",
        "ret>vec:entitlement filtered",
        "meta>ret:authority + freshness",
        "ret>rank",
        "rank>gen",
        "gen>user:answer with citations",
        "user>fb",
        "fb>own",
        "ev>gen",
      ],
    ),
    stack: [
      { group: "Retrieval", items: ["Hybrid vector and keyword search", "Re-ranking", "Permission-tagged chunks", "Authority and freshness signals"] },
      { group: "Generation", items: ["Strict grounding", "Mandatory citation", "Explicit refusal policy"] },
      { group: "Assurance", items: ["Evaluation suite", "Citation accuracy measurement", "Content owner feedback loop"] },
    ],
    integrations: ["Document and wiki systems", "Ticketing and code repositories", "Identity and entitlement services"],
    outcomes: [
      "The index cannot become a privilege-escalation path, because filtering happens before the model sees anything.",
      "Answers cite the version used and flag when the only match is superseded.",
      "The system declines rather than inventing when retrieval is insufficient.",
    ],
    risks: [
      { risk: "Permission changes leave stale entitlements in the index.", mitigation: "Entitlements are resolved at query time from the identity service, not cached in the index." },
      { risk: "Confident answers from outdated documents.", mitigation: "Supersession tracking with freshness surfaced in the answer and factored into ranking." },
      { risk: "Quality degrades silently as content changes.", mitigation: "A maintained evaluation suite runs on a schedule, with citation accuracy tracked as a first-class metric." },
    ],
    tags: ["RAG", "Enterprise search", "Access control", "Grounding", "Evaluation"],
  },

  {
    ref: "AI-006",
    slug: "llm-gateway-cost-governance",
    title: "LLM gateway and cost governance",
    tagline: "One door for every model call, so spend and risk are visible.",
    practice: "ai",
    recordClass: "completed",
    industry: "Enterprise software",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Once several teams start calling models directly, an organisation loses sight of what it is spending, what data is leaving, which models are in use and what happens when a provider has an outage. The first visible symptom is usually an invoice, and the second is an incident.",
    approach:
      "Put every model call through a gateway that is genuinely easier to use than calling a provider directly. It handles authentication, routing, failover, caching, rate limiting and redaction, and it records enough per call to attribute cost and reconstruct behaviour. Model choice becomes a policy decision the organisation can change centrally rather than a constant embedded in a dozen services.",
    phases: [
      {
        name: "Unified interface and routing",
        detail:
          "One API across providers with model aliases, so applications request a capability tier and the gateway resolves it to a concrete model and version.",
        artefacts: ["Unified API", "Model alias registry", "Routing policy"],
      },
      {
        name: "Resilience and caching",
        detail:
          "Provider failover, retry with backoff, request hedging where latency matters, and semantic caching to cut both cost and tail latency.",
        artefacts: ["Failover policy", "Hedging strategy", "Semantic cache"],
      },
      {
        name: "Data protection and redaction",
        detail:
          "Pre-flight redaction and policy checks on outbound content, with per-provider data handling rules so sensitive classes never reach a provider that may not receive them.",
        artefacts: ["Redaction pipeline", "Provider data policy", "Classification rules"],
      },
      {
        name: "Attribution, budgets and observability",
        detail:
          "Per-team and per-feature cost attribution with enforced budgets, token and latency telemetry, and prompt and response logging under retention policy for incident reconstruction.",
        artefacts: ["Cost attribution", "Budget enforcement", "Telemetry and logging policy"],
      },
    ],
    architecture: arch(
      [
        ["apps", "Applications", 0, 0.2, "client"],
        ["plat", "Platform team", 0, 0.55, "client"],
        ["fin", "Finance & risk", 0, 0.86, "client"],
        ["gw", "LLM gateway", 1, 0.45, "edge", "Single entry point"],
        ["route", "Routing & aliases", 2, 0.14, "service"],
        ["red", "Redaction & policy", 2, 0.38, "service", "Pre-flight"],
        ["cache", "Semantic cache", 2, 0.62, "service"],
        ["budget", "Budget enforcement", 2, 0.88, "service"],
        ["log", "Call log", 3, 0.3, "data", "Retention governed"],
        ["cost", "Cost attribution", 3, 0.62, "data"],
        ["reg", "Model registry", 3, 0.88, "data", "Versions and policy"],
        ["p1", "Provider A", 4, 0.3, "model"],
        ["p2", "Provider B", 4, 0.55, "model"],
        ["self", "Self-hosted models", 4, 0.8, "model"],
      ],
      [
        "apps>gw",
        "plat>reg",
        "gw>red:must pass",
        "red>route",
        "route>cache:check first",
        "cache>p1",
        "cache>p2",
        "cache>self",
        "reg>route:alias resolution",
        "budget>gw:allow or throttle",
        "gw>log",
        "log>cost",
        "cost>fin",
        "cost>budget",
      ],
    ),
    stack: [
      { group: "Gateway", items: ["Unified provider API", "Model aliases and versioning", "Failover and hedging", "Semantic caching"] },
      { group: "Protection", items: ["Pre-flight redaction", "Per-provider data policy", "Content classification"] },
      { group: "Governance", items: ["Per-team cost attribution", "Enforced budgets", "Token and latency telemetry", "Governed call logging"] },
    ],
    integrations: ["Model providers", "Self-hosted inference", "Identity and access", "Cost and billing systems"],
    outcomes: [
      "Model choice becomes a central policy decision rather than a constant in a dozen services.",
      "Spend is attributable to a team and a feature before the invoice arrives.",
      "A provider outage degrades through failover rather than taking features down.",
    ],
    risks: [
      { risk: "The gateway becomes a single point of failure.", mitigation: "Horizontally scaled and stateless, with a documented direct-provider break-glass path under policy." },
      { risk: "Teams bypass the gateway for convenience.", mitigation: "The gateway offers caching, failover and simpler auth, so the governed path is the easier path; direct egress is blocked at the network." },
      { risk: "Logged prompts contain sensitive data.", mitigation: "Redaction before logging, with retention and access policy applied to the call log itself." },
    ],
    tags: ["LLM gateway", "FinOps", "Resilience", "Data protection", "Observability"],
  },

  {
    ref: "AI-007",
    slug: "ai-guardrails-safety-layer",
    title: "AI guardrails and safety layer",
    tagline: "Deciding what the model is allowed to say before a customer reads it.",
    practice: "ai",
    recordClass: "completed",
    industry: "Enterprise software",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "A model in front of customers can be induced to disclose internal information, make commitments the business will not honour, or produce content that is simply unacceptable. Prompt instructions alone do not hold, and a single blunt content filter blocks legitimate use while missing the failures that matter commercially.",
    approach:
      "Layer controls by what each is good at. Input controls handle injection and off-scope requests; output controls handle disclosure, commitment language and content policy; and an independent check runs on the response before it reaches the user. Policies are versioned and testable, and every block is logged so the false-positive rate is a measured number rather than a complaint.",
    phases: [
      {
        name: "Threat and policy definition",
        detail:
          "Enumerate what must not happen — data disclosure, unauthorised commitments, prohibited content, scope escape — and express each as a testable policy with an agreed severity.",
        artefacts: ["Threat model", "Policy catalogue", "Severity model"],
      },
      {
        name: "Input-side controls",
        detail:
          "Injection detection, scope classification and content screening on the way in, with untrusted retrieved content clearly separated from instructions.",
        artefacts: ["Injection detection", "Scope classifier", "Trusted/untrusted separation"],
      },
      {
        name: "Output-side verification",
        detail:
          "Independent checks on generated responses for disclosure, commitment language, grounding and policy compliance, applied before delivery rather than after.",
        artefacts: ["Output verifiers", "Grounding check", "Pre-delivery enforcement"],
      },
      {
        name: "Measurement and tuning",
        detail:
          "Red-team suites, logged block decisions with reasons, and tracked false-positive and false-negative rates so tuning is evidence-based.",
        artefacts: ["Red-team suite", "Block decision log", "Precision and recall tracking"],
      },
    ],
    architecture: arch(
      [
        ["user", "Customers", 0, 0.22, "client"],
        ["ops", "Trust & safety", 0, 0.58, "client"],
        ["eng", "Product teams", 0, 0.88, "client"],
        ["gw", "Application gateway", 1, 0.45, "edge"],
        ["inp", "Input controls", 2, 0.16, "service", "Injection, scope, content"],
        ["model", "Model", 2, 0.42, "model"],
        ["out", "Output verification", 2, 0.68, "service", "Independent of the model"],
        ["esc", "Escalation & human review", 2, 0.94, "service"],
        ["pol", "Policy registry", 3, 0.3, "data", "Versioned, testable"],
        ["log", "Decision log", 3, 0.62, "data", "Every block, with reason"],
        ["rt", "Red-team suite", 3, 0.9, "ops"],
      ],
      [
        "user>gw",
        "gw>inp",
        "inp>model:if permitted",
        "model>out",
        "out>user:if passes",
        "out~esc:borderline cases",
        "esc>ops",
        "pol>inp",
        "pol>out",
        "inp~log",
        "out~log",
        "log>ops:precision tracking",
        "rt>inp",
        "rt>out",
        "eng>pol",
      ],
    ),
    stack: [
      { group: "Input", items: ["Injection detection", "Scope classification", "Trusted/untrusted content separation"] },
      { group: "Output", items: ["Disclosure detection", "Commitment language checks", "Grounding verification", "Content policy"] },
      { group: "Assurance", items: ["Versioned testable policies", "Red-team suites", "Logged decisions", "Measured false-positive rate"] },
    ],
    integrations: ["Model gateway", "Human review queues", "Incident management", "Content policy sources"],
    outcomes: [
      "Checks run before a response reaches a customer, not as a retrospective review.",
      "The false-positive rate is measured, so tightening a policy has a visible cost.",
      "Red-team findings become regression tests rather than one-off reports.",
    ],
    risks: [
      { risk: "Guardrails block legitimate use and get disabled.", mitigation: "False-positive rate is tracked per policy with severity-based enforcement, so blunt rules are visible and tunable." },
      { risk: "Using a model to check a model inherits the same blind spots.", mitigation: "Layered controls combine deterministic checks, classifiers and model-based verification from a different family." },
      { risk: "New attack patterns bypass existing controls.", mitigation: "Red-team suites are maintained and run continuously, with every confirmed bypass added as a test." },
    ],
    tags: ["AI safety", "Guardrails", "Prompt injection", "Trust & safety", "Evaluation"],
  },

  {
    ref: "AI-008",
    slug: "model-evaluation-benchmarking-platform",
    title: "Model evaluation and benchmarking platform",
    tagline: "Deciding whether the new model is actually better for your task.",
    practice: "ai",
    recordClass: "completed",
    industry: "Enterprise software",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Models change constantly and public benchmarks say nothing about a specific business task. Without task-specific evaluation, teams upgrade on vendor announcements and discover regressions through customer complaints — and nobody can say whether a prompt change helped or hurt.",
    approach:
      "Make evaluation infrastructure, not a project. Task-specific datasets with graded references, deterministic scoring where possible and model-assisted grading where not, versioned together so a result from six months ago remains comparable. Every prompt, model or parameter change runs the suite, and a release requires the comparison rather than an opinion.",
    phases: [
      {
        name: "Task datasets and grading",
        detail:
          "Build representative datasets per task from real traffic with reference outputs, including the hard and adversarial cases that averages hide.",
        artefacts: ["Task datasets", "Reference outputs", "Edge case coverage"],
      },
      {
        name: "Scoring methodology",
        detail:
          "Deterministic metrics where the task allows, model-assisted grading with its own calibration against human judgement where it does not, and uncertainty reported alongside every score.",
        artefacts: ["Metric definitions", "Grader calibration", "Uncertainty reporting"],
      },
      {
        name: "Continuous evaluation in the pipeline",
        detail:
          "Every prompt, model or parameter change triggers the suite, with results compared against the current baseline and regressions blocking release.",
        artefacts: ["Pipeline integration", "Baseline management", "Regression gate"],
      },
      {
        name: "Cost, latency and decision support",
        detail:
          "Report quality alongside cost and latency so a model choice is a trade-off decision with numbers, not a preference.",
        artefacts: ["Cost and latency capture", "Trade-off view", "Decision record"],
      },
    ],
    architecture: arch(
      [
        ["eng", "AI engineers", 0, 0.22, "client"],
        ["prod", "Product owners", 0, 0.58, "client"],
        ["risk", "Risk & assurance", 0, 0.88, "client"],
        ["ci", "CI pipeline", 1, 0.3, "edge", "Triggers on change"],
        ["run", "Evaluation runner", 2, 0.2, "service"],
        ["grade", "Grading service", 2, 0.48, "service", "Deterministic + model assisted"],
        ["comp", "Comparison & baselines", 2, 0.76, "service"],
        ["gate", "Regression gate", 2, 0.96, "service"],
        ["ds", "Versioned datasets", 3, 0.28, "data"],
        ["res", "Result store", 3, 0.58, "data", "Historically comparable"],
        ["cal", "Grader calibration", 3, 0.86, "data"],
        ["models", "Candidate models", 4, 0.45, "model"],
      ],
      [
        "eng>run",
        "ci>run:on every change",
        "ds>run",
        "run>models",
        "models>grade",
        "cal>grade",
        "grade>res",
        "res>comp",
        "comp>gate",
        "gate>ci:block on regression",
        "comp>prod:quality vs cost vs latency",
        "res>risk:assurance evidence",
      ],
    ),
    stack: [
      { group: "Datasets", items: ["Task-specific datasets from real traffic", "Graded references", "Adversarial and edge cases", "Versioning"] },
      { group: "Scoring", items: ["Deterministic metrics", "Model-assisted grading", "Grader calibration against humans", "Uncertainty reporting"] },
      { group: "Process", items: ["Pipeline-triggered evaluation", "Baseline comparison", "Regression gate", "Cost and latency trade-off"] },
    ],
    integrations: ["Model providers", "CI/CD", "Prompt and configuration management", "Production traffic sampling"],
    outcomes: [
      "A model upgrade is a measured decision against the task that matters, not a vendor announcement.",
      "Prompt changes are evaluated rather than argued about.",
      "Quality, cost and latency appear in one comparison.",
    ],
    risks: [
      { risk: "Datasets drift from production reality.", mitigation: "Datasets are refreshed from sampled production traffic on a schedule, with coverage reviewed against observed failures." },
      { risk: "Model-assisted grading is itself unreliable.", mitigation: "Graders are calibrated against human judgement and recalibrated when the grading model changes." },
      { risk: "Evaluation becomes too slow to run on every change.", mitigation: "Tiered suites — a fast subset on every change, the full suite before release." },
    ],
    tags: ["Evaluation", "Benchmarking", "MLOps", "Quality gates", "Model selection"],
  },

  {
    ref: "AI-009",
    slug: "ai-observability-drift-detection",
    title: "AI observability and drift detection",
    tagline: "Noticing the model got worse before the customers do.",
    practice: "ai",
    recordClass: "completed",
    industry: "Enterprise software",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "A deployed model degrades quietly. Inputs shift, an upstream feature changes meaning, a provider updates a model behind a stable alias — and nothing errors. Conventional monitoring reports a healthy service while the output quality falls, because latency and error rate say nothing about correctness.",
    approach:
      "Monitor the distribution, not just the service. Track input and output distributions against a reference window, detect drift with statistical tests, and use proxy signals — user corrections, abandonment, escalation rate — where ground truth arrives late or never. Every inference is traceable to its model version, prompt version and retrieved context, so an investigation starts with the actual inputs.",
    phases: [
      {
        name: "Inference tracing",
        detail:
          "Capture model version, prompt version, parameters, retrieved context and output per inference, under retention and privacy policy, so any output can be reconstructed.",
        artefacts: ["Trace schema", "Version pinning", "Retention policy"],
      },
      {
        name: "Distribution and drift monitoring",
        detail:
          "Statistical comparison of input and output distributions against reference windows, segmented so drift in a minority cohort is not masked by the aggregate.",
        artefacts: ["Drift tests", "Reference window policy", "Cohort segmentation"],
      },
      {
        name: "Proxy quality signals",
        detail:
          "Track user corrections, abandonment, escalation and downstream rework as quality proxies where ground truth is delayed, with alerting on trend rather than single events.",
        artefacts: ["Proxy signal catalogue", "Trend alerting", "Ground truth backfill"],
      },
      {
        name: "Investigation and response",
        detail:
          "An investigation workflow joining traces, drift findings and proxy signals, with rollback to a pinned model and prompt version as a first-class action.",
        artefacts: ["Investigation workspace", "Rollback procedure", "Incident runbook"],
      },
    ],
    architecture: arch(
      [
        ["eng", "AI engineers", 0, 0.22, "client"],
        ["sre", "SRE", 0, 0.56, "client"],
        ["prod", "Product", 0, 0.86, "client"],
        ["app", "AI applications", 1, 0.3, "service"],
        ["trace", "Trace collection", 2, 0.18, "service"],
        ["drift", "Drift detection", 2, 0.46, "service", "Segmented"],
        ["proxy", "Proxy quality signals", 2, 0.74, "service"],
        ["inv", "Investigation workspace", 2, 0.96, "service"],
        ["tdb", "Trace store", 3, 0.3, "data", "Version pinned"],
        ["ref", "Reference windows", 3, 0.6, "data"],
        ["alert", "Alerting", 3, 0.88, "ops"],
        ["roll", "Rollback control", 4, 0.6, "ops"],
      ],
      [
        "app>trace",
        "trace>tdb",
        "tdb>drift",
        "ref>drift",
        "app~proxy:user signals",
        "drift>alert",
        "proxy>alert",
        "alert>sre",
        "alert>eng",
        "tdb>inv",
        "drift>inv",
        "proxy>inv",
        "inv>roll",
        "roll>app:pinned version",
        "proxy>prod",
      ],
    ),
    stack: [
      { group: "Tracing", items: ["Per-inference traces", "Model and prompt version pinning", "Retrieved context capture", "Privacy-governed retention"] },
      { group: "Detection", items: ["Input and output distribution tests", "Cohort segmentation", "Reference window management"] },
      { group: "Response", items: ["Proxy quality signals", "Trend alerting", "Investigation workspace", "Version rollback"] },
    ],
    integrations: ["Model gateway", "Application telemetry", "Incident management", "Data warehouses for ground truth"],
    outcomes: [
      "Quality degradation is detectable without waiting for ground truth.",
      "Any output can be reconstructed from its pinned model, prompt and context.",
      "Rollback to a known-good version is a routine action rather than an emergency.",
    ],
    risks: [
      { risk: "Aggregate monitoring hides harm to a minority cohort.", mitigation: "Drift tests are segmented by cohort, and alerting thresholds apply per segment." },
      { risk: "Trace storage is expensive or privacy-sensitive.", mitigation: "Sampling with full capture on anomalies, redaction before storage, and explicit retention policy." },
      { risk: "A provider changes a model behind a stable alias.", mitigation: "Resolved model versions are recorded per inference and alias changes raise an alert." },
    ],
    tags: ["AI observability", "Drift detection", "MLOps", "Incident response", "Quality"],
  },

  {
    ref: "AI-010",
    slug: "model-lifecycle-fine-tuning-platform",
    title: "Model lifecycle and fine-tuning platform",
    tagline: "Custom models you can reproduce, explain and retire.",
    practice: "ai",
    recordClass: "completed",
    industry: "Enterprise software",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Fine-tuned models accumulate as artefacts nobody can account for: trained on a dataset that no longer exists, by someone who has left, with no record of what data went in. When a customer exercises a deletion right, or a regulator asks what the model was trained on, there is no answer.",
    approach:
      "Treat training data as a governed asset and the model as its derivative. Every dataset version records provenance, consent basis and licence; every model records the exact dataset version, code commit, hyper-parameters and base model. Deletion requests propagate to the models derived from the affected data, with a defined remediation path rather than a shrug.",
    phases: [
      {
        name: "Dataset governance",
        detail:
          "Versioned datasets with provenance, consent basis, licence terms and per-record lineage, so the question of what a model saw has an answer.",
        artefacts: ["Dataset versioning", "Provenance records", "Consent and licence tracking"],
      },
      {
        name: "Reproducible training",
        detail:
          "Training runs pinned to dataset version, code commit, container digest and hyper-parameters, with artefacts and metrics recorded per run.",
        artefacts: ["Run provenance", "Pinned environments", "Metric capture"],
      },
      {
        name: "Evaluation and promotion",
        detail:
          "Candidate models pass task evaluation, safety assessment and bias testing before promotion, with results recorded as the basis for the decision.",
        artefacts: ["Promotion criteria", "Bias assessment", "Decision record"],
      },
      {
        name: "Serving, deletion and retirement",
        detail:
          "Versioned serving with traffic control, deletion-request propagation to affected models, and a defined retirement path including retraining where required.",
        artefacts: ["Serving versioning", "Deletion propagation", "Retirement procedure"],
      },
    ],
    architecture: arch(
      [
        ["ds", "Data scientists", 0, 0.22, "client"],
        ["gov", "Data governance", 0, 0.56, "client"],
        ["app", "Applications", 0, 0.88, "client"],
        ["cat", "Dataset catalogue", 1, 0.25, "service", "Provenance and consent"],
        ["train", "Training orchestration", 1, 0.65, "service", "Fully pinned"],
        ["eval", "Evaluation & bias testing", 2, 0.3, "service"],
        ["reg", "Model registry", 2, 0.65, "service", "Lineage to dataset version"],
        ["serve", "Model serving", 2, 0.92, "service", "Versioned"],
        ["dsv", "Versioned datasets", 3, 0.25, "data"],
        ["runs", "Run provenance", 3, 0.55, "data"],
        ["del", "Deletion requests", 3, 0.88, "service"],
        ["comp", "Compute", 4, 0.6, "external"],
      ],
      [
        "ds>cat",
        "gov>cat:consent and licence",
        "cat>dsv",
        "dsv>train",
        "train>comp",
        "train>runs",
        "train>eval",
        "eval>reg:promote if passed",
        "runs>reg:lineage",
        "reg>serve",
        "serve>app",
        "del>cat:affected records",
        "cat>del:derived models",
        "del>reg:remediation required",
      ],
    ),
    stack: [
      { group: "Data", items: ["Versioned datasets", "Per-record provenance", "Consent and licence tracking", "Deletion propagation"] },
      { group: "Training", items: ["Pinned dataset, code and container", "Reproducible runs", "Metric capture"] },
      { group: "Release", items: ["Task evaluation", "Bias assessment", "Versioned serving", "Retirement procedure"] },
    ],
    integrations: ["Compute platforms", "Data warehouses", "Model gateway", "Privacy and consent systems"],
    outcomes: [
      "What a model was trained on is a recorded fact rather than an institutional memory.",
      "A deletion request propagates to the models derived from the affected data.",
      "Any model in production can be reproduced from pinned inputs.",
    ],
    risks: [
      { risk: "A deletion request would require retraining an expensive model.", mitigation: "Impact is assessed from lineage, with a defined remediation path and retraining schedule rather than an ad-hoc decision." },
      { risk: "Training data licences are violated.", mitigation: "Licence terms are tracked per dataset version and checked at training time, blocking non-compliant combinations." },
      { risk: "Reproducibility fails because of environment drift.", mitigation: "Container digests and dependency locks are pinned per run and verified on re-execution." },
    ],
    tags: ["MLOps", "Fine-tuning", "Data governance", "Reproducibility", "Model lifecycle"],
  },

  {
    ref: "AI-011",
    slug: "ai-governance-conformity-platform",
    title: "AI governance and conformity platform",
    tagline: "Knowing which AI systems you run, and proving they are controlled.",
    practice: "ai",
    recordClass: "completed",
    industry: "Governance & compliance",
    period: "2026",
    role: "Solutions architect — authored design",
    featured: true,
    problem:
      "AI regulation attaches obligations to risk classification, so an organisation first has to know what AI systems it operates, what each does, and what data and decisions it touches. Most cannot produce that list, and the systems that would be classified highest risk are often the ones nobody registered.",
    approach:
      "Build the inventory from the infrastructure, not from a survey. Model gateway traffic, deployment metadata and procurement records surface AI systems automatically, and each is classified against the applicable risk framework. Obligations flow from the classification into required evidence — documentation, evaluation, human oversight design, logging — and the platform tracks which obligations are met and which are open.",
    phases: [
      {
        name: "Automated system discovery",
        detail:
          "Discover AI systems from gateway traffic, deployment metadata, procurement records and third-party contracts rather than relying on teams to register themselves.",
        artefacts: ["Discovery sources", "AI system inventory", "Third-party register"],
      },
      {
        name: "Risk classification",
        detail:
          "Classify each system against the applicable framework by purpose, affected persons and decision consequence, with the classification rationale recorded.",
        artefacts: ["Classification model", "Rationale records", "Reclassification triggers"],
      },
      {
        name: "Obligation mapping and evidence",
        detail:
          "Derive obligations from the classification and link each to concrete evidence — technical documentation, evaluation results, human oversight design, logging configuration.",
        artefacts: ["Obligation catalogue", "Evidence linkage", "Gap register"],
      },
      {
        name: "Monitoring, incidents and reporting",
        detail:
          "Post-market monitoring, serious incident reporting workflows, and conformity reporting with evidence attached, kept current as systems change.",
        artefacts: ["Monitoring plan", "Incident workflow", "Conformity reports"],
      },
    ],
    architecture: arch(
      [
        ["risk", "Risk & compliance", 0, 0.2, "client"],
        ["eng", "Engineering teams", 0, 0.54, "client"],
        ["board", "Board & regulators", 0, 0.86, "client"],
        ["disc", "Discovery service", 1, 0.28, "service", "From infrastructure"],
        ["gw", "Governance portal", 1, 0.68, "edge"],
        ["cls", "Risk classification", 2, 0.18, "service"],
        ["obl", "Obligation mapping", 2, 0.46, "service"],
        ["evi", "Evidence collection", 2, 0.74, "service"],
        ["mon", "Post-market monitoring", 2, 0.96, "service"],
        ["inv", "AI system inventory", 3, 0.3, "data"],
        ["ev", "Evidence store", 3, 0.62, "data"],
        ["gap", "Gap register", 3, 0.9, "data"],
        ["src", "Gateway, deployments, procurement", 4, 0.3, "external"],
        ["obs", "Evaluation & observability", 4, 0.72, "external"],
      ],
      [
        "src>disc",
        "disc>inv",
        "eng>gw",
        "risk>gw",
        "gw>cls",
        "inv>cls",
        "cls>obl",
        "obl>evi",
        "obs>evi:evaluation results",
        "evi>ev",
        "obl>gap:unmet obligations",
        "gap>risk",
        "mon>inv",
        "ev>board:conformity reporting",
      ],
    ),
    stack: [
      { group: "Inventory", items: ["Infrastructure-based discovery", "Third-party AI register", "System metadata"] },
      { group: "Classification", items: ["Risk framework mapping", "Recorded rationale", "Reclassification triggers"] },
      { group: "Assurance", items: ["Obligation catalogue", "Evidence linkage", "Gap register", "Post-market monitoring", "Incident reporting"] },
    ],
    integrations: ["Model gateway", "Deployment platforms", "Procurement systems", "Evaluation and observability platforms"],
    outcomes: [
      "The AI inventory comes from infrastructure, so unregistered systems still appear.",
      "Obligations are derived from classification and linked to evidence rather than tracked in a spreadsheet.",
      "Conformity reporting is assembled from current evidence, not reconstructed annually.",
    ],
    risks: [
      { risk: "Shadow AI usage escapes discovery.", mitigation: "Discovery draws on gateway traffic, network egress and procurement rather than self-registration, and coverage gaps are themselves reported." },
      { risk: "Classification is disputed internally.", mitigation: "Rationale is recorded against framework criteria and reviewed, so disagreement is about criteria rather than opinion." },
      { risk: "Evidence becomes stale as systems change.", mitigation: "Evidence is linked to live sources where possible, with staleness surfaced in the gap register." },
    ],
    tags: ["AI governance", "EU AI Act", "Risk classification", "Conformity", "Evidence"],
  },
];
