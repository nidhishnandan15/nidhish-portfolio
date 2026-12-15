import { arch } from "../arch";
import type { ProjectRecord } from "../types";

/** Solution architectures — financial services, regulation and digital identity. */
export const engFintech: ProjectRecord[] = [
  {
    ref: "ENG-028",
    slug: "embedded-finance-platform",
    title: "Embedded finance platform",
    tagline: "Letting a marketplace offer accounts and payouts without becoming a bank.",
    practice: "engineering",
    recordClass: "completed",
    industry: "Financial services",
    period: "2026",
    role: "Solutions architect — authored design",
    featured: true,
    problem:
      "Platforms want to hold balances, issue cards and pay out to their sellers, but the regulatory obligations — safeguarding, KYC, sanctions screening, transaction monitoring — belong to a licensed entity. Most implementations blur the boundary, which is exactly what a regulator will find first.",
    approach:
      "Draw the regulatory perimeter in the architecture and make it visible. A ledger service owns balances with strict double-entry and safeguarding segregation; compliance controls sit on the money path as blocking services rather than asynchronous checks; and the platform-facing API exposes only what a non-licensed partner may initiate. Every money movement carries the compliance decisions that permitted it.",
    phases: [
      {
        name: "Ledger and safeguarding model",
        detail:
          "Double-entry ledger with account hierarchies separating platform funds from safeguarded customer funds, reconciled daily against the banking partner at the penny.",
        artefacts: ["Ledger schema", "Safeguarding account structure", "Daily reconciliation"],
      },
      {
        name: "Onboarding, KYC and KYB",
        detail:
          "Identity verification for individuals and businesses with risk-tiered requirements, ongoing re-verification triggers, and an auditable decision record per subject.",
        artefacts: ["Onboarding flows", "Risk tiering", "Decision audit record"],
      },
      {
        name: "Money movement and compliance gating",
        detail:
          "Payment initiation with sanctions screening and transaction monitoring on the synchronous path, idempotent instruction handling, and clear terminal states so a platform never has to guess whether a payout happened.",
        artefacts: ["Payment state machine", "Screening integration", "Idempotency contract"],
      },
      {
        name: "Partner API and operational control",
        detail:
          "A partner-facing API scoped to permitted actions, plus operations tooling for holds, releases, reversals and regulatory reporting.",
        artefacts: ["Partner API spec", "Operations console", "Regulatory reports"],
      },
    ],
    architecture: arch(
      [
        ["plat", "Partner platforms", 0, 0.18, "client", "Non-licensed"],
        ["user", "End customers", 0, 0.5, "client"],
        ["ops", "Compliance operations", 0, 0.84, "client"],
        ["gw", "Partner API gateway", 1, 0.35, "edge", "Scoped permissions"],
        ["kyc", "Onboarding & KYC/KYB", 2, 0.14, "service"],
        ["pay", "Payment orchestration", 2, 0.4, "service", "Idempotent, state machine"],
        ["scr", "Screening & monitoring", 2, 0.66, "service", "Blocking on money path"],
        ["case", "Case management", 2, 0.92, "service"],
        ["led", "Ledger service", 3, 0.3, "service", "Double entry, safeguarded"],
        ["accts", "Account & balance store", 3, 0.62, "data"],
        ["audit", "Compliance audit log", 3, 0.88, "data", "Immutable"],
        ["bank", "Banking partner", 4, 0.3, "external"],
        ["rails", "Payment rails", 4, 0.6, "external"],
        ["reg", "Regulatory reporting", 4, 0.88, "external"],
      ],
      [
        "plat>gw",
        "user>gw",
        "ops>case",
        "gw>kyc",
        "gw>pay",
        "pay>scr:must pass",
        "scr~case:alerts",
        "pay>led:postings",
        "led>accts",
        "kyc~audit",
        "scr~audit",
        "led~audit",
        "pay>rails",
        "led>bank:reconciliation",
        "case>reg",
      ],
    ),
    stack: [
      { group: "Ledger", items: ["Double-entry postings", "Safeguarding segregation", "Daily penny reconciliation", "Immutable journal"] },
      { group: "Compliance", items: ["KYC / KYB", "Sanctions screening on the money path", "Transaction monitoring", "Case management"] },
      { group: "Payments", items: ["Idempotent instruction handling", "Explicit terminal states", "Reversal and hold operations"] },
    ],
    integrations: ["Banking partner", "Payment rails", "Identity verification providers", "Sanctions and PEP data", "Regulatory reporting"],
    outcomes: [
      "The regulatory perimeter is visible in the architecture rather than described in a policy document.",
      "Every money movement carries the compliance decisions that permitted it.",
      "Partners never have to guess a payout's outcome — states are explicit and terminal.",
    ],
    risks: [
      { risk: "Safeguarded funds mix with platform funds.", mitigation: "Account hierarchy enforces segregation in the ledger, with daily reconciliation against the banking partner as a hard control." },
      { risk: "Screening is bypassed under load.", mitigation: "Screening is a blocking dependency on the payment path; unavailability stops payments rather than skipping checks." },
      { risk: "Duplicate payment instructions from a retrying partner.", mitigation: "Idempotency keys are mandatory on the partner API, with the original result returned on replay." },
    ],
    tags: ["Embedded finance", "Ledger", "Compliance", "Payments", "Regulated architecture"],
  },

  {
    ref: "ENG-029",
    slug: "iso20022-real-time-payments",
    title: "Real-time payments and ISO 20022 migration",
    tagline: "Moving a bank's payment estate onto richer messages without dropping a payment.",
    practice: "engineering",
    recordClass: "completed",
    industry: "Banking",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Payment schemes have moved to ISO 20022, which carries far more structured data than the legacy formats banks built around. Internal systems truncate what they cannot model, and once data is lost in translation it cannot be recovered downstream — while the migration has to happen on a payment estate that cannot stop.",
    approach:
      "Carry the full message, always. A canonical internal message model is a superset of both the legacy and ISO formats, so translation never truncates; legacy systems receive a downgraded view while the original is retained and travels with the payment. Migration runs component by component behind the canonical model, with dual-format running and reconciliation proving equivalence before anything is switched off.",
    phases: [
      {
        name: "Canonical message model",
        detail:
          "Define an internal superset model preserving every element of the richer format, with explicit, reversible downgrade rules for legacy consumers.",
        artefacts: ["Canonical model", "Downgrade rules", "Element preservation register"],
      },
      {
        name: "Translation and retention layer",
        detail:
          "Edge translation into the canonical model with the original message retained immutably, so truncation at a downstream system never loses the source.",
        artefacts: ["Translation services", "Original message vault", "Lineage references"],
      },
      {
        name: "Component-by-component migration",
        detail:
          "Migrate downstream systems one at a time behind the canonical model, running dual formats with automated equivalence reconciliation before decommissioning the legacy path.",
        artefacts: ["Migration sequence", "Dual-run harness", "Equivalence reconciliation"],
      },
      {
        name: "Real-time processing and exception handling",
        detail:
          "Sub-second processing path with scheme timeout awareness, investigation and recall handling, and exception queues that preserve the full original message for operators.",
        artefacts: ["Real-time path", "Recall/investigation flows", "Operator exception console"],
      },
    ],
    architecture: arch(
      [
        ["chan", "Channels", 0, 0.18, "client", "Mobile, web, corporate"],
        ["ops", "Payment operations", 0, 0.55, "client"],
        ["comp", "Compliance", 0, 0.86, "client"],
        ["sch", "Scheme gateway", 1, 0.8, "edge", "ISO 20022"],
        ["gw", "Channel gateway", 1, 0.25, "edge"],
        ["trans", "Translation layer", 2, 0.52, "service", "Canonical superset"],
        ["proc", "Payment processing", 2, 0.18, "service", "Sub-second path"],
        ["scr", "Screening", 2, 0.78, "service"],
        ["exc", "Exceptions & recalls", 2, 0.95, "service"],
        ["vault", "Original message vault", 3, 0.35, "data", "Immutable, full fidelity"],
        ["core", "Core banking", 3, 0.68, "external", "Receives downgraded view"],
        ["recon", "Equivalence reconciliation", 4, 0.5, "ops", "Dual-run proof"],
      ],
      [
        "chan>gw",
        "gw>proc",
        "sch>trans:ISO 20022",
        "trans>vault:original retained",
        "trans>proc:canonical",
        "proc>scr:must pass",
        "proc>core:downgraded view",
        "proc>sch:outbound",
        "proc~exc:failures",
        "vault>exc:full fidelity",
        "proc>recon",
        "core>recon:dual run",
        "ops>exc",
        "comp>scr",
      ],
    ),
    stack: [
      { group: "Messaging", items: ["ISO 20022", "Canonical superset model", "Reversible downgrade", "Immutable original vault"] },
      { group: "Processing", items: ["Sub-second path", "Scheme timeout handling", "Recall and investigation flows"] },
      { group: "Migration", items: ["Component sequencing", "Dual-run harness", "Automated equivalence reconciliation"] },
    ],
    integrations: ["Payment schemes", "Core banking", "Sanctions screening", "Channel applications"],
    outcomes: [
      "Rich message data survives the journey even when a downstream system cannot model it.",
      "Each component migrates behind a stable canonical model rather than in a coordinated big bang.",
      "Equivalence is proven by reconciliation before any legacy path is retired.",
    ],
    risks: [
      { risk: "A downstream system silently truncates data.", mitigation: "Downgrade is explicit and the original is retained; lineage references let operators recover the full message." },
      { risk: "Dual running doubles operational load.", mitigation: "Reconciliation is automated with variance thresholds, so operators review differences rather than every payment." },
      { risk: "Scheme timeout breached during peak.", mitigation: "The real-time path is isolated from batch workloads with capacity headroom and timeout-aware degradation." },
    ],
    tags: ["ISO 20022", "Payments", "Migration", "Banking", "Real-time"],
  },

  {
    ref: "ENG-030",
    slug: "open-banking-account-aggregation",
    title: "Open banking aggregation and consent platform",
    tagline: "Consent that a customer can actually understand and withdraw.",
    practice: "engineering",
    recordClass: "completed",
    industry: "Financial services",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Account aggregation depends on consent that is legally valid, technically enforced and genuinely revocable. In practice consent is captured once in a flow nobody reads, scope creeps over time, and withdrawal is a support ticket — which is both a regulatory failure and the reason customers disconnect.",
    approach:
      "Treat consent as an enforced object, not a checkbox. Every data access evaluates a live consent with explicit scope, purpose and expiry; nothing can read data without naming the consent that permits it. Withdrawal takes effect immediately and propagates to derived data. Provider connections are abstracted so a bank changing its interface is an adapter change, not a platform outage.",
    phases: [
      {
        name: "Consent model and lifecycle",
        detail:
          "Consent as a first-class record with scope, purpose, expiry, renewal and withdrawal, versioned so a customer can see exactly what they agreed to and when.",
        artefacts: ["Consent schema", "Lifecycle states", "Customer-facing consent history"],
      },
      {
        name: "Provider connectivity abstraction",
        detail:
          "Per-provider adapters behind one internal account and transaction model, with health monitoring and automatic degradation when a provider interface changes.",
        artefacts: ["Provider adapters", "Canonical account model", "Connection health monitoring"],
      },
      {
        name: "Enforced data access",
        detail:
          "Every read names a consent; the access layer evaluates scope and purpose at request time and refuses rather than filters, so an over-broad query fails loudly.",
        artefacts: ["Access enforcement layer", "Purpose binding", "Refusal semantics"],
      },
      {
        name: "Withdrawal propagation and derived data",
        detail:
          "Immediate withdrawal with propagation to caches, derived aggregates and downstream consumers, with evidence of deletion or anonymisation.",
        artefacts: ["Withdrawal propagation", "Derived data registry", "Deletion evidence"],
      },
    ],
    architecture: arch(
      [
        ["cust", "Customer", 0, 0.2, "client"],
        ["tpp", "Consuming products", 0, 0.55, "client"],
        ["ops", "Operations", 0, 0.86, "client"],
        ["gw", "API gateway", 1, 0.45, "edge", "Consent required on every call"],
        ["cons", "Consent service", 2, 0.16, "service", "Scope, purpose, expiry"],
        ["enf", "Access enforcement", 2, 0.42, "service", "Refuses, does not filter"],
        ["agg", "Aggregation service", 2, 0.68, "service"],
        ["with", "Withdrawal propagation", 2, 0.94, "service"],
        ["adapt", "Provider adapters", 3, 0.6, "edge"],
        ["cdb", "Consent store", 3, 0.2, "data", "Versioned"],
        ["adb", "Account & transaction store", 3, 0.4, "data"],
        ["dreg", "Derived data registry", 3, 0.88, "data"],
        ["banks", "Bank providers", 4, 0.6, "external"],
      ],
      [
        "cust>gw",
        "tpp>gw",
        "ops>gw",
        "gw>cons",
        "gw>enf",
        "cons>cdb",
        "enf>cdb:evaluate live consent",
        "enf>agg:permitted scope only",
        "agg>adapt",
        "adapt>banks",
        "agg>adb",
        "cust>with:withdraw",
        "with>cdb",
        "with>adb:delete",
        "with>dreg:propagate",
      ],
    ),
    stack: [
      { group: "Consent", items: ["First-class consent records", "Scope and purpose binding", "Versioned history", "Immediate withdrawal"] },
      { group: "Connectivity", items: ["Per-provider adapters", "Canonical account model", "Connection health monitoring"] },
      { group: "Enforcement", items: ["Request-time evaluation", "Refusal over filtering", "Derived data propagation"] },
    ],
    integrations: ["Bank open-banking interfaces", "Identity providers", "Downstream product consumers"],
    outcomes: [
      "No data is read without naming the consent that permits it.",
      "Withdrawal propagates to derived data with evidence, not just to the primary store.",
      "A provider changing its interface is an adapter change rather than a platform incident.",
    ],
    risks: [
      { risk: "Scope creep through gradual product changes.", mitigation: "Purpose is bound at access time; a new purpose requires a new consent rather than reuse of an existing one." },
      { risk: "Derived aggregates survive withdrawal.", mitigation: "A derived data registry records every downstream copy, and withdrawal propagation is evidenced." },
      { risk: "Provider interface change breaks aggregation silently.", mitigation: "Connection health monitoring with contract assertions; a failing adapter surfaces rather than returning partial data." },
    ],
    tags: ["Open banking", "Consent", "Privacy", "Aggregation", "Regulated architecture"],
  },

  {
    ref: "ENG-031",
    slug: "parametric-insurance-platform",
    title: "Parametric insurance platform",
    tagline: "Paying a claim because a sensor said so, not because an adjuster visited.",
    practice: "engineering",
    recordClass: "completed",
    industry: "Insurance",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Parametric cover pays on a measured trigger rather than an assessed loss, which removes claims handling but moves all the risk into the data. If the index source is disputed, delayed or revised, the insurer has either paid wrongly or refused wrongly — and both are reputational events.",
    approach:
      "Treat the index as a contract term with the same rigour as the payout. Each product names its data source, resolution, revision policy and dispute procedure at binding time, and the platform snapshots the index value at evaluation with provenance. Settlement is automatic but reversible under a defined revision window, which is stated in the policy rather than discovered during a dispute.",
    phases: [
      {
        name: "Product and trigger definition",
        detail:
          "Define products as parameter, threshold, measurement source, resolution and payout curve, with the revision policy named at binding so later source corrections are already governed.",
        artefacts: ["Product definition schema", "Trigger library", "Revision policy per source"],
      },
      {
        name: "Index ingestion and provenance",
        detail:
          "Ingest index data with source attribution, capture an immutable snapshot at evaluation time, and handle source revisions as explicit events rather than overwrites.",
        artefacts: ["Index ingestion", "Evaluation snapshots", "Revision event handling"],
      },
      {
        name: "Automatic evaluation and settlement",
        detail:
          "Evaluate policies against triggers on schedule or event, compute payouts from the curve, and settle without a claim being filed.",
        artefacts: ["Evaluation engine", "Payout computation", "Settlement orchestration"],
      },
      {
        name: "Dispute, reversal and reinsurance",
        detail:
          "A bounded revision window with defined reversal mechanics, dispute workflow referencing the snapshot, and reinsurance cession tracking per product.",
        artefacts: ["Revision window policy", "Dispute workflow", "Cession tracking"],
      },
    ],
    architecture: arch(
      [
        ["ph", "Policyholders", 0, 0.2, "client"],
        ["broker", "Brokers", 0, 0.52, "client"],
        ["uw", "Underwriting", 0, 0.84, "client"],
        ["gw", "Platform gateway", 1, 0.45, "edge"],
        ["prod", "Product & trigger service", 2, 0.16, "service"],
        ["idx", "Index ingestion", 2, 0.42, "service", "Provenance captured"],
        ["eval", "Evaluation engine", 2, 0.68, "service"],
        ["settle", "Settlement", 2, 0.94, "service"],
        ["pol", "Policy store", 3, 0.25, "data"],
        ["snap", "Index snapshots", 3, 0.58, "data", "Immutable at evaluation"],
        ["ces", "Reinsurance cession", 3, 0.88, "data"],
        ["src", "Index sources", 4, 0.4, "external", "Weather, seismic, satellite, IoT"],
        ["pay", "Payment rails", 4, 0.8, "external"],
      ],
      [
        "ph>gw",
        "broker>gw",
        "uw>gw",
        "src~idx:index data",
        "gw>prod",
        "prod>pol",
        "idx>snap",
        "snap>eval",
        "pol>eval",
        "eval>settle:triggered payouts",
        "settle>pay",
        "settle>ces",
        "idx~eval:revision events",
      ],
    ),
    stack: [
      { group: "Product", items: ["Parametric trigger definitions", "Payout curves", "Named revision policy", "Reinsurance cession"] },
      { group: "Data", items: ["Multi-source index ingestion", "Provenance capture", "Immutable evaluation snapshots"] },
      { group: "Settlement", items: ["Claim-free automatic payout", "Bounded reversal window", "Dispute workflow"] },
    ],
    integrations: ["Weather, seismic and satellite index providers", "IoT sensor networks", "Payment rails", "Reinsurance systems"],
    outcomes: [
      "Payout decisions reference an immutable snapshot rather than a live feed that may have changed.",
      "Source revisions are governed by a policy agreed at binding, not negotiated at dispute.",
      "Settlement happens without a claim being filed.",
    ],
    risks: [
      { risk: "The index source revises a value after settlement.", mitigation: "Revision policy and a bounded reversal window are named in the product at binding, with mechanics implemented rather than described." },
      { risk: "A single index provider becomes unavailable.", mitigation: "Products declare fallback sources with stated resolution differences; evaluation records which source was used." },
      { risk: "Basis risk — the trigger fires but no loss occurred, or the reverse.", mitigation: "Basis risk is quantified per product at design and disclosed; it is a pricing input rather than a defect." },
    ],
    tags: ["Parametric insurance", "IoT", "Provenance", "Automation", "Reinsurance"],
  },

  {
    ref: "ENG-032",
    slug: "tokenised-real-world-assets",
    title: "Tokenised real-world asset registry",
    tagline: "A token is only worth the legal claim behind it.",
    practice: "engineering",
    recordClass: "completed",
    industry: "Capital markets",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Tokenising real assets fails where the on-chain record and the legal reality diverge. A transfer can succeed technically while being void legally, a holder can be sanctioned after issuance, and the asset itself — a building, an invoice, a bond — lives in a registry that has never heard of a blockchain.",
    approach:
      "Make the legal register authoritative and the token a synchronised representation. Transfers are pre-validated against eligibility — jurisdiction, accreditation, sanctions, holding limits — before they can settle, so an invalid transfer cannot occur rather than being unwound. Corporate actions and asset servicing originate off-chain and propagate, with reconciliation proving the two records agree continuously.",
    phases: [
      {
        name: "Legal register and token binding",
        detail:
          "Define the authoritative legal register and bind token supply to it, with issuance, redemption and forced-transfer mechanics reflecting the legal instrument.",
        artefacts: ["Register model", "Token binding spec", "Forced transfer mechanics"],
      },
      {
        name: "Eligibility and transfer pre-validation",
        detail:
          "Evaluate jurisdiction, accreditation, sanctions status and concentration limits before a transfer can settle, so invalid transfers are prevented rather than reversed.",
        artefacts: ["Eligibility rules", "Pre-validation service", "Holder attribute registry"],
      },
      {
        name: "Asset servicing and corporate actions",
        detail:
          "Income distribution, redemption and corporate actions originating in the legal register and propagating to holders, with entitlement computed from a record date snapshot.",
        artefacts: ["Corporate action engine", "Entitlement snapshots", "Distribution workflow"],
      },
      {
        name: "Continuous reconciliation and reporting",
        detail:
          "Continuous reconciliation between register and chain with break detection, plus regulatory and investor reporting from the authoritative record.",
        artefacts: ["Reconciliation service", "Break workflow", "Reporting suite"],
      },
    ],
    architecture: arch(
      [
        ["inv", "Investors", 0, 0.18, "client"],
        ["issuer", "Issuer", 0, 0.5, "client"],
        ["reg", "Regulator / auditor", 0, 0.84, "client"],
        ["gw", "Platform gateway", 1, 0.45, "edge"],
        ["elig", "Eligibility service", 2, 0.16, "service", "Pre-validates transfers"],
        ["regsvc", "Legal register", 2, 0.42, "service", "Authoritative"],
        ["ca", "Corporate actions", 2, 0.68, "service"],
        ["recon", "Reconciliation", 2, 0.94, "service"],
        ["hold", "Holder attributes", 3, 0.2, "data", "KYC, jurisdiction, limits"],
        ["book", "Register book", 3, 0.5, "data"],
        ["snap", "Record date snapshots", 3, 0.8, "data"],
        ["chain", "Token ledger", 4, 0.45, "external", "Synchronised representation"],
        ["cust", "Custody & payments", 4, 0.8, "external"],
      ],
      [
        "inv>gw",
        "issuer>gw",
        "reg>gw",
        "gw>elig",
        "gw>regsvc",
        "hold>elig",
        "elig>chain:permit or refuse",
        "regsvc>book",
        "regsvc>chain:sync",
        "ca>snap",
        "book>snap:record date",
        "ca>cust:distributions",
        "book>recon",
        "chain>recon",
        "recon>reg:breaks",
      ],
    ),
    stack: [
      { group: "Registry", items: ["Authoritative legal register", "Token binding", "Forced transfer mechanics", "Record date snapshots"] },
      { group: "Controls", items: ["Transfer pre-validation", "Jurisdiction and accreditation rules", "Sanctions status", "Concentration limits"] },
      { group: "Servicing", items: ["Corporate actions", "Entitlement computation", "Distribution workflow", "Continuous reconciliation"] },
    ],
    integrations: ["Token ledger", "Custody providers", "KYC and sanctions data", "Payment rails", "Regulatory reporting"],
    outcomes: [
      "An ineligible transfer cannot settle, rather than being unwound afterwards.",
      "The legal register remains authoritative, with the token as a synchronised representation.",
      "Register-to-chain breaks are detected continuously rather than at audit.",
    ],
    risks: [
      { risk: "On-chain state diverges from the legal register.", mitigation: "Continuous reconciliation with break workflow; the register is authoritative and forced-transfer mechanics exist to restore agreement." },
      { risk: "A holder becomes sanctioned after acquiring tokens.", mitigation: "Holder attributes are continuously re-evaluated, with freeze and forced-transfer mechanics available to the issuer." },
      { risk: "Entitlement disputes around corporate actions.", mitigation: "Entitlements compute from immutable record-date snapshots rather than live balances." },
    ],
    tags: ["Tokenisation", "Capital markets", "Compliance", "Reconciliation", "Registry"],
  },

  {
    ref: "ENG-033",
    slug: "regtech-transaction-monitoring",
    title: "RegTech transaction monitoring operations",
    tagline: "Ten thousand alerts a month, and the real one is in there somewhere.",
    practice: "engineering",
    recordClass: "completed",
    industry: "Financial crime & compliance",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Rule-based monitoring generates alert volumes that no investigation team can clear, so the backlog becomes the control failure. Tuning the rules down risks missing genuine activity, and every change must be explained to a regulator who will ask why the threshold moved.",
    approach:
      "Separate detection from triage and make both auditable. Detection stays explainable and versioned, because a regulator must be able to reconstruct why an alert fired on a given date. Triage ranks and bundles alerts by entity rather than by transaction, so an investigator works a subject once rather than seven times. Every tuning change is a governed, back-tested version with its impact quantified before deployment.",
    phases: [
      {
        name: "Entity resolution and behaviour profiles",
        detail:
          "Resolve accounts, customers and counterparties into entities with behavioural baselines, so detection reasons about subjects rather than isolated transactions.",
        artefacts: ["Entity resolution", "Behaviour baselines", "Relationship graph"],
      },
      {
        name: "Versioned, explainable detection",
        detail:
          "Detection scenarios as versioned artefacts with declared parameters and an explanation payload per alert, so any historic alert can be reconstructed exactly.",
        artefacts: ["Scenario registry", "Explanation payload", "Historic reproducibility"],
      },
      {
        name: "Alert bundling and risk-ranked triage",
        detail:
          "Bundle alerts to the entity, rank by risk contribution, and present the investigator with one case carrying all related activity and prior dispositions.",
        artefacts: ["Bundling rules", "Risk ranking", "Case assembly"],
      },
      {
        name: "Tuning governance and regulatory reporting",
        detail:
          "Back-test every proposed threshold change against historic data, quantify the effect on detection and volume, and record the approval — then generate suspicious activity reporting from the case record.",
        artefacts: ["Back-test harness", "Tuning approval record", "SAR generation"],
      },
    ],
    architecture: arch(
      [
        ["inv", "Investigators", 0, 0.2, "client"],
        ["mlro", "Compliance leadership", 0, 0.55, "client"],
        ["reg", "Regulator", 0, 0.86, "client"],
        ["gw", "Platform gateway", 1, 0.45, "edge"],
        ["ent", "Entity resolution", 2, 0.14, "service"],
        ["det", "Detection engine", 2, 0.4, "service", "Versioned scenarios"],
        ["tri", "Triage & bundling", 2, 0.66, "service"],
        ["case", "Case management", 2, 0.92, "service"],
        ["graph", "Relationship graph", 3, 0.22, "data"],
        ["txn", "Transaction store", 3, 0.48, "data"],
        ["alert", "Alert & explanation store", 3, 0.74, "data", "Reproducible"],
        ["bt", "Back-test harness", 4, 0.35, "ops"],
        ["sar", "SAR reporting", 4, 0.75, "external"],
        ["src", "Payment & account systems", 4, 0.1, "external"],
      ],
      [
        "inv>gw",
        "mlro>gw",
        "reg>case:audit access",
        "src~txn:transactions",
        "txn>ent",
        "ent>graph",
        "txn>det",
        "graph>det",
        "det>alert:with explanation",
        "alert>tri",
        "graph>tri:entity bundling",
        "tri>case",
        "case>sar",
        "det>bt:proposed versions",
        "txn>bt:historic replay",
        "bt>mlro:impact analysis",
      ],
    ),
    stack: [
      { group: "Detection", items: ["Versioned scenarios", "Explanation payloads", "Historic reproducibility", "Behavioural baselines"] },
      { group: "Investigation", items: ["Entity resolution", "Relationship graph", "Alert bundling", "Risk-ranked case assembly"] },
      { group: "Governance", items: ["Back-testing harness", "Quantified tuning impact", "Approval records", "SAR generation"] },
    ],
    integrations: ["Payment and account systems", "Sanctions and PEP data", "KYC records", "Regulatory reporting channels"],
    outcomes: [
      "Investigators work an entity once rather than each of its alerts separately.",
      "Any historic alert can be reconstructed exactly, including why it fired.",
      "Threshold changes are back-tested and approved with their impact quantified.",
    ],
    risks: [
      { risk: "Backlog growth becomes the control failure.", mitigation: "Bundling and risk ranking reduce case count rather than alert count, and backlog age is itself a monitored control." },
      { risk: "Model or rule changes cannot be explained to a regulator.", mitigation: "Scenarios are versioned artefacts with explanation payloads; detection remains reconstructable for any date." },
      { risk: "Tuning reduces volume by reducing detection.", mitigation: "Back-testing quantifies the detection effect, not just the volume effect, and both are recorded in the approval." },
    ],
    tags: ["AML", "Financial crime", "Explainability", "Graph", "Governance"],
  },

  {
    ref: "ENG-034",
    slug: "verifiable-credentials-wallet",
    title: "Verifiable credentials and digital identity wallet",
    tagline: "Proving you are over 18 without handing over your passport.",
    practice: "engineering",
    recordClass: "completed",
    industry: "Digital identity",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Identity checks today over-collect by default: to prove one attribute, a person surrenders a whole document, and the verifier then holds data it never wanted and must now protect. Credential systems that fix this fail on the practical edges — revocation, device loss, offline verification and issuer trust.",
    approach:
      "Hold credentials on the holder's device and present derived proofs rather than documents. Verification answers a predicate — over 18, resident of, qualified as — without disclosing the underlying attribute. Revocation uses privacy-preserving status lists so checking does not tell the issuer where the credential was used, and recovery is designed up front because people lose phones far more often than they lose passports.",
    phases: [
      {
        name: "Trust framework and issuer registry",
        detail:
          "Define which issuers are trusted for which credential types, with a verifiable registry and governance for admitting and removing issuers.",
        artefacts: ["Trust framework", "Issuer registry", "Governance process"],
      },
      {
        name: "Credential issuance and wallet",
        detail:
          "Issuance flows binding a credential to a holder key on device, with secure storage, backup and a recovery path that does not require the issuer to re-verify from scratch.",
        artefacts: ["Issuance protocol", "Wallet key management", "Recovery design"],
      },
      {
        name: "Predicate presentation and verification",
        detail:
          "Selective disclosure and predicate proofs so a verifier learns only the answer, with verifier-side validation of issuer trust, signature and revocation status.",
        artefacts: ["Presentation protocol", "Predicate library", "Verifier SDK"],
      },
      {
        name: "Revocation, offline and device loss",
        detail:
          "Privacy-preserving revocation status lists, cached offline verification with bounded staleness, and device-loss handling that revokes and reissues without identity re-proofing where policy allows.",
        artefacts: ["Status list design", "Offline verification policy", "Device loss workflow"],
      },
    ],
    architecture: arch(
      [
        ["holder", "Holder wallet", 0, 0.2, "client", "Keys on device"],
        ["verif", "Verifiers", 0, 0.55, "client"],
        ["iss", "Issuers", 0, 0.86, "client"],
        ["gw", "Protocol endpoints", 1, 0.45, "edge"],
        ["trust", "Trust registry", 2, 0.16, "service"],
        ["issue", "Issuance service", 2, 0.42, "service"],
        ["pres", "Presentation & predicates", 2, 0.68, "service"],
        ["rev", "Revocation status", 2, 0.94, "service", "Privacy preserving"],
        ["keys", "Device key store", 3, 0.2, "data", "Holder controlled"],
        ["slist", "Status lists", 3, 0.6, "data"],
        ["rec", "Recovery service", 3, 0.88, "service"],
      ],
      [
        "iss>gw",
        "verif>gw",
        "holder>gw",
        "gw>issue",
        "issue>keys:bind to holder key",
        "trust>verif:issuer trust",
        "holder>pres:predicate proof",
        "pres>verif:answer only",
        "rev>slist",
        "verif>slist:status check",
        "holder>rec:device loss",
        "rec>issue:reissue",
        "rec>rev:revoke old",
      ],
    ),
    stack: [
      { group: "Credentials", items: ["Verifiable credential formats", "Selective disclosure", "Predicate proofs", "Holder-bound keys"] },
      { group: "Trust", items: ["Issuer registry", "Governance process", "Verifier SDK"] },
      { group: "Resilience", items: ["Privacy-preserving status lists", "Bounded offline verification", "Device loss and recovery"] },
    ],
    integrations: ["Government and institutional issuers", "Verifier applications", "Device secure enclaves"],
    outcomes: [
      "A verifier learns the answer to its question and nothing more.",
      "Revocation checking does not reveal where a credential was used.",
      "Device loss is a designed path rather than a support escalation.",
    ],
    risks: [
      { risk: "Device loss strands the holder.", mitigation: "Recovery designed at the outset, with policy-governed reissuance that avoids full re-proofing where permitted." },
      { risk: "Offline verification accepts a revoked credential.", mitigation: "Offline acceptance carries a bounded staleness window set by the verifier's risk appetite and recorded with the verification." },
      { risk: "A compromised issuer undermines the framework.", mitigation: "Issuer admission and removal are governed, and credentials from a removed issuer fail trust validation immediately." },
    ],
    tags: ["Digital identity", "Verifiable credentials", "Privacy", "Selective disclosure", "Trust framework"],
  },

  {
    ref: "ENG-035",
    slug: "stablecoin-treasury-operations",
    title: "Stablecoin treasury operations platform",
    tagline: "Corporate treasury where settlement is instant and irreversible.",
    practice: "engineering",
    recordClass: "completed",
    industry: "Treasury & payments",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Treasury teams moving value over stablecoin rails gain instant settlement and lose every safety net they relied on. There is no recall, an address typo is final, counterparty screening must happen before signing rather than after, and the accounting treatment has to satisfy an auditor who is new to the instrument.",
    approach:
      "Put the controls before the signature, because afterwards there are none. Every outbound movement passes an approval workflow, allow-listed destinations, screening and policy limits before a transaction is constructed, and signing requires a threshold of approvers. Positions, exposure and accounting entries are produced continuously so treasury sees one view across fiat and token balances.",
    phases: [
      {
        name: "Custody, key policy and approvals",
        detail:
          "Threshold signing with role-separated approvers, hardware-backed key custody, and policy limits by counterparty, amount and time window.",
        artefacts: ["Key custody design", "Approval policy", "Threshold signing workflow"],
      },
      {
        name: "Pre-signature controls",
        detail:
          "Destination allow-listing with change cooling-off, counterparty screening, and simulation of the transaction before signing so the outcome is known.",
        artefacts: ["Allow-list workflow", "Screening integration", "Pre-sign simulation"],
      },
      {
        name: "Position, exposure and liquidity",
        detail:
          "Unified position across fiat and token holdings, issuer and chain concentration exposure, and liquidity forecasting against payment obligations.",
        artefacts: ["Position model", "Exposure limits", "Liquidity forecast"],
      },
      {
        name: "Accounting, reconciliation and audit",
        detail:
          "Continuous accounting entry generation, reconciliation between on-chain movements and the ledger, and an audit pack with full approval provenance per movement.",
        artefacts: ["Accounting rules", "Reconciliation service", "Audit pack"],
      },
    ],
    architecture: arch(
      [
        ["treas", "Treasury team", 0, 0.2, "client"],
        ["appr", "Approvers", 0, 0.52, "client", "Role separated"],
        ["audit", "Audit & finance", 0, 0.85, "client"],
        ["gw", "Platform gateway", 1, 0.45, "edge"],
        ["pol", "Policy & limits", 2, 0.14, "service"],
        ["pre", "Pre-signature controls", 2, 0.4, "service", "Allow-list, screening, simulation"],
        ["sign", "Threshold signing", 2, 0.66, "service"],
        ["pos", "Position & exposure", 2, 0.92, "service"],
        ["led", "Accounting ledger", 3, 0.3, "data"],
        ["prov", "Approval provenance", 3, 0.62, "data", "Immutable"],
        ["recon", "Reconciliation", 3, 0.88, "service"],
        ["chain", "Chains & stablecoin issuers", 4, 0.45, "external"],
        ["bank", "Banking & fiat rails", 4, 0.8, "external"],
      ],
      [
        "treas>gw",
        "appr>gw:approve",
        "audit>gw",
        "gw>pol",
        "pol>pre",
        "pre>sign:only if all pass",
        "sign>chain:broadcast",
        "sign>prov",
        "chain~pos:confirmations",
        "bank~pos:fiat balances",
        "pos>led",
        "chain>recon",
        "led>recon",
        "recon>audit",
        "prov>audit",
      ],
    ),
    stack: [
      { group: "Custody", items: ["Threshold signing", "Hardware-backed keys", "Role-separated approval", "Policy limits"] },
      { group: "Controls", items: ["Destination allow-listing with cooling-off", "Counterparty screening", "Pre-sign simulation"] },
      { group: "Finance", items: ["Unified fiat and token position", "Exposure concentration limits", "Continuous accounting", "Reconciliation and audit pack"] },
    ],
    integrations: ["Chains and stablecoin issuers", "Banking and fiat rails", "Screening data providers", "ERP and accounting systems"],
    outcomes: [
      "Every control runs before signing, because there is nothing to do afterwards.",
      "Treasury sees one position across fiat and token holdings rather than two.",
      "Each movement carries immutable approval provenance for audit.",
    ],
    risks: [
      { risk: "An incorrect destination address is irreversible.", mitigation: "Allow-listing with a cooling-off period on changes, plus pre-sign simulation showing the resolved destination." },
      { risk: "Key compromise drains holdings.", mitigation: "Threshold signing across role-separated approvers with hardware-backed custody; no single key authorises a movement." },
      { risk: "Issuer or chain concentration risk goes unnoticed.", mitigation: "Exposure limits by issuer and chain are monitored continuously with breach alerting." },
    ],
    tags: ["Treasury", "Stablecoins", "Controls", "Reconciliation", "Audit"],
  },
];
