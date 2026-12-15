import { arch } from "../arch";
import type { ProjectRecord } from "../types";

/**
 * Delivered engagements. Every record here traces to work on Nidhish's CV.
 * Outcomes are stated at the level he can evidence in an interview.
 */
export const engDelivered: ProjectRecord[] = [
  {
    ref: "ENG-001",
    slug: "barseen-live-streaming-platform",
    title: "Barseen",
    tagline: "A social platform where one broadcast reaches five networks at once.",
    practice: "engineering",
    recordClass: "delivered",
    industry: "Media & streaming",
    context: "TryCyfer Technologies — client platform",
    period: "2025",
    role: "Partial development ownership and full delivery management",
    featured: true,
    problem:
      "Creators were running the same live show five times, once per network, because no single tool could push one camera feed to Facebook, Instagram, YouTube, TikTok and Twitch together. Every extra destination meant another encoder, another operator and another set of comments nobody was reading.",
    approach:
      "We separated capture from distribution. The browser captures once over WebRTC into a media server, and a fan-out layer re-publishes that single ingest to each destination over RTMP via Restream, so adding a network costs a configuration row rather than a second broadcast. Around that sit four coordinated applications — viewer web, creator console, Android and iOS — all speaking to the same API surface so a feature ships once and appears everywhere.",
    phases: [
      {
        name: "Requirement definition and streaming feasibility",
        detail:
          "Mapped the creator workflow end to end, then pinned the hard constraints early: acceptable glass-to-glass latency, concurrent viewer ceiling per room, and which destinations enforce exclusive stream keys. Platform policy differences drove more of the design than the code did.",
        artefacts: ["BRD", "FRD", "Latency and concurrency budget", "Destination policy matrix"],
      },
      {
        name: "WebRTC and media architecture",
        detail:
          "Chose a selective forwarding topology over a mesh so publisher upstream stays flat as the room grows. Defined the signalling contract, TURN fallback for restrictive networks, adaptive bitrate ladders, and the RTMP fan-out handoff to Restream.",
        artefacts: ["HLD", "Signalling protocol spec", "TURN/STUN topology", "Bitrate ladder"],
      },
      {
        name: "Multi-application build across distributed squads",
        detail:
          "Ran user web, admin console, Android and iOS as parallel tracks against a frozen API contract, with a shared component and event vocabulary so the four clients behaved identically under the same server state.",
        artefacts: ["API contract", "Shared event vocabulary", "Four release trains"],
      },
      {
        name: "Go-live orchestration and operational handover",
        detail:
          "Load-rehearsed the fan-out path against live destinations, built a reconnect and stream-recovery procedure for mid-broadcast drops, and handed operations a runbook covering destination key rotation and failed-publish triage.",
        artefacts: ["Load rehearsal report", "Recovery runbook", "Ops handover pack"],
      },
    ],
    architecture: arch(
      [
        ["creator", "Creator console", 0, 0.2, "client", "Web capture, destination selection"],
        ["viewer", "Viewer web", 0, 0.5, "client"],
        ["mobile", "Android / iOS", 0, 0.8, "client", "Native capture and playback"],
        ["sig", "Signalling service", 1, 0.25, "edge", "Offer/answer, ICE, room state"],
        ["api", "Platform API", 1, 0.7, "edge", "Auth, profiles, social graph"],
        ["sfu", "Media server (SFU)", 2, 0.2, "service", "Single ingest, selective forward"],
        ["fan", "RTMP fan-out", 2, 0.55, "service", "Per-destination re-publish"],
        ["social", "Social & comments", 2, 0.85, "service"],
        ["restream", "Restream", 3, 0.3, "external", "FB, IG, YouTube, TikTok, Twitch"],
        ["turn", "TURN / STUN", 3, 0.6, "external"],
        ["store", "Session & media store", 3, 0.85, "data"],
      ],
      [
        "creator>sig:WSS",
        "viewer>sig:WSS",
        "mobile>sig:WSS",
        "creator>api:REST",
        "viewer>api:REST",
        "mobile>api:REST",
        "sig>sfu:SDP / ICE",
        "sfu>fan:single ingest",
        "fan>restream:RTMP",
        "sfu>turn:relay fallback",
        "api>social",
        "api>store",
        "sfu>store:recordings",
      ],
    ),
    stack: [
      { group: "Media", items: ["WebRTC", "SFU topology", "RTMP", "Restream", "TURN/STUN", "Adaptive bitrate"] },
      { group: "Applications", items: ["Web (user + admin)", "Android", "iOS", "Real-time websockets"] },
      { group: "Platform", items: ["REST API", "Event-driven services", "Cloud media storage"] },
      { group: "Delivery", items: ["Jira", "Parallel squad model", "Frozen API contracts"] },
    ],
    integrations: ["Restream", "Facebook Live", "Instagram", "YouTube Live", "TikTok", "Twitch"],
    outcomes: [
      "One capture session reaches five networks simultaneously, removing the repeat-broadcast workflow entirely.",
      "Four client applications shipped against a single API contract, keeping behaviour consistent across web, Android and iOS.",
      "Distributed squads delivered to a shared SDLC cadence with Jira as the single source of delivery truth.",
    ],
    risks: [
      {
        risk: "A destination network changes stream-key or policy rules without notice.",
        mitigation: "Destinations are configuration, not code; a policy matrix is reviewed per release and a failed publish degrades that one target rather than the broadcast.",
      },
      {
        risk: "Restrictive corporate and mobile networks block peer connections.",
        mitigation: "TURN relay fallback with an explicit connectivity pre-flight before the creator goes live.",
      },
      {
        risk: "Four clients drift apart in behaviour.",
        mitigation: "Frozen API contract plus a shared event vocabulary, with contract tests gating each client release.",
      },
    ],
    tags: ["WebRTC", "Live streaming", "Multi-platform", "Mobile", "Social", "Real-time"],
  },

  {
    ref: "ENG-002",
    slug: "quotivo-real-estate-platform",
    title: "Quotivo",
    tagline: "Channel-sales and property management for brokers who cannot leak a client list.",
    practice: "engineering",
    recordClass: "delivered",
    industry: "PropTech",
    context: "TryCyfer Technologies — client platform",
    period: "2025",
    role: "Product owner, roadmap and delivery governance",
    featured: true,
    problem:
      "Channel sales in real estate runs on referrals between brokers, agents and transaction coordinators who are commercially wary of each other. Shared tooling kept failing on the same point: the moment one party could see another's client contact details, nobody would put real inventory into the system.",
    approach:
      "Privacy is the product, so the data model enforces it rather than the UI hiding it. Contact identity sits behind a disclosure policy evaluated per role and per deal stage, and the three roles — broker, agent, transaction coordinator — get genuinely different workflows over the same deal record rather than one screen with buttons greyed out. The platform ships web, iOS and Android against one requirement set.",
    phases: [
      {
        name: "Requirement definition across three adversarial roles",
        detail:
          "Ran separate discovery per role, then reconciled the conflicts explicitly instead of averaging them. The output named, for every field on a deal, who may see it and at what stage.",
        artefacts: ["BRD", "FRD", "Field-level disclosure matrix", "Role journey maps"],
      },
      {
        name: "Privacy-first domain model",
        detail:
          "Separated the party record from the contact record so a deal can reference a buyer without exposing a phone number. Disclosure became a first-class policy object with an audit trail on every reveal.",
        artefacts: ["Domain model", "Disclosure policy spec", "Audit event catalogue"],
      },
      {
        name: "Role-based workflow engine",
        detail:
          "Deal progression is a state machine with role-gated transitions, so a transaction coordinator can move a file to closing while an agent cannot, and every transition writes an immutable event.",
        artefacts: ["State machine spec", "RBAC matrix", "Transition test suite"],
      },
      {
        name: "Cross-platform delivery and roadmap governance",
        detail:
          "Sequenced web, iOS and Android releases so the privacy rules landed in the shared service layer before any client shipped, and ran roadmap review against commercial priority each sprint.",
        artefacts: ["Release sequence", "Roadmap register", "Sprint governance pack"],
      },
    ],
    architecture: arch(
      [
        ["broker", "Broker web", 0, 0.15, "client"],
        ["agent", "Agent app", 0, 0.45, "client", "iOS and Android"],
        ["tc", "Transaction coordinator", 0, 0.78, "client"],
        ["gw", "API gateway", 1, 0.5, "edge", "AuthN, tenant resolution"],
        ["policy", "Disclosure policy engine", 2, 0.18, "service", "Evaluates every field read"],
        ["deal", "Deal & workflow service", 2, 0.5, "service", "State machine, role-gated"],
        ["listing", "Listing & inventory", 2, 0.82, "service"],
        ["party", "Party registry", 3, 0.2, "data", "Identity separated from contact"],
        ["contact", "Contact vault", 3, 0.45, "data", "Reveal requires policy pass"],
        ["audit", "Audit log", 3, 0.72, "data", "Immutable, append-only"],
        ["notify", "Notifications", 3, 0.92, "external"],
      ],
      [
        "broker>gw:HTTPS",
        "agent>gw:HTTPS",
        "tc>gw:HTTPS",
        "gw>policy",
        "gw>deal:REST",
        "gw>listing:REST",
        "policy>contact:gated read",
        "deal>party",
        "deal>listing",
        "policy~audit:every decision",
        "deal~audit:every transition",
        "deal~notify:stage events",
      ],
    ),
    stack: [
      { group: "Platform", items: ["API-first services", "Policy engine", "Event sourcing on deal state"] },
      { group: "Clients", items: ["Responsive web", "iOS", "Android"] },
      { group: "Security", items: ["RBAC", "Field-level disclosure", "Append-only audit"] },
      { group: "Delivery", items: ["BRD/FRD ownership", "Jira roadmap governance", "Phased cross-platform release"] },
    ],
    integrations: ["Email and SMS notification providers", "Document storage"],
    outcomes: [
      "Brokers, agents and coordinators work the same deal without any party gaining access to another's client contacts.",
      "Every disclosure and every stage transition is independently auditable.",
      "One requirement set drove three clients, removing per-platform behavioural drift.",
    ],
    risks: [
      {
        risk: "A privacy rule leaks through an unguarded report or export.",
        mitigation: "Reads route through the policy engine without exception, including exports; reporting consumes a redacted projection rather than the source tables.",
      },
      {
        risk: "Role workflows diverge so far that the product becomes three products.",
        mitigation: "A single deal state machine with role-gated transitions, so workflows differ in permission rather than in domain logic.",
      },
      {
        risk: "Commission disputes with no evidence trail.",
        mitigation: "Append-only audit of referral chain and stage transitions, retained as the system of record.",
      },
    ],
    tags: ["PropTech", "RBAC", "Privacy by design", "Workflow engine", "Cross-platform"],
  },

  {
    ref: "ENG-003",
    slug: "krylinpro-fitness-platform",
    title: "KrylinPro",
    tagline: "A fitness platform launched into four regulatory regions at once.",
    practice: "engineering",
    recordClass: "delivered",
    industry: "Health & fitness",
    context: "TryCyfer Technologies — client platform",
    period: "2025",
    role: "Delivery management, product strategy and multi-region launch",
    problem:
      "A fitness product that works in one country rarely survives four. Payments, health-data handling, trainer certification claims and even what you are allowed to call a nutrition plan all change between the UAE, the EU, the UK and the USA — and the business wanted all four live, not sequenced.",
    approach:
      "Treated region as a configuration dimension rather than a fork. A single product core carries region-scoped policy for payments, data residency, consent and content claims, so a new market is onboarded through configuration and legal review rather than a code branch. Phase 2 and Phase 3 roadmaps were defined up front so scalability work was budgeted before the first launch, not after it.",
    phases: [
      {
        name: "Market and compliance mapping",
        detail:
          "Produced a per-region matrix covering payment rails and currency, health-data classification, consent wording, and the claims the product may legally make about outcomes. This matrix, not the feature list, drove the architecture.",
        artefacts: ["Region compliance matrix", "Consent model", "Payment rail selection"],
      },
      {
        name: "Brand, positioning and product strategy",
        detail:
          "Led branding and positioning alongside the build so the product shipped with a coherent identity across four markets rather than a default template per region.",
        artefacts: ["Brand system", "Positioning per region", "Launch narrative"],
      },
      {
        name: "Region-aware platform build",
        detail:
          "Single core with region-scoped configuration for pricing, content eligibility, data residency and consent capture; programme and nutrition content gated by what each region permits.",
        artefacts: ["Region configuration schema", "Content eligibility rules", "Residency plan"],
      },
      {
        name: "Phase 2 and Phase 3 roadmap definition",
        detail:
          "Defined version upgrades and scalability planning as a funded roadmap — wearable ingestion, trainer marketplace and load headroom — so growth work had a sequence before launch pressure arrived.",
        artefacts: ["Phase 2/3 roadmap", "Scalability plan", "Version upgrade path"],
      },
    ],
    architecture: arch(
      [
        ["app", "Member app", 0, 0.25, "client"],
        ["trainer", "Trainer console", 0, 0.6, "client"],
        ["admin", "Business admin", 0, 0.88, "client"],
        ["gw", "API gateway", 1, 0.5, "edge", "Region resolution at the edge"],
        ["region", "Region policy service", 2, 0.15, "service", "Pricing, consent, claims, residency"],
        ["prog", "Programme & workout engine", 2, 0.45, "service"],
        ["pay", "Billing & subscriptions", 2, 0.75, "service"],
        ["content", "Content library", 3, 0.2, "data", "Eligibility-tagged per region"],
        ["member", "Member & health data", 3, 0.48, "data", "Residency-scoped stores"],
        ["psp", "Regional payment providers", 3, 0.78, "external", "UAE, EU, UK, USA rails"],
        ["wear", "Wearables (Phase 2)", 3, 0.95, "external"],
      ],
      [
        "app>gw:HTTPS",
        "trainer>gw",
        "admin>gw",
        "gw>region:resolve market",
        "gw>prog:REST",
        "gw>pay:REST",
        "region>content:eligibility",
        "prog>content",
        "prog>member",
        "pay>psp:region rail",
        "region>member:residency routing",
        "wear~prog:activity events",
      ],
    ),
    stack: [
      { group: "Platform", items: ["Region-scoped configuration core", "Subscription billing", "Content eligibility engine"] },
      { group: "Clients", items: ["Mobile member app", "Trainer console", "Business admin"] },
      { group: "Compliance", items: ["Consent capture per region", "Data residency routing", "Claims governance"] },
      { group: "Delivery", items: ["Product strategy", "Brand system", "Phase 2/3 roadmap"] },
    ],
    integrations: ["Regional payment service providers", "Wearable and activity sources (roadmap)"],
    outcomes: [
      "Four regions — UAE, EU, UK and USA — served from one product core with region as configuration.",
      "Branding, positioning and business-entity registration led alongside the technical build.",
      "Phase 2 and Phase 3 scalability work defined and sequenced before launch rather than retrofitted.",
    ],
    risks: [
      {
        risk: "A region's health-data rules force a data move after launch.",
        mitigation: "Residency routing designed in from the start, so member data location is a policy value rather than a migration project.",
      },
      {
        risk: "Marketing claims that are legal in one market are not in another.",
        mitigation: "Content carries region eligibility tags and will not render where it is not permitted.",
      },
      {
        risk: "Four payment rails multiply failure modes.",
        mitigation: "A single billing abstraction over per-region providers, with reconciliation against one subscription ledger.",
      },
    ],
    tags: ["Multi-region", "Health data", "Subscriptions", "Compliance", "Product strategy"],
  },

  {
    ref: "ENG-004",
    slug: "astrotarra-laravel-modernisation",
    title: "AstroTarra — Laravel v6.4 → v12 modernisation",
    tagline: "Six major framework versions crossed without taking the product offline.",
    practice: "engineering",
    recordClass: "delivered",
    industry: "Consumer platforms",
    context: "TryCyfer Technologies — client platform",
    period: "2025",
    role: "Architecture planning and delivery management",
    featured: true,
    problem:
      "A live astrology platform was stranded on Laravel 6.4. Security patches had stopped, the dependency tree would no longer resolve against current packages, and hosting was being deprecated underneath it — but the product took revenue daily, so a maintenance window measured in days was never available.",
    approach:
      "Treated it as a migration programme, not an upgrade ticket. Mapped every breaking change across the version path, modernised dependencies in tranches behind the existing public contract, and ran the new stack in parallel with production traffic shifted progressively, so rollback was always one routing change rather than a restore from backup.",
    phases: [
      {
        name: "Dependency and breaking-change audit",
        detail:
          "Walked the full upgrade path version by version, cataloguing framework breaking changes, abandoned packages and behaviour that had quietly changed. Produced an ordered remediation backlog rather than a single big-bang branch.",
        artefacts: ["Breaking-change register", "Dependency replacement plan", "Ordered remediation backlog"],
      },
      {
        name: "Architecture planning and code modernisation",
        detail:
          "Reorganised the codebase so framework-coupled code sat behind internal seams, replaced abandoned packages, and brought the application onto supported language and runtime versions.",
        artefacts: ["Target architecture", "Seam map", "Package replacement set"],
      },
      {
        name: "Regression safety net",
        detail:
          "Built regression coverage over the revenue-critical journeys first — purchase, consultation booking, content delivery — so the migration had an objective pass condition rather than a visual check.",
        artefacts: ["Regression suite", "Critical journey catalogue", "Pass criteria"],
      },
      {
        name: "Zero-downtime phased production release",
        detail:
          "Ran old and new side by side, shifted traffic in stages with health gates between them, and kept a single-step rollback available throughout. Database changes were expand-then-contract so both versions could read the same schema during the overlap.",
        artefacts: ["Zero-downtime release plan", "Traffic shift gates", "Rollback procedure"],
      },
    ],
    architecture: arch(
      [
        ["users", "Live users", 0, 0.5, "client", "Traffic never paused"],
        ["lb", "Load balancer", 1, 0.5, "edge", "Weighted traffic split"],
        ["v6", "Laravel 6.4 (outgoing)", 2, 0.25, "service"],
        ["v12", "Laravel 12 (incoming)", 2, 0.72, "service"],
        ["shared", "Shared schema", 3, 0.5, "data", "Expand-then-contract migrations"],
        ["queue", "Queue workers", 3, 0.8, "service", "Version-tagged jobs"],
        ["health", "Health gates", 1, 0.9, "ops", "Error rate, latency, business KPIs"],
        ["roll", "Rollback control", 2, 0.95, "ops", "One routing change"],
      ],
      [
        "users>lb:HTTPS",
        "lb>v6:declining weight",
        "lb>v12:increasing weight",
        "v6>shared",
        "v12>shared",
        "v6~queue",
        "v12~queue",
        "health>lb:gate or hold",
        "roll>lb:revert weights",
      ],
    ),
    stack: [
      { group: "Runtime", items: ["Laravel 12", "Modern PHP runtime", "Queue workers"] },
      { group: "Migration technique", items: ["Expand-then-contract schema", "Weighted traffic shift", "Parallel run", "Single-step rollback"] },
      { group: "Quality", items: ["Regression suite over revenue journeys", "Health-gated promotion"] },
      { group: "Delivery", items: ["Breaking-change register", "Tranche-based remediation", "Phased production release"] },
    ],
    outcomes: [
      "Six major framework versions crossed on a live, revenue-taking product with no planned downtime.",
      "Dependency tree returned to supported, patchable versions.",
      "Rollback remained a routing change throughout the migration rather than a restore.",
    ],
    risks: [
      {
        risk: "A behaviour change surfaces only under real traffic.",
        mitigation: "Progressive traffic shift with health gates on error rate, latency and business KPIs; the shift holds automatically rather than continuing.",
      },
      {
        risk: "Schema changes break the outgoing version mid-migration.",
        mitigation: "Expand-then-contract only — add first, migrate readers, remove last — so both versions read the same schema during overlap.",
      },
      {
        risk: "Queued jobs written by one version are consumed by the other.",
        mitigation: "Version-tagged job payloads with compatibility handling for the overlap window.",
      },
    ],
    tags: ["Legacy modernisation", "Zero downtime", "Laravel", "Migration", "Risk management"],
  },

  {
    ref: "ENG-005",
    slug: "zucora-smartone-dashboard",
    title: "Zucora SmartOne Dashboard",
    tagline: "Service-plan lifecycle and retailer operations, kept in step with NetSuite in real time.",
    practice: "engineering",
    recordClass: "delivered",
    industry: "Service & warranty operations",
    context: "Zucora, Canada",
    period: "2025",
    role: "End-to-end delivery lead",
    featured: true,
    problem:
      "Service-plan operations were split between an admin tool, a retailer process and a finance system that disagreed with each other. Activations and cancellations reached NetSuite late or not at all, SKU replacements were handled by hand, and invoicing exceptions were found at month end instead of when they happened.",
    approach:
      "Built one operations platform that owns the service-plan lifecycle and treats NetSuite as a synchronised system of record rather than a destination for nightly files. A middleware layer carries activations, cancellations and replacements both ways with idempotency and a visible exception queue, and SKU replacement logic — previously tribal knowledge — became codified rules that produce the correct invoice line automatically.",
    phases: [
      {
        name: "Lifecycle and retailer process definition",
        detail:
          "Modelled the service plan as an explicit lifecycle — quote, activation, amendment, claim, replacement, cancellation — and mapped how each retailer actually works, including where they deviate from the official process.",
        artefacts: ["Lifecycle state model", "Retailer workflow map", "Exception taxonomy"],
      },
      {
        name: "RBAC and ABAC access design",
        detail:
          "Role-based access for internal functions, attribute-based for retailer boundaries, so a retailer sees their own plans and an internal agent sees a scoped book of work. Access decisions are evaluated per request rather than per screen.",
        artefacts: ["RBAC matrix", "ABAC attribute model", "Access decision tests"],
      },
      {
        name: "NetSuite middleware and real-time sync",
        detail:
          "Designed and integrated middleware carrying lifecycle events into NetSuite and financial state back out, with idempotency keys, retry with backoff, and a dead-letter queue that surfaces as an operator-facing exception list instead of a silent failure.",
        artefacts: ["Integration contract", "Idempotency and retry spec", "Exception queue design"],
      },
      {
        name: "SKU replacement automation and invoicing exceptions",
        detail:
          "Codified replacement eligibility and substitution rules so a replacement produces the right SKU and the right invoice line without an operator deciding. Exceptions route to a review queue with the evidence attached.",
        artefacts: ["Replacement rule set", "Invoice line mapping", "Exception review workflow"],
      },
    ],
    architecture: arch(
      [
        ["ops", "Internal operations", 0, 0.18, "client"],
        ["retail", "Retailer portal", 0, 0.5, "client"],
        ["admin", "Admin console", 0, 0.82, "client"],
        ["gw", "API gateway", 1, 0.5, "edge", "RBAC / ABAC evaluation"],
        ["life", "Service plan lifecycle", 2, 0.18, "service", "Activation to cancellation"],
        ["sku", "SKU replacement engine", 2, 0.48, "service", "Eligibility and substitution rules"],
        ["bill", "Invoicing & exceptions", 2, 0.78, "service"],
        ["mw", "Integration middleware", 3, 0.32, "service", "Idempotent, retrying, both directions"],
        ["plans", "Plan & claim store", 3, 0.68, "data"],
        ["ns", "NetSuite", 4, 0.3, "external", "Financial system of record"],
        ["dlq", "Exception queue", 4, 0.7, "ops", "Operator-visible dead letters"],
      ],
      [
        "ops>gw",
        "retail>gw",
        "admin>gw",
        "gw>life:REST",
        "gw>sku:REST",
        "gw>bill:REST",
        "life>plans",
        "sku>plans",
        "bill>plans",
        "life~mw:lifecycle events",
        "sku~mw:replacement events",
        "mw>ns:real-time sync",
        "ns~mw:financial state",
        "mw~dlq:failed after retry",
        "bill~dlq:invoice exceptions",
      ],
    ),
    stack: [
      { group: "Platform", items: ["API-first services", "Event-driven lifecycle", "Rules engine for replacement"] },
      { group: "Integration", items: ["NetSuite middleware", "Idempotency keys", "Retry with backoff", "Dead-letter queue"] },
      { group: "Security", items: ["RBAC", "ABAC for retailer boundaries", "Per-request authorisation"] },
      { group: "Operations", items: ["Exception review workflow", "Reconciliation reporting"] },
    ],
    integrations: ["NetSuite", "Retailer systems", "Invoicing and finance reporting"],
    outcomes: [
      "Service-plan activations, cancellations and retailer workflows managed in one platform instead of three disconnected processes.",
      "NetSuite kept in real-time sync through middleware rather than batch handoff.",
      "SKU replacement and invoicing exceptions automated, with failures surfaced to operators instead of discovered at month end.",
    ],
    risks: [
      {
        risk: "Duplicate events create duplicate financial records in NetSuite.",
        mitigation: "Idempotency keys on every lifecycle event, so a retry is a no-op rather than a second invoice.",
      },
      {
        risk: "Integration failures stay invisible until reconciliation.",
        mitigation: "Dead-letter queue rendered as an operator-facing exception list with the originating payload attached.",
      },
      {
        risk: "Retailer-specific deviations force bespoke code per retailer.",
        mitigation: "Attribute-based access and configurable rule sets, so retailer variation is data rather than a branch.",
      },
    ],
    tags: ["NetSuite", "Middleware", "RBAC/ABAC", "Automation", "Enterprise operations"],
  },

  {
    ref: "ENG-006",
    slug: "avs-industries-sap-erp",
    title: "ERP implementation with SAP integration — AVS Industries",
    tagline: "A manufacturer in Ghana moved from spreadsheets to one governed system, onsite.",
    practice: "engineering",
    recordClass: "delivered",
    industry: "Manufacturing",
    context: "AVS Industries, Ghana — onsite delivery",
    period: "2024",
    role: "End-to-end ERP delivery ownership",
    featured: true,
    problem:
      "Procurement, production, inventory and finance each held their own version of the truth. Stock on paper did not match stock on the floor, production planning ran on last week's numbers, and finance could not close without a manual reconciliation exercise. The business needed one system, implemented onsite, against processes that had never been formally written down.",
    approach:
      "Started by documenting how the factory actually runs, not how the process diagram says it runs, then translated that into a scalable MERN-based ERP with SAP integration for the financial and master-data backbone. Rolled out module by module in dependency order — master data first, then procurement, production, inventory, finance — so each module went live against real data already proven by the one before it.",
    phases: [
      {
        name: "Onsite process discovery",
        detail:
          "Worked on the floor to capture procurement, production, inventory and finance as they are genuinely operated, including the informal controls people had built to compensate for the missing system.",
        artefacts: ["As-is process maps", "BRD", "Gap and exception register"],
      },
      {
        name: "Target architecture and SAP integration design",
        detail:
          "Defined a modular ERP with SAP as the integration point for financial posting and master data, settling the ownership question per entity — which system is authoritative for material master, vendor, cost centre and stock position.",
        artefacts: ["HLD / LLD", "System-of-record matrix", "SAP interface specification"],
      },
      {
        name: "Module build and data migration",
        detail:
          "Built procurement, production, inventory and finance modules on a MERN architecture, with data migration and cleansing treated as its own workstream because the legacy data quality determined the go-live date.",
        artefacts: ["Module specifications", "Migration and cleansing plan", "Reconciliation reports"],
      },
      {
        name: "Phased go-live, training and hypercare",
        detail:
          "Released in dependency order with onsite training per module and a hypercare period where floor issues were triaged same-day, because a manufacturing site cannot wait a sprint for a stock correction.",
        artefacts: ["Cutover plan", "Training material", "Hypercare runbook", "UAT sign-off"],
      },
    ],
    architecture: arch(
      [
        ["floor", "Shop floor terminals", 0, 0.18, "client"],
        ["proc", "Procurement users", 0, 0.45, "client"],
        ["fin", "Finance users", 0, 0.72, "client"],
        ["mgmt", "Management dashboards", 0, 0.93, "client"],
        ["api", "ERP application layer", 1, 0.5, "edge", "Role-scoped access"],
        ["pur", "Procurement module", 2, 0.12, "service"],
        ["prod", "Production module", 2, 0.37, "service", "Work orders, BOM, routing"],
        ["inv", "Inventory module", 2, 0.62, "service", "Stock positions, movements"],
        ["fins", "Finance module", 2, 0.88, "service"],
        ["master", "Master data service", 3, 0.3, "data", "Material, vendor, cost centre"],
        ["db", "ERP datastore", 3, 0.6, "data"],
        ["sap", "SAP", 4, 0.45, "external", "Financial posting and master data"],
      ],
      [
        "floor>api",
        "proc>api",
        "fin>api",
        "mgmt>api",
        "api>pur:REST",
        "api>prod:REST",
        "api>inv:REST",
        "api>fins:REST",
        "pur>master",
        "prod>master",
        "inv>db",
        "prod>db",
        "pur>db",
        "fins>db",
        "fins>sap:financial posting",
        "master>sap:master data sync",
        "inv~fins:valuation events",
      ],
    ),
    stack: [
      { group: "Application", items: ["MERN architecture", "Modular ERP services", "Role-scoped access"] },
      { group: "Enterprise", items: ["SAP integration", "Master data governance", "Financial posting interface"] },
      { group: "Data", items: ["Migration and cleansing", "Reconciliation reporting", "Stock valuation"] },
      { group: "Delivery", items: ["Onsite discovery", "Dependency-ordered cutover", "Training and hypercare"] },
    ],
    integrations: ["SAP"],
    outcomes: [
      "Procurement, production, inventory and finance brought onto one system with SAP integration, replacing disconnected records.",
      "Large-scale operational transformation and system standardisation delivered for an international client.",
      "Module-by-module cutover in dependency order, each going live against data proven by the previous module.",
    ],
    risks: [
      {
        risk: "Legacy data quality blocks go-live.",
        mitigation: "Migration and cleansing run as a separate workstream with its own gate, ahead of each module's cutover.",
      },
      {
        risk: "Undocumented informal process is lost, and the floor rejects the system.",
        mitigation: "Onsite discovery captured informal controls explicitly and either implemented or consciously retired each one.",
      },
      {
        risk: "Ambiguity over which system owns a record causes drift with SAP.",
        mitigation: "A system-of-record matrix settles ownership per entity before any interface is built.",
      },
    ],
    tags: ["ERP", "SAP", "Manufacturing", "MERN", "Onsite delivery", "Data migration"],
  },

  {
    ref: "ENG-007",
    slug: "grand-river-hospital-management-system",
    title: "Hospital Management System — Grand River Hospital",
    tagline: "EMR, billing, pharmacy and the patient lifecycle on one secure platform.",
    practice: "engineering",
    recordClass: "delivered",
    industry: "Healthcare",
    context: "Grand River Hospital",
    period: "2024",
    role: "Enterprise delivery lead and solution architect",
    featured: true,
    problem:
      "Clinical records, billing, pharmacy stock and patient movement were handled in separate systems that only met at a reception desk. Clinicians retyped information, billing chased missing charges after discharge, and nobody could answer basic questions about patient flow without assembling a report by hand.",
    approach:
      "Built the patient as the spine of the system. One patient identity carries the full lifecycle — registration, encounter, order, dispense, discharge, invoice — with EMR/EHR, billing and pharmacy as services over that shared record rather than separate databases. Access is role-scoped and every clinical read and write is audited, because in healthcare the audit trail is part of the product. Analytics and BI run on a reporting projection so clinical performance is never affected by a dashboard query.",
    phases: [
      {
        name: "Clinical and administrative requirement definition",
        detail:
          "Mapped clinician, pharmacy, billing and administration workflows separately, then designed the shared patient record that satisfies all four without forcing any of them into another's vocabulary.",
        artefacts: ["BRD / FRD", "Clinical workflow maps", "Patient lifecycle model"],
      },
      {
        name: "Security, privacy and access architecture",
        detail:
          "Role-scoped access down to record type, consent handling for sensitive categories, encryption in transit and at rest, and an append-only audit of clinical access — designed against healthcare privacy expectations including HIPAA-style controls.",
        artefacts: ["Access control matrix", "Audit event catalogue", "Encryption and retention policy"],
      },
      {
        name: "Platform build — EMR, billing, pharmacy",
        detail:
          "Secure REST services over a scalable backend: electronic medical and health records, charge capture that fires from clinical events rather than post-discharge data entry, and pharmacy with stock, dispensing and interaction checks.",
        artefacts: ["API specification", "Charge capture rules", "Pharmacy stock model"],
      },
      {
        name: "Analytics, BI and operational reporting",
        detail:
          "Built BI dashboards for occupancy, throughput, revenue leakage and pharmacy consumption on a separate reporting projection, with AI/ML analytics applied to operational patterns rather than to clinical decision-making.",
        artefacts: ["Reporting projection", "BI dashboard suite", "Analytics model scope"],
      },
    ],
    architecture: arch(
      [
        ["clin", "Clinician workstation", 0, 0.14, "client"],
        ["recep", "Registration & reception", 0, 0.38, "client"],
        ["pharm", "Pharmacy", 0, 0.62, "client"],
        ["billu", "Billing office", 0, 0.86, "client"],
        ["gw", "Secure API gateway", 1, 0.5, "edge", "AuthN, role scoping, audit tap"],
        ["emr", "EMR / EHR service", 2, 0.15, "service"],
        ["enc", "Encounter & lifecycle", 2, 0.4, "service", "Registration to discharge"],
        ["rx", "Pharmacy service", 2, 0.65, "service", "Stock, dispense, interactions"],
        ["bill", "Billing & charge capture", 2, 0.9, "service"],
        ["pid", "Patient identity", 3, 0.2, "data", "One record, one spine"],
        ["clindb", "Clinical datastore", 3, 0.45, "data", "Encrypted at rest"],
        ["audit", "Clinical audit log", 3, 0.7, "data", "Append-only"],
        ["proj", "Reporting projection", 3, 0.92, "data", "Read-only replica"],
        ["bi", "BI & analytics", 4, 0.8, "ops", "Occupancy, throughput, leakage"],
      ],
      [
        "clin>gw:HTTPS / mTLS",
        "recep>gw",
        "pharm>gw",
        "billu>gw",
        "gw>emr:REST",
        "gw>enc:REST",
        "gw>rx:REST",
        "gw>bill:REST",
        "emr>pid",
        "enc>pid",
        "emr>clindb",
        "rx>clindb",
        "enc~bill:charge events",
        "rx~bill:dispense charges",
        "gw~audit:every clinical access",
        "clindb~proj:replication",
        "proj>bi",
      ],
    ),
    stack: [
      { group: "Platform", items: ["Secure REST APIs", "Scalable service backend", "Event-driven charge capture"] },
      { group: "Clinical", items: ["EMR / EHR", "Encounter lifecycle", "Pharmacy and dispensing", "Interaction checks"] },
      { group: "Security", items: ["Role-scoped access", "HIPAA-aligned controls", "Encryption in transit and at rest", "Append-only clinical audit"] },
      { group: "Analytics", items: ["Reporting projection", "BI dashboards", "AI/ML operational analytics"] },
    ],
    integrations: ["Billing and finance reporting", "Pharmacy stock sources"],
    outcomes: [
      "EMR/EHR, billing, pharmacy and patient-lifecycle workflows delivered on one enterprise platform.",
      "Secure REST APIs and a scalable backend with AI/ML analytics and BI dashboards for operational visibility.",
      "Charge capture driven by clinical events, closing the gap between care delivered and care billed.",
    ],
    risks: [
      {
        risk: "Clinical access is over-broad because scoping is inconvenient.",
        mitigation: "Access scoped by role and record type with break-glass as an explicit, audited action rather than a default.",
      },
      {
        risk: "Reporting queries degrade clinical system performance.",
        mitigation: "BI reads a replicated reporting projection; no dashboard touches the clinical datastore.",
      },
      {
        risk: "Pharmacy and clinical records disagree on what was dispensed.",
        mitigation: "Dispensing writes against the same patient spine and emits the charge event, so there is one record rather than two.",
      },
    ],
    tags: ["Healthcare", "EMR/EHR", "HIPAA", "BI", "Secure APIs", "Enterprise platform"],
  },

  {
    ref: "ENG-008",
    slug: "antilog-salesforce-crm",
    title: "Salesforce CRM implementation — Antilog",
    tagline: "A sales process that existed in people's heads, made visible and measurable.",
    practice: "engineering",
    recordClass: "delivered",
    industry: "Travel & consumer services",
    context: "Antilog Vacations Pvt. Ltd.",
    period: "2019–2024",
    role: "Programme owner, SDLC execution",
    problem:
      "Sales ran on individual judgement and personal follow-up lists. Pipeline was a conversation rather than a number, conversion drivers were unknown, and when a salesperson left, their pipeline left with them.",
    approach:
      "Implemented Salesforce as the operating system for sales rather than a contact database. Defined the stage model from how deals genuinely progress, enforced qualification criteria at the gates, and instrumented the funnel so management decisions came from the same data the team worked in. Adoption was treated as the hard part and planned for explicitly.",
    phases: [
      {
        name: "Sales process definition",
        detail:
          "Captured the real selling motion across locations, then defined stages, qualification criteria and exit conditions that a manager could audit rather than interpret.",
        artefacts: ["Stage model", "Qualification criteria", "Process map per location"],
      },
      {
        name: "CRM configuration and data model",
        detail:
          "Configured objects, record types, validation and automation to match the agreed process, keeping customisation minimal so the platform stays upgradeable.",
        artefacts: ["Object and field design", "Validation rules", "Automation specification"],
      },
      {
        name: "Migration and integration",
        detail:
          "Consolidated scattered contact and deal data with de-duplication and ownership rules, then connected marketing and operational handoffs so a won deal became a delivered trip without re-entry.",
        artefacts: ["Migration plan", "De-duplication rules", "Handoff integrations"],
      },
      {
        name: "Adoption, dashboards and governance",
        detail:
          "Built management dashboards on the same records the team uses, trained by role, and established a weekly data-hygiene review so the pipeline number stayed trustworthy.",
        artefacts: ["Dashboard suite", "Role-based training", "Hygiene governance cadence"],
      },
    ],
    architecture: arch(
      [
        ["sales", "Sales team", 0, 0.2, "client"],
        ["mgr", "Management", 0, 0.55, "client"],
        ["ops", "Operations", 0, 0.85, "client"],
        ["sf", "Salesforce", 1, 0.5, "service", "Configured process and automation"],
        ["lead", "Lead & enquiry capture", 2, 0.18, "service"],
        ["opp", "Opportunity pipeline", 2, 0.5, "service", "Gated stage model"],
        ["acct", "Account & contact", 2, 0.82, "data"],
        ["mkt", "Marketing sources", 3, 0.2, "external"],
        ["opssys", "Operational fulfilment", 3, 0.6, "external", "Won deal to delivery"],
        ["dash", "Pipeline dashboards", 3, 0.88, "ops"],
      ],
      [
        "sales>sf",
        "mgr>sf",
        "ops>sf",
        "sf>lead",
        "sf>opp",
        "sf>acct",
        "mkt~lead:enquiries",
        "opp~opssys:won deal handoff",
        "opp>dash",
        "lead>acct",
      ],
    ),
    stack: [
      { group: "Platform", items: ["Salesforce", "Declarative automation", "Validation and gating"] },
      { group: "Data", items: ["Consolidation and de-duplication", "Ownership rules", "Pipeline reporting"] },
      { group: "Delivery", items: ["Jira-governed SDLC", "Role-based training", "Hygiene cadence"] },
    ],
    integrations: ["Marketing lead sources", "Operational fulfilment process"],
    outcomes: [
      "Salesforce CRM implementation that improved sales process efficiency across the business.",
      "Pipeline became a measured number owned by the business rather than a per-person list.",
      "Delivery governed through Jira boards, epics and sprint tracking as the standard.",
    ],
    risks: [
      {
        risk: "The team keeps its own lists and the CRM becomes a reporting chore.",
        mitigation: "Management dashboards read only CRM data, so the system is the only route to visibility; adoption is reviewed weekly.",
      },
      {
        risk: "Heavy customisation blocks future platform upgrades.",
        mitigation: "Configuration preferred over code; customisation limited to what the process genuinely requires.",
      },
      {
        risk: "Migrated data arrives dirty and destroys trust on day one.",
        mitigation: "De-duplication and ownership rules applied before load, with a reconciliation pass before cutover.",
      },
    ],
    tags: ["Salesforce", "CRM", "Sales operations", "Adoption", "Process design"],
  },

  {
    ref: "ENG-009",
    slug: "antilog-multi-city-coco-expansion",
    title: "Multi-city COCO expansion programme",
    tagline: "Five metro locations opened on one repeatable operating model.",
    practice: "engineering",
    recordClass: "delivered",
    industry: "Travel & consumer services",
    context: "Antilog Vacations Pvt. Ltd.",
    period: "2019–2024",
    role: "Senior Manager — delivery, expansion and growth",
    problem:
      "Each new company-owned location was being opened as a one-off project. Systems, SLAs, staffing and reporting were rebuilt locally every time, so the third opening was no faster than the first and head office could not compare performance between cities.",
    approach:
      "Turned a location launch into a product. Defined one operating model — systems, roles, SLAs, governance and reporting — that a new city instantiates rather than invents, and ran the openings as a programme with a shared backlog in Jira so dependencies between property, hiring, systems and marketing were visible in one place.",
    phases: [
      {
        name: "Operating model definition",
        detail:
          "Standardised the location blueprint: which systems are provisioned, which roles exist, what the SLAs are, and what each location reports weekly.",
        artefacts: ["Location blueprint", "Role and SLA definitions", "Reporting standard"],
      },
      {
        name: "Programme structure and governance",
        detail:
          "Ran the five openings as one programme with a shared Jira backlog, cross-location dependency tracking and a weekly governance forum holding property, hiring, systems and marketing to the same plan.",
        artefacts: ["Programme plan", "Dependency register", "Governance cadence"],
      },
      {
        name: "Systems and partnership enablement",
        detail:
          "Provisioned the digital stack per location against the blueprint, and built enterprise partnerships with the contracts, SLAs and governance frameworks needed for recurring revenue.",
        artefacts: ["Provisioning checklist", "Partnership contracts", "SLA framework"],
      },
      {
        name: "Launch, stabilise, compare",
        detail:
          "Each opening ran to the same cutover checklist and stabilisation period, after which performance was compared against the other locations on common metrics — which is only possible because the reporting standard came first.",
        artefacts: ["Cutover checklist", "Stabilisation review", "Cross-location scorecard"],
      },
    ],
    architecture: arch(
      [
        ["hq", "Head office", 0, 0.5, "client", "One governance view"],
        ["loc", "5 metro locations", 0, 0.15, "client", "COCO model"],
        ["blue", "Operating blueprint", 1, 0.3, "service", "Systems, roles, SLAs, reporting"],
        ["prog", "Programme governance", 1, 0.7, "ops", "Shared Jira backlog, dependencies"],
        ["crm", "Salesforce CRM", 2, 0.2, "service"],
        ["opssys", "Operations systems", 2, 0.5, "service"],
        ["part", "Partnership & contracts", 2, 0.8, "service", "SLAs, compliance"],
        ["rep", "Standard reporting", 3, 0.35, "data"],
        ["score", "Cross-location scorecard", 3, 0.7, "ops"],
      ],
      [
        "loc>blue:instantiate",
        "hq>prog",
        "blue>crm",
        "blue>opssys",
        "blue>part",
        "prog>blue",
        "crm>rep",
        "opssys>rep",
        "rep>score",
        "score>hq",
      ],
    ),
    stack: [
      { group: "Programme", items: ["Jira programme backlog", "Dependency register", "Weekly governance forum"] },
      { group: "Operating model", items: ["Location blueprint", "Role and SLA definitions", "Provisioning checklist"] },
      { group: "Commercial", items: ["Enterprise partnerships", "Contract and SLA frameworks", "Recurring revenue design"] },
    ],
    outcomes: [
      "Five metro locations opened on a COCO model against one repeatable blueprint.",
      "Jira dashboards and reporting established as the delivery governance standard across engineering and operations.",
      "Partnership contracts and SLA frameworks built to support recurring revenue and delivery consistency.",
    ],
    risks: [
      {
        risk: "Local teams diverge from the blueprint and comparability is lost.",
        mitigation: "Reporting standard is part of provisioning, not an afterthought; deviations are raised in the governance forum rather than absorbed.",
      },
      {
        risk: "Openings compete for the same scarce central resources.",
        mitigation: "One shared backlog with explicit cross-location dependency tracking and sequenced resourcing.",
      },
    ],
    tags: ["Programme management", "Multi-site rollout", "Operating model", "Governance", "Partnerships"],
  },

  {
    ref: "ENG-010",
    slug: "jira-delivery-governance-system",
    title: "Jira delivery governance system",
    tagline: "Delivery health as an instrument reading, published weekly to clients and leadership.",
    practice: "engineering",
    recordClass: "delivered",
    industry: "Delivery operations",
    context: "TryCyfer Technologies — across parallel squads",
    period: "2024–present",
    role: "Owner of Jira as the delivery backbone",
    featured: true,
    problem:
      "Across parallel squads and multiple client programmes, delivery status was assembled by asking people. Status decks took a day to build, were out of date on arrival, and two squads reporting 'on track' could mean two entirely different things.",
    approach:
      "Made the tool the instrument. Standardised boards, workflows, issue types and definition-of-done across squads so a status means the same thing everywhere, then built dashboards that derive delivery health from the work items themselves. Reporting became a read of live data rather than an authoring exercise, which also removed the incentive to present a status rather than report one.",
    phases: [
      {
        name: "Workflow and taxonomy standardisation",
        detail:
          "Defined one issue taxonomy — epic, story, task, defect, spike — with shared workflows, states and definition-of-ready and definition-of-done, so cross-squad comparison is valid.",
        artefacts: ["Issue taxonomy", "Standard workflows", "DoR / DoD"],
      },
      {
        name: "Board, sprint and squad configuration",
        detail:
          "Configured boards and sprint setups per squad against the shared standard, including parallel-squad structures on a single programme, with estimation conventions agreed so velocity is meaningful.",
        artefacts: ["Board configurations", "Sprint cadence", "Estimation convention"],
      },
      {
        name: "Dashboard and reporting layer",
        detail:
          "Built custom dashboards covering story and task closure, sprint velocity, scope change, defect flow and blocked age — the metrics that predict a missed date early rather than confirm it late.",
        artefacts: ["Dashboard suite", "Metric definitions", "Leading-indicator set"],
      },
      {
        name: "Governance cadence",
        detail:
          "Published Jira-based delivery health reports to leadership and clients on a fixed cadence, with the same view available live, so the report is a snapshot of a system both sides can inspect.",
        artefacts: ["Weekly delivery health report", "Client-facing dashboard", "Escalation path"],
      },
    ],
    architecture: arch(
      [
        ["sq1", "Squad A", 0, 0.12, "client"],
        ["sq2", "Squad B", 0, 0.32, "client"],
        ["sq3", "Squad C", 0, 0.52, "client"],
        ["lead", "Leadership", 0, 0.76, "client"],
        ["client", "Clients", 0, 0.94, "client"],
        ["jira", "Jira", 1, 0.4, "service", "Standard taxonomy and workflows"],
        ["boards", "Boards & sprints", 2, 0.2, "service"],
        ["flow", "Workflow engine", 2, 0.5, "service", "DoR / DoD gates"],
        ["items", "Work items", 3, 0.35, "data", "Single source of delivery truth"],
        ["dash", "Delivery dashboards", 3, 0.7, "ops", "Velocity, closure, scope, blocked age"],
        ["rep", "Health reports", 4, 0.8, "ops", "Weekly, leadership and client"],
      ],
      [
        "sq1>jira",
        "sq2>jira",
        "sq3>jira",
        "jira>boards",
        "jira>flow",
        "boards>items",
        "flow>items",
        "items>dash",
        "dash>rep",
        "rep>lead",
        "rep>client",
        "dash>lead:live view",
      ],
    ),
    stack: [
      { group: "Tooling", items: ["Jira boards, workflows, custom dashboards", "Epics, stories, sprint configuration", "ClickUp and Slack"] },
      { group: "Method", items: ["Scrum and Kanban", "Definition of ready / done", "Estimation conventions"] },
      { group: "Reporting", items: ["Velocity and closure tracking", "Scope-change and defect flow", "Blocked-age leading indicators"] },
    ],
    outcomes: [
      "Jira owned end to end as the delivery backbone across parallel squads on multiple client programmes.",
      "Delivery health reports published to leadership and clients from live data rather than assembled decks.",
      "Cross-squad status made comparable through one shared taxonomy and definition of done.",
    ],
    risks: [
      {
        risk: "Teams work around the standard and the data stops reflecting reality.",
        mitigation: "The standard is deliberately minimal and the dashboards are the only route to reporting, so accurate data is the path of least resistance.",
      },
      {
        risk: "Metrics are used to compare individuals and gaming starts.",
        mitigation: "Reporting is at squad and programme level on flow metrics, not per-person output.",
      },
    ],
    tags: ["Jira", "Delivery governance", "Agile at scale", "Reporting", "Metrics"],
  },

  {
    ref: "ENG-011",
    slug: "eclerx-comcast-operations-analytics",
    title: "Enterprise IT delivery and operations analytics — eClerx (Comcast)",
    tagline: "Process optimisation for operations measured in hundreds of thousands of transactions.",
    practice: "engineering",
    recordClass: "delivered",
    industry: "Telecom & EdTech operations",
    context: "Creed Infotech, client eClerx (Comcast)",
    period: "2017–2019",
    role: "Project & Operations Analyst",
    problem:
      "Large-scale operational processes across EdTech and analytics environments were consuming effort disproportionate to their output, with no reliable measurement of where the time actually went or which exceptions drove rework.",
    approach:
      "Instrumented before optimising. Established the baseline from transaction data rather than from estimates, isolated the exception categories that generated most of the handling time, and worked the process changes through structured project delivery with client engagement at each step.",
    phases: [
      {
        name: "Baseline measurement",
        detail:
          "Built the data picture of how work actually flows — volumes, handling times, exception rates and rework loops — so improvement claims could be evidenced rather than asserted.",
        artefacts: ["Baseline analysis", "Exception taxonomy", "Volume and handling model"],
      },
      {
        name: "Analysis and opportunity sizing",
        detail:
          "Ranked opportunities by effort released rather than by how visible they were, concentrating on the small number of exception types driving the majority of handling time.",
        artefacts: ["Opportunity register", "Sizing model", "Prioritised recommendations"],
      },
      {
        name: "Delivery and client engagement",
        detail:
          "Ran the changes as tracked project delivery with the client, managing expectations and dependencies across a distributed operational team.",
        artefacts: ["Delivery plan", "Client status reporting", "Change log"],
      },
    ],
    architecture: arch(
      [
        ["ops", "Operations teams", 0, 0.25, "client"],
        ["client", "Client stakeholders", 0, 0.7, "client"],
        ["txn", "Transaction systems", 1, 0.3, "service"],
        ["etl", "Data extraction & ETL", 2, 0.3, "service"],
        ["model", "Analysis model", 2, 0.68, "service", "Volumes, handling, exceptions"],
        ["store", "Analytics store", 3, 0.4, "data"],
        ["rep", "Operational reporting", 3, 0.75, "ops"],
      ],
      ["ops>txn", "txn>etl", "etl>store", "store>model", "model>rep", "rep>client", "rep>ops"],
    ),
    stack: [
      { group: "Analytics", items: ["Data analysis", "ETL extraction", "Operational reporting"] },
      { group: "Delivery", items: ["Enterprise IT project delivery", "Client engagement", "Change tracking"] },
    ],
    outcomes: [
      "Enterprise IT project delivery and client engagement supported across EdTech and analytics environments.",
      "Data analysis and process optimisation delivered for large-scale operations.",
    ],
    risks: [
      {
        risk: "Improvement claims rest on estimates rather than evidence.",
        mitigation: "Baseline established from transaction data before any change, so the delta is measured against a recorded starting point.",
      },
    ],
    tags: ["Operations analytics", "Process optimisation", "ETL", "Enterprise delivery"],
  },
];
