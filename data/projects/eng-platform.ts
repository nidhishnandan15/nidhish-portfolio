import { arch } from "../arch";
import type { ProjectRecord } from "../types";

/** Solution architectures — platform engineering, data and modern experience. */
export const engPlatform: ProjectRecord[] = [
  {
    ref: "ENG-044",
    slug: "internal-developer-platform",
    title: "Internal developer platform",
    tagline: "Making the compliant path the fastest one.",
    practice: "engineering",
    recordClass: "completed",
    industry: "Platform engineering",
    period: "2026",
    role: "Solutions architect — authored design",
    featured: true,
    problem:
      "As an organisation grows, every team rebuilds the same pipeline, infrastructure and observability setup slightly differently. Security and compliance respond with review gates, which slows everyone down without making anything safer — because the controls live in a checklist rather than in the path to production.",
    approach:
      "Build golden paths that are genuinely faster than doing it yourself, and put the controls inside them. A service template provisions pipeline, infrastructure, secrets, observability and security scanning from one declaration; policy-as-code enforces the standards at build and deploy rather than at a meeting. Teams can leave the path, but then they own the obligations explicitly rather than invisibly.",
    phases: [
      {
        name: "Service declaration and golden paths",
        detail:
          "One declarative service definition that provisions repository, pipeline, runtime, observability and access, with templates per workload archetype.",
        artefacts: ["Service declaration schema", "Golden path templates", "Archetype catalogue"],
      },
      {
        name: "Policy as code",
        detail:
          "Security, compliance and architectural standards expressed as executable policy evaluated in the pipeline and at admission, with clear remediation guidance rather than a refusal.",
        artefacts: ["Policy set", "Admission control", "Remediation guidance"],
      },
      {
        name: "Developer portal and self-service",
        detail:
          "A catalogue of services with ownership, dependencies, runbooks and health, plus self-service actions for the operations teams previously raised as tickets.",
        artefacts: ["Service catalogue", "Ownership model", "Self-service actions"],
      },
      {
        name: "Adoption, exceptions and measurement",
        detail:
          "Measure lead time, change failure rate and path adoption; exceptions are time-bound and tracked, so leaving the golden path is a visible decision.",
        artefacts: ["Adoption metrics", "Exception register", "Platform scorecard"],
      },
    ],
    architecture: arch(
      [
        ["dev", "Product teams", 0, 0.22, "client"],
        ["sec", "Security & compliance", 0, 0.56, "client"],
        ["plat", "Platform team", 0, 0.86, "client"],
        ["portal", "Developer portal", 1, 0.4, "edge", "Catalogue and self-service"],
        ["decl", "Service declaration", 2, 0.16, "service"],
        ["prov", "Provisioning engine", 2, 0.42, "service", "Repo, pipeline, runtime"],
        ["pol", "Policy as code", 2, 0.68, "service", "Build and admission"],
        ["obs", "Observability baseline", 2, 0.94, "service"],
        ["cat", "Service catalogue", 3, 0.3, "data", "Ownership, dependencies"],
        ["iac", "Infrastructure as code", 3, 0.62, "service"],
        ["exc", "Exception register", 3, 0.9, "data", "Time bound"],
        ["cloud", "Cloud runtime", 4, 0.5, "external"],
        ["score", "Platform scorecard", 4, 0.85, "ops"],
      ],
      [
        "dev>portal",
        "sec>pol",
        "plat>portal",
        "portal>decl",
        "decl>prov",
        "prov>iac",
        "prov>obs",
        "pol>prov:gate",
        "iac>cloud",
        "prov>cat",
        "pol~exc:approved deviations",
        "cat>score",
        "obs>score",
        "score>plat",
      ],
    ),
    stack: [
      { group: "Platform", items: ["Declarative service definition", "Golden path templates", "Infrastructure as code", "Observability baseline"] },
      { group: "Governance", items: ["Policy as code", "Admission control", "Time-bound exception register"] },
      { group: "Experience", items: ["Developer portal", "Service catalogue with ownership", "Self-service operations"] },
    ],
    integrations: ["Cloud providers", "CI/CD systems", "Secret management", "Identity and access", "Observability stack"],
    outcomes: [
      "The compliant path is the fastest path, so adoption does not depend on enforcement.",
      "Standards are executable policy rather than review meetings.",
      "Leaving the golden path is a recorded, time-bound decision with named owners.",
    ],
    risks: [
      { risk: "Golden paths do not fit real workloads and teams route around them.", mitigation: "Archetype catalogue driven by actual workloads, with adoption measured and gaps treated as platform defects." },
      { risk: "The platform becomes a bottleneck.", mitigation: "Self-service by default; platform team work is measured on how much it removes, not how much it approves." },
      { risk: "Policy blocks delivery without explaining how to comply.", mitigation: "Every policy ships with remediation guidance and an exception route that is tracked rather than informal." },
    ],
    tags: ["Platform engineering", "Policy as code", "Developer experience", "IaC", "Governance"],
  },

  {
    ref: "ENG-045",
    slug: "data-mesh-streaming-lakehouse",
    title: "Data mesh on a streaming lakehouse",
    tagline: "Giving data back to the teams who understand it, without losing the ability to join it.",
    practice: "engineering",
    recordClass: "completed",
    industry: "Data platforms",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Central data teams become a queue: they do not know the domains well enough to model them, and the domains cannot self-serve. Decentralising without standards produces the opposite failure — hundreds of incompatible datasets that cannot be joined and nobody is accountable for.",
    approach:
      "Domains own data products with contracts. A data product publishes a versioned schema, declared quality guarantees and an owner, and the platform enforces those guarantees rather than trusting them. Streaming and batch share one storage and table format so a product is consumable either way, and global governance covers interoperability — identifiers, privacy classification, lineage — rather than modelling decisions.",
    phases: [
      {
        name: "Data product contract and ownership",
        detail:
          "Define what a data product must publish: versioned schema, quality guarantees, service levels, privacy classification and a named owner.",
        artefacts: ["Data product specification", "Contract schema", "Ownership register"],
      },
      {
        name: "Streaming lakehouse foundation",
        detail:
          "One open table format over object storage serving both streaming and batch, with change data capture from operational systems and time travel for reproducibility.",
        artefacts: ["Table format standard", "CDC ingestion", "Retention and time travel policy"],
      },
      {
        name: "Automated contract enforcement",
        detail:
          "Quality and schema guarantees validated continuously, with breaches surfacing to the owner and to consumers before downstream failures occur.",
        artefacts: ["Contract tests", "Quality monitoring", "Breach notification"],
      },
      {
        name: "Federated governance and discovery",
        detail:
          "Global standards for identifiers, privacy classification and lineage, with a catalogue that makes products discoverable and their consumers visible to the owner.",
        artefacts: ["Governance standards", "Catalogue and lineage", "Consumer visibility"],
      },
    ],
    architecture: arch(
      [
        ["dom", "Domain teams", 0, 0.2, "client", "Own their products"],
        ["cons", "Analysts & applications", 0, 0.55, "client"],
        ["gov", "Governance council", 0, 0.86, "client"],
        ["cat", "Catalogue & discovery", 1, 0.4, "edge"],
        ["contract", "Contract service", 2, 0.16, "service", "Schema + guarantees"],
        ["qual", "Quality enforcement", 2, 0.42, "service"],
        ["serve", "Serving layer", 2, 0.68, "service", "Batch and streaming"],
        ["lin", "Lineage service", 2, 0.94, "service"],
        ["cdc", "CDC ingestion", 3, 0.2, "service"],
        ["lake", "Open table lakehouse", 3, 0.55, "data", "Time travel"],
        ["meta", "Metadata store", 3, 0.88, "data"],
        ["ops", "Operational systems", 4, 0.2, "external"],
        ["bi", "BI & ML consumers", 4, 0.7, "external"],
      ],
      [
        "dom>contract:publish product",
        "cons>cat:discover",
        "gov>contract:standards",
        "ops~cdc:change events",
        "cdc>lake",
        "contract>qual",
        "qual>lake:validate",
        "lake>serve",
        "serve>bi",
        "cat>meta",
        "contract>meta",
        "lin>meta",
        "serve>lin:consumption lineage",
        "qual~dom:breach notification",
      ],
    ),
    stack: [
      { group: "Storage", items: ["Open table format", "Object storage", "Time travel", "Streaming and batch from one copy"] },
      { group: "Contracts", items: ["Versioned schemas", "Declared quality guarantees", "Automated enforcement", "Breach notification"] },
      { group: "Governance", items: ["Global identifier standards", "Privacy classification", "Lineage", "Catalogue and consumer visibility"] },
    ],
    integrations: ["Operational databases via CDC", "BI tools", "ML feature pipelines", "Identity and access management"],
    outcomes: [
      "Domains publish products with enforced guarantees rather than best-effort tables.",
      "A product is consumable as a stream or a table without being built twice.",
      "Owners can see who consumes their data before they change it.",
    ],
    risks: [
      { risk: "Decentralisation produces incompatible products.", mitigation: "Global governance covers identifiers, classification and lineage, which is what interoperability actually requires." },
      { risk: "Quality guarantees are declared but not met.", mitigation: "Contracts are enforced continuously, with breaches visible to consumers and the owner rather than discovered downstream." },
      { risk: "Domain teams lack data engineering capability.", mitigation: "Platform provides templates and self-service pipelines so publishing a product does not require a specialist team." },
    ],
    tags: ["Data mesh", "Lakehouse", "Data contracts", "CDC", "Governance"],
  },

  {
    ref: "ENG-046",
    slug: "zero-trust-access-modernisation",
    title: "Zero-trust access modernisation",
    tagline: "Retiring the network perimeter without retiring the applications behind it.",
    practice: "engineering",
    recordClass: "completed",
    industry: "Security",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "The corporate network still grants implicit trust: being inside it means reaching almost everything. Replacing that with per-request authorisation is straightforward for modern applications and extremely difficult for the legacy estate that cannot be changed — which is usually where the most sensitive data lives.",
    approach:
      "Move the trust decision to an enforcement point in front of every application, so legacy systems gain identity-aware access without modification. Decisions combine identity, device posture, context and sensitivity, and they are continuous rather than at login. Migration runs application by application with the network perimeter shrinking behind it, not removed in advance.",
    phases: [
      {
        name: "Inventory and access mapping",
        detail:
          "Catalogue applications, data sensitivity, current access paths and who genuinely uses what, since most implicit access turns out to be unused.",
        artefacts: ["Application inventory", "Access path map", "Actual usage analysis"],
      },
      {
        name: "Identity-aware enforcement layer",
        detail:
          "Proxy-based enforcement in front of applications evaluating identity, device posture and context per request, allowing legacy systems to participate without code changes.",
        artefacts: ["Enforcement architecture", "Device posture signals", "Legacy integration patterns"],
      },
      {
        name: "Policy model and continuous evaluation",
        detail:
          "Policies expressed against sensitivity and role with continuous re-evaluation, so a device falling out of compliance mid-session loses access.",
        artefacts: ["Policy model", "Continuous evaluation", "Session revocation"],
      },
      {
        name: "Phased migration and perimeter reduction",
        detail:
          "Migrate per application with monitoring before enforcement, shrinking the network perimeter only once an application is fully behind the enforcement layer.",
        artefacts: ["Migration sequence", "Monitor-then-enforce process", "Perimeter reduction plan"],
      },
    ],
    architecture: arch(
      [
        ["user", "Workforce", 0, 0.2, "client"],
        ["third", "Third parties", 0, 0.52, "client"],
        ["sec", "Security operations", 0, 0.85, "client"],
        ["enf", "Enforcement proxy", 1, 0.45, "edge", "Per-request decision"],
        ["idp", "Identity provider", 2, 0.14, "service"],
        ["post", "Device posture", 2, 0.38, "service"],
        ["pdp", "Policy decision point", 2, 0.62, "service", "Continuous evaluation"],
        ["log", "Access telemetry", 2, 0.9, "service"],
        ["mod", "Modern applications", 3, 0.25, "service"],
        ["leg", "Legacy applications", 3, 0.58, "service", "Unmodified"],
        ["data", "Sensitive data stores", 3, 0.88, "data"],
        ["siem", "SIEM / detection", 4, 0.8, "external"],
      ],
      [
        "user>enf",
        "third>enf",
        "idp>pdp:identity",
        "post>pdp:device state",
        "enf>pdp:authorise request",
        "pdp>enf:allow or deny",
        "enf>mod",
        "enf>leg:no code change",
        "mod>data",
        "leg>data",
        "enf~log",
        "log>siem",
        "pdp~enf:mid-session revocation",
        "sec>pdp:policy",
      ],
    ),
    stack: [
      { group: "Enforcement", items: ["Identity-aware proxy", "Per-request authorisation", "Legacy integration without modification", "Session revocation"] },
      { group: "Signals", items: ["Identity provider", "Device posture", "Context and risk", "Data sensitivity classification"] },
      { group: "Migration", items: ["Monitor-then-enforce", "Per-application sequencing", "Perimeter reduction"] },
    ],
    integrations: ["Identity providers", "Endpoint management", "SIEM", "Legacy and modern applications"],
    outcomes: [
      "Legacy applications gain per-request authorisation without being modified.",
      "Access decisions continue during a session rather than ending at login.",
      "The network perimeter shrinks behind completed migrations rather than ahead of them.",
    ],
    risks: [
      { risk: "Enforcement breaks a critical legacy application.", mitigation: "Monitor-then-enforce per application, with observed traffic validated against policy before denial is switched on." },
      { risk: "The enforcement layer becomes a single point of failure.", mitigation: "Distributed enforcement with cached decisions and a defined fail posture agreed per application sensitivity." },
      { risk: "Policy sprawl makes access unreviewable.", mitigation: "Policies are expressed against sensitivity classes and roles rather than per application, keeping the set reviewable." },
    ],
    tags: ["Zero trust", "Security architecture", "Legacy integration", "Access control", "Migration"],
  },

  {
    ref: "ENG-047",
    slug: "event-driven-commerce-replatform",
    title: "Event-driven commerce replatform",
    tagline: "Taking a monolith apart while it keeps taking orders.",
    practice: "engineering",
    recordClass: "completed",
    industry: "Retail & commerce",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "A commerce monolith becomes the constraint on everything: a pricing change requires a full release, peak scaling means scaling the whole thing, and new channels — marketplaces, agents acting on a customer's behalf — cannot be served without touching checkout. A rewrite is too risky; the business cannot pause for two years.",
    approach:
      "Strangle it, order by order. New capability is built as event-driven services behind a routing facade, with the monolith remaining authoritative until a capability has proven itself in production. Order state becomes an explicit event-sourced saga so partial failures across inventory, payment and fulfilment resolve deterministically instead of leaving stuck orders for support to fix by hand.",
    phases: [
      {
        name: "Facade and routing",
        detail:
          "Put a routing facade in front of the monolith so traffic can be moved per capability and per segment without clients knowing which implementation served them.",
        artefacts: ["Routing facade", "Capability routing rules", "Client contract stability"],
      },
      {
        name: "Event backbone and order saga",
        detail:
          "An event backbone with an explicit order saga coordinating inventory, payment and fulfilment, including compensating actions for every failure path.",
        artefacts: ["Event schema registry", "Order saga design", "Compensation catalogue"],
      },
      {
        name: "Capability extraction",
        detail:
          "Extract capabilities in dependency order — catalogue, pricing, inventory, then checkout — running dual-write with reconciliation before switching the source of truth.",
        artefacts: ["Extraction sequence", "Dual-write and reconciliation", "Cutover criteria"],
      },
      {
        name: "New channels and peak readiness",
        detail:
          "Expose a channel-agnostic API supporting marketplaces and automated agents, with independent scaling per capability and load-tested peak behaviour.",
        artefacts: ["Channel API", "Agent-safe interaction patterns", "Peak load test results"],
      },
    ],
    architecture: arch(
      [
        ["web", "Web & app", 0, 0.14, "client"],
        ["mkt", "Marketplaces", 0, 0.4, "client"],
        ["agent", "Automated agents", 0, 0.66, "client", "Acting for customers"],
        ["store", "Store & call centre", 0, 0.9, "client"],
        ["fac", "Routing facade", 1, 0.45, "edge", "Per-capability routing"],
        ["cat", "Catalogue", 2, 0.12, "service"],
        ["price", "Pricing", 2, 0.34, "service"],
        ["inv", "Inventory", 2, 0.56, "service"],
        ["order", "Order saga", 2, 0.78, "service", "Event sourced"],
        ["mono", "Legacy monolith", 2, 0.96, "service", "Authoritative until proven"],
        ["bus", "Event backbone", 3, 0.5, "service"],
        ["evt", "Event store", 3, 0.8, "data"],
        ["pay", "Payments", 4, 0.3, "external"],
        ["ful", "Fulfilment & WMS", 4, 0.65, "external"],
      ],
      [
        "web>fac",
        "mkt>fac",
        "agent>fac",
        "store>fac",
        "fac>cat",
        "fac>price",
        "fac>inv",
        "fac>order",
        "fac>mono:not yet extracted",
        "order~bus",
        "inv~bus",
        "price~bus",
        "mono~bus:dual write",
        "bus>evt",
        "order>pay",
        "order~ful",
      ],
    ),
    stack: [
      { group: "Migration", items: ["Strangler facade", "Per-capability routing", "Dual-write with reconciliation", "Cutover criteria"] },
      { group: "Events", items: ["Event backbone", "Schema registry", "Event-sourced order saga", "Compensating actions"] },
      { group: "Channels", items: ["Channel-agnostic API", "Marketplace integration", "Agent-safe interaction patterns"] },
    ],
    integrations: ["Payment providers", "Fulfilment and WMS", "Marketplaces", "Tax and promotions engines"],
    outcomes: [
      "Capabilities move one at a time, with the monolith authoritative until the replacement is proven.",
      "Partial failures resolve through defined compensation rather than becoming support tickets.",
      "New channels, including automated agents, are served without touching checkout internals.",
    ],
    risks: [
      { risk: "Dual-write divergence corrupts data.", mitigation: "Reconciliation runs continuously during dual-write, and the monolith stays authoritative until variance is zero over an agreed window." },
      { risk: "Saga compensation paths are untested.", mitigation: "Every failure path has an explicit compensating action with fault injection tests in the pipeline." },
      { risk: "Automated agents behave unlike human traffic at peak.", mitigation: "Agent interactions have distinct rate limits, idempotency requirements and load profiles in peak testing." },
    ],
    tags: ["Commerce", "Strangler pattern", "Event-driven", "Saga", "Replatform"],
  },

  {
    ref: "ENG-048",
    slug: "real-time-customer-data-platform",
    title: "Real-time customer data platform",
    tagline: "Knowing what a customer did four seconds ago, not last night.",
    practice: "engineering",
    recordClass: "completed",
    industry: "Customer experience",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Customer data platforms promise a unified profile and deliver a nightly batch, which means decisions are made against a customer who no longer exists. Identity resolution is probabilistic and frequently wrong, consent is applied inconsistently across channels, and the business cannot explain why a particular person received a particular message.",
    approach:
      "Build the profile as a streaming projection with consent evaluated at activation, not at ingestion. Identity resolution keeps deterministic and probabilistic links separate so a confident match is distinguishable from a guess, and every activation records which profile version and which consent state produced it — which is what makes the system explainable when a customer asks.",
    phases: [
      {
        name: "Identity resolution with confidence",
        detail:
          "Deterministic links from authenticated events and probabilistic links scored separately, never merged silently, so downstream use can require a confidence level.",
        artefacts: ["Identity graph", "Confidence scoring", "Merge and split handling"],
      },
      {
        name: "Streaming profile projection",
        detail:
          "Profile attributes and real-time computed features maintained as a streaming projection with low-latency reads for decisioning.",
        artefacts: ["Profile schema", "Feature computation", "Low-latency serving"],
      },
      {
        name: "Consent and preference enforcement",
        detail:
          "Consent and channel preferences evaluated at the moment of activation across every channel, with suppression applied centrally rather than per tool.",
        artefacts: ["Consent model", "Activation-time evaluation", "Central suppression"],
      },
      {
        name: "Decisioning, activation and explainability",
        detail:
          "Real-time decisioning with audience activation to downstream channels, and a per-message record of the profile version and consent state that produced it.",
        artefacts: ["Decisioning service", "Channel activation", "Explainability record"],
      },
    ],
    architecture: arch(
      [
        ["web", "Web & app events", 0, 0.14, "external"],
        ["crm", "CRM & transactions", 0, 0.4, "external"],
        ["mkt", "Marketing team", 0, 0.68, "client"],
        ["dpo", "Privacy office", 0, 0.92, "client"],
        ["ing", "Streaming ingestion", 1, 0.3, "edge"],
        ["ident", "Identity resolution", 2, 0.16, "service", "Deterministic vs probabilistic"],
        ["prof", "Profile projection", 2, 0.42, "service", "Streaming"],
        ["cons", "Consent & preferences", 2, 0.68, "service"],
        ["dec", "Decisioning", 2, 0.94, "service"],
        ["graph", "Identity graph", 3, 0.25, "data"],
        ["store", "Profile store", 3, 0.55, "data", "Low latency"],
        ["expl", "Activation record", 3, 0.88, "data", "Profile + consent version"],
        ["chan", "Channels", 4, 0.6, "external", "Email, push, ads, site"],
      ],
      [
        "web~ing",
        "crm~ing",
        "ing>ident",
        "ident>graph",
        "ing>prof",
        "graph>prof",
        "prof>store",
        "mkt>dec:audiences",
        "store>dec",
        "cons>dec:evaluated at activation",
        "dec>chan",
        "dec>expl",
        "expl>dpo",
        "cons>dpo",
      ],
    ),
    stack: [
      { group: "Identity", items: ["Deterministic and probabilistic links held separately", "Confidence scoring", "Merge and split handling"] },
      { group: "Profile", items: ["Streaming projection", "Real-time feature computation", "Low-latency serving"] },
      { group: "Governance", items: ["Activation-time consent evaluation", "Central suppression", "Per-message explainability record"] },
    ],
    integrations: ["Web and app event streams", "CRM and transaction systems", "Email, push, advertising and on-site channels"],
    outcomes: [
      "Decisions use a profile measured in seconds rather than hours.",
      "A probabilistic match is never mistaken for a confirmed one.",
      "Every message can be explained by the profile version and consent state that produced it.",
    ],
    risks: [
      { risk: "Probabilistic matching merges two real people.", mitigation: "Confidence is explicit, merges are reversible, and high-impact activations require deterministic links." },
      { risk: "Consent is applied inconsistently per channel.", mitigation: "Suppression is evaluated centrally at activation; channels receive an already-filtered audience." },
      { risk: "Streaming complexity makes failures hard to diagnose.", mitigation: "Projections are replayable from the event log, so a profile can be rebuilt and compared." },
    ],
    tags: ["CDP", "Streaming", "Identity resolution", "Consent", "Real-time decisioning"],
  },

  {
    ref: "ENG-049",
    slug: "spatial-computing-field-service",
    title: "Spatial computing for field service",
    tagline: "Hands-free guidance for an engineer standing inside a switch room.",
    practice: "engineering",
    recordClass: "completed",
    industry: "Field operations",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Complex field maintenance depends on expertise that is retiring. A less experienced engineer at an unfamiliar site has a manual, a phone with no signal and equipment where the wrong action is dangerous. Remote expert support works only when connectivity does, which at a substation or in a plant room it usually does not.",
    approach:
      "Make the guidance work offline and the expert optional. Procedures are authored as spatially anchored steps tied to recognised equipment, downloaded before the visit, and executed hands-free with step confirmation captured as evidence. Remote expert assistance layers on when connectivity allows, but the procedure never depends on it.",
    phases: [
      {
        name: "Equipment recognition and spatial anchoring",
        detail:
          "Recognise equipment from models or markers and anchor guidance to real positions, so instructions point at the actual component rather than describing it.",
        artefacts: ["Recognition pipeline", "Spatial anchor model", "Equipment library"],
      },
      {
        name: "Procedure authoring and offline packaging",
        detail:
          "Author procedures as ordered, anchored steps with safety gates, packaged for offline download against the scheduled work order.",
        artefacts: ["Authoring tool", "Procedure package format", "Pre-visit sync"],
      },
      {
        name: "Hands-free execution and evidence",
        detail:
          "Voice and gesture-driven step progression with mandatory confirmations at safety gates, capturing photographic and sensor evidence as the work proceeds.",
        artefacts: ["Execution runtime", "Safety gate handling", "Evidence capture"],
      },
      {
        name: "Remote expert and knowledge feedback",
        detail:
          "Opportunistic remote expert sessions with shared spatial context, and field feedback that improves procedures rather than being lost in a report.",
        artefacts: ["Remote session design", "Bandwidth adaptation", "Procedure feedback loop"],
      },
    ],
    architecture: arch(
      [
        ["eng", "Field engineer headset", 0, 0.2, "client", "Offline capable"],
        ["exp", "Remote expert", 0, 0.55, "client", "Optional"],
        ["auth", "Procedure authors", 0, 0.86, "client"],
        ["gw", "Sync gateway", 1, 0.45, "edge", "Pre-visit and on-return"],
        ["rec", "Equipment recognition", 2, 0.16, "service", "On device"],
        ["proc", "Procedure service", 2, 0.42, "service"],
        ["sess", "Remote session service", 2, 0.68, "service", "Bandwidth adaptive"],
        ["evid", "Evidence service", 2, 0.94, "service"],
        ["lib", "Equipment & anchor library", 3, 0.3, "data"],
        ["pkg", "Offline packages", 3, 0.6, "data"],
        ["rec2", "Work evidence store", 3, 0.88, "data"],
        ["fsm", "Field service management", 4, 0.4, "external"],
        ["asset", "Asset management", 4, 0.75, "external"],
      ],
      [
        "eng>gw:sync",
        "exp>sess",
        "auth>proc",
        "fsm~gw:work orders",
        "proc>pkg",
        "lib>pkg",
        "pkg>eng:pre-visit download",
        "rec>eng:on-device",
        "eng>evid:step confirmations",
        "evid>rec2",
        "rec2>asset",
        "eng~sess:when connected",
        "eng>proc:feedback",
      ],
    ),
    stack: [
      { group: "Spatial", items: ["Model and marker-based recognition", "Spatial anchoring", "Hands-free interaction"] },
      { group: "Offline", items: ["Pre-visit procedure packaging", "On-device recognition", "Deferred evidence sync"] },
      { group: "Assurance", items: ["Safety gate confirmations", "Photographic and sensor evidence", "Procedure feedback loop"] },
    ],
    integrations: ["Field service management", "Asset management", "Equipment CAD and documentation", "Remote collaboration"],
    outcomes: [
      "Guidance works at sites with no connectivity, because the procedure is already on the device.",
      "Safety gates require explicit confirmation and produce evidence as a by-product.",
      "Field feedback improves the procedure rather than disappearing into a visit report.",
    ],
    risks: [
      { risk: "Recognition fails on an unexpected equipment variant.", mitigation: "Marker fallback and a manual step-selection path, with unrecognised variants reported to extend the library." },
      { risk: "Hands-free interaction fails in a noisy environment.", mitigation: "Gesture and physical controller alternatives; no safety gate depends on voice alone." },
      { risk: "Evidence is lost before sync.", mitigation: "Evidence is written to durable device storage with integrity checks and retried sync until acknowledged." },
    ],
    tags: ["Spatial computing", "AR", "Offline-first", "Field service", "Safety"],
  },

  {
    ref: "ENG-050",
    slug: "ebpf-observability-finops",
    title: "eBPF observability and FinOps platform",
    tagline: "Finding out what the cloud bill is actually paying for.",
    practice: "engineering",
    recordClass: "completed",
    industry: "Platform engineering",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Cloud spend grows faster than traffic and nobody can attribute it. Shared clusters mix many teams' workloads under one invoice line, instrumentation is inconsistent because it depends on each team adding it, and the performance data that would explain the cost lives in a different tool from the cost data.",
    approach:
      "Collect at the kernel so coverage does not depend on application instrumentation, and join performance with cost in one model. eBPF gives per-workload network, CPU and I/O attribution without code changes; cost allocation maps those measurements onto billing so a team sees what its service costs and why. Recommendations are expressed as the engineering change required, not as a generic rightsizing suggestion.",
    phases: [
      {
        name: "Kernel-level collection",
        detail:
          "eBPF-based collection of network flows, CPU time, memory and I/O attributed per workload and namespace, with no application changes and bounded overhead.",
        artefacts: ["Collector design", "Overhead budget", "Attribution model"],
      },
      {
        name: "Unified performance and cost model",
        detail:
          "Join measured resource consumption with cloud billing data, including shared and idle capacity allocated on a declared, auditable basis.",
        artefacts: ["Cost allocation model", "Shared cost policy", "Unit economics definitions"],
      },
      {
        name: "Service-level attribution and unit economics",
        detail:
          "Attribute cost to services, teams and customer-facing units so the business can see cost per order, per tenant or per request.",
        artefacts: ["Service ownership mapping", "Unit cost metrics", "Tenant attribution"],
      },
      {
        name: "Actionable optimisation",
        detail:
          "Recommendations expressed as specific engineering changes with expected saving and risk, tracked through to implementation rather than listed on a dashboard.",
        artefacts: ["Recommendation engine", "Saving tracking", "Implementation workflow"],
      },
    ],
    architecture: arch(
      [
        ["eng", "Engineering teams", 0, 0.2, "client"],
        ["fin", "Finance & FinOps", 0, 0.55, "client"],
        ["lead", "Leadership", 0, 0.86, "client"],
        ["agent", "eBPF collectors", 1, 0.3, "edge", "No app changes"],
        ["gw", "Query gateway", 1, 0.72, "edge"],
        ["attr", "Attribution service", 2, 0.18, "service"],
        ["cost", "Cost allocation", 2, 0.45, "service", "Including shared and idle"],
        ["unit", "Unit economics", 2, 0.72, "service"],
        ["rec", "Recommendations", 2, 0.95, "service"],
        ["tsdb", "Telemetry store", 3, 0.3, "data", "High cardinality"],
        ["bill", "Billing data", 3, 0.62, "data"],
        ["own", "Service ownership", 3, 0.88, "data"],
        ["cloud", "Cloud providers", 4, 0.55, "external"],
      ],
      [
        "agent>tsdb:flows, CPU, I/O",
        "cloud>bill:invoices",
        "tsdb>attr",
        "own>attr",
        "attr>cost",
        "bill>cost",
        "cost>unit",
        "unit>gw",
        "cost>rec",
        "tsdb>rec:performance context",
        "gw>eng",
        "gw>fin",
        "unit>lead",
        "rec>eng:specific changes",
      ],
    ),
    stack: [
      { group: "Collection", items: ["eBPF kernel collectors", "Per-workload attribution", "Bounded overhead", "No application instrumentation"] },
      { group: "Cost", items: ["Billing integration", "Shared and idle allocation policy", "Unit economics", "Tenant attribution"] },
      { group: "Action", items: ["Engineering-specific recommendations", "Expected saving and risk", "Implementation tracking"] },
    ],
    integrations: ["Cloud provider billing", "Container orchestration", "Service ownership registries", "CI/CD for change tracking"],
    outcomes: [
      "Coverage does not depend on teams remembering to instrument their services.",
      "Cost and performance are in one model, so an expensive service can be explained.",
      "Recommendations name the engineering change rather than suggesting generic rightsizing.",
    ],
    risks: [
      { risk: "Kernel-level collection adds unacceptable overhead.", mitigation: "An explicit overhead budget with sampling and automatic back-off under load." },
      { risk: "High-cardinality telemetry becomes the biggest cost itself.", mitigation: "Aggregation at the edge with retention tiering, and the platform's own cost reported alongside the savings it finds." },
      { risk: "Shared cost allocation is disputed.", mitigation: "The allocation basis is declared, auditable and agreed with finance before reporting begins." },
    ],
    tags: ["eBPF", "Observability", "FinOps", "Cost engineering", "Platform"],
  },
];
