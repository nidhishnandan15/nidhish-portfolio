import { arch } from "../arch";
import type { ProjectRecord } from "../types";

/** Solution architectures — health, life sciences, public infrastructure and deep tech. */
export const engHealthPublic: ProjectRecord[] = [
  {
    ref: "ENG-036",
    slug: "remote-patient-monitoring-hospital-at-home",
    title: "Remote patient monitoring and hospital-at-home",
    tagline: "A ward of patients who are all in different houses.",
    practice: "engineering",
    recordClass: "completed",
    industry: "Healthcare",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Moving acute care into the home shifts the clinical risk onto a data path. A device battery dies, a patient does not wear the sensor, broadband drops — and the clinical team must know the difference between a patient who is stable and a patient they simply cannot see. Alarm fatigue then kills the programme from the other direction.",
    approach:
      "Treat absence of data as a clinical signal in its own right. Every patient carries an expected observation schedule, and a missed observation escalates on its own path, separate from physiological alerts. Alerting is tiered against the patient's own baseline rather than population thresholds, and the clinical team works a prioritised cohort view instead of an alarm list.",
    phases: [
      {
        name: "Device integration and data integrity",
        detail:
          "Ingest from consumer and medical-grade devices with provenance, calibration status and battery state, distinguishing a real reading from a device artefact.",
        artefacts: ["Device integration layer", "Provenance model", "Artefact detection"],
      },
      {
        name: "Observation schedule and absence escalation",
        detail:
          "Per-patient expected observation schedules, with missed-observation detection escalating on a separate path from physiological deterioration.",
        artefacts: ["Schedule model", "Absence escalation", "Connectivity health view"],
      },
      {
        name: "Baseline-relative deterioration detection",
        detail:
          "Alerting against each patient's own established baseline with tiered severity, reducing volume while keeping sensitivity for genuine change.",
        artefacts: ["Baseline modelling", "Tiered alert policy", "Alert suppression rules"],
      },
      {
        name: "Clinical cohort workflow and escalation",
        detail:
          "A prioritised cohort view, documented escalation pathways to in-person response, and full clinical audit of who saw what and when.",
        artefacts: ["Cohort console", "Escalation pathways", "Clinical audit"],
      },
    ],
    architecture: arch(
      [
        ["pat", "Patient & carer app", 0, 0.16, "client"],
        ["clin", "Clinical cohort console", 0, 0.5, "client"],
        ["resp", "Response teams", 0, 0.85, "client"],
        ["gw", "Secure gateway", 1, 0.45, "edge"],
        ["ing", "Device ingestion", 2, 0.14, "service", "Provenance and calibration"],
        ["sched", "Observation schedule", 2, 0.4, "service", "Absence detection"],
        ["det", "Deterioration detection", 2, 0.66, "service", "Baseline relative"],
        ["esc", "Escalation engine", 2, 0.92, "service"],
        ["obs", "Observation store", 3, 0.3, "data"],
        ["base", "Patient baselines", 3, 0.62, "data"],
        ["audit", "Clinical audit", 3, 0.88, "data", "Append-only"],
        ["dev", "Home devices", 4, 0.2, "external"],
        ["ehr", "EHR", 4, 0.65, "external"],
      ],
      [
        "pat>gw",
        "clin>gw",
        "resp>gw",
        "dev~ing:readings",
        "ing>obs",
        "obs>base",
        "obs>det",
        "base>det",
        "sched>esc:missed observation",
        "det>esc:deterioration",
        "esc>clin",
        "esc>resp",
        "gw~audit",
        "obs>ehr:clinical record",
      ],
    ),
    stack: [
      { group: "Data", items: ["Device provenance and calibration", "Observation time series", "Per-patient baselines"] },
      { group: "Clinical safety", items: ["Absence-as-signal escalation", "Tiered alerting", "Documented escalation pathways", "Clinical audit"] },
      { group: "Integration", items: ["Home medical devices", "EHR write-back", "Response team dispatch"] },
    ],
    integrations: ["Home medical and consumer devices", "EHR systems", "Emergency response dispatch"],
    outcomes: [
      "A patient the team cannot see is treated as a risk, not as a quiet patient.",
      "Alerting tuned to each patient's own baseline rather than a population threshold.",
      "Clinicians work a prioritised cohort rather than an alarm queue.",
    ],
    risks: [
      { risk: "Alarm fatigue causes real deterioration to be missed.", mitigation: "Tiered, baseline-relative alerting with measured precision, and suppression rules that are themselves audited." },
      { risk: "Connectivity loss looks like clinical stability.", mitigation: "Expected observation schedules make absence an escalating signal on its own pathway." },
      { risk: "Consumer device data is treated as clinical grade.", mitigation: "Provenance and device class travel with every reading and constrain which decisions it may inform." },
    ],
    tags: ["Healthcare", "Remote monitoring", "Clinical safety", "IoT", "Alerting"],
  },

  {
    ref: "ENG-037",
    slug: "decentralised-clinical-trials",
    title: "Decentralised clinical trials platform",
    tagline: "Running a regulated trial where the site is the participant's kitchen.",
    practice: "engineering",
    recordClass: "completed",
    industry: "Life sciences",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Decentralised trials widen participation but move data capture away from controlled sites. Regulators still require attributable, legible, contemporaneous, original and accurate records, plus validated systems and a complete audit trail — standards built for a clinic, now applied to a participant's phone.",
    approach:
      "Design for inspection from the start. Every data point carries who entered it, when, from what, and whether it was modified — enforced in the platform, not in a procedure. Consent is versioned and re-consent is a controlled event when the protocol amends. The system is built to be validated, with change control and traceability from requirement to test evidence as a product feature rather than a documentation exercise.",
    phases: [
      {
        name: "Protocol model and validated configuration",
        detail:
          "Represent the protocol as configuration — visits, assessments, eligibility, randomisation — with versioning and change control so an amendment is a traceable, validated change.",
        artefacts: ["Protocol configuration model", "Change control process", "Traceability matrix"],
      },
      {
        name: "eConsent and participant identity",
        detail:
          "Versioned electronic consent with comprehension checks, re-consent on amendment, and participant identity that supports pseudonymised analysis.",
        artefacts: ["eConsent flows", "Re-consent triggers", "Pseudonymisation design"],
      },
      {
        name: "Data capture with audit integrity",
        detail:
          "Participant-reported outcomes, device data and site entries with full attribution and modification history, and offline capture that preserves contemporaneity through recorded capture time.",
        artefacts: ["eCOA/ePRO capture", "Audit trail design", "Offline capture semantics"],
      },
      {
        name: "Monitoring, safety and submission",
        detail:
          "Risk-based monitoring views, adverse event workflows with reporting timers, and export to submission-ready datasets with full lineage.",
        artefacts: ["Risk-based monitoring", "AE workflow", "Submission export"],
      },
    ],
    architecture: arch(
      [
        ["part", "Participants", 0, 0.15, "client"],
        ["site", "Investigator sites", 0, 0.42, "client"],
        ["mon", "Monitors & sponsor", 0, 0.7, "client"],
        ["reg", "Regulatory inspection", 0, 0.93, "client"],
        ["gw", "Validated gateway", 1, 0.45, "edge"],
        ["prot", "Protocol configuration", 2, 0.14, "service", "Versioned"],
        ["cons", "eConsent service", 2, 0.38, "service"],
        ["cap", "Data capture", 2, 0.62, "service", "Attribution enforced"],
        ["ae", "Safety & adverse events", 2, 0.88, "service"],
        ["edc", "Trial data store", 3, 0.3, "data", "With modification history"],
        ["audit", "Audit trail", 3, 0.6, "data", "Immutable"],
        ["exp", "Submission export", 3, 0.88, "service"],
        ["dev", "Devices & wearables", 4, 0.3, "external"],
        ["pv", "Pharmacovigilance", 4, 0.75, "external"],
      ],
      [
        "part>gw",
        "site>gw",
        "mon>gw",
        "reg>audit:inspection access",
        "dev~cap:device data",
        "gw>prot",
        "gw>cons",
        "gw>cap",
        "prot>cap:visit schedule",
        "cons>cap:consent gate",
        "cap>edc",
        "cap~audit:every entry and change",
        "ae>pv:reporting timers",
        "edc>exp",
        "edc>mon:risk-based views",
      ],
    ),
    stack: [
      { group: "Regulated platform", items: ["Validated configuration", "Change control", "Requirement-to-test traceability", "Immutable audit trail"] },
      { group: "Participant", items: ["Versioned eConsent", "ePRO/eCOA capture", "Offline contemporaneity", "Pseudonymisation"] },
      { group: "Oversight", items: ["Risk-based monitoring", "Adverse event workflow", "Submission-ready export"] },
    ],
    integrations: ["Wearables and connected devices", "Pharmacovigilance systems", "Randomisation and supply", "Sponsor data warehouses"],
    outcomes: [
      "Every data point is attributable and its modification history is inspectable.",
      "Protocol amendments flow through versioned configuration and controlled re-consent.",
      "Submission datasets carry lineage back to the original capture event.",
    ],
    risks: [
      { risk: "Offline capture breaks contemporaneity requirements.", mitigation: "Capture time is recorded at the device with the sync time held separately, so the record states both." },
      { risk: "Participants continue under a superseded consent version.", mitigation: "Consent version gates data capture; an amendment blocks new capture until re-consent completes." },
      { risk: "System changes invalidate validation status.", mitigation: "Change control with traceability and regression evidence is part of the release process, not a parallel document set." },
    ],
    tags: ["Clinical trials", "Regulated systems", "Audit trail", "eConsent", "Life sciences"],
  },

  {
    ref: "ENG-038",
    slug: "genomics-data-platform",
    title: "Genomics data platform",
    tagline: "Petabytes of sequence data that can never be anonymised.",
    practice: "engineering",
    recordClass: "completed",
    industry: "Life sciences",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Genomic data is enormous, expensive to move, and uniquely identifying by nature — you cannot anonymise a genome, only control access to it. Research needs cohort-scale analysis across institutions whose governance will not permit the data to leave their jurisdiction.",
    approach:
      "Move the analysis, not the data. Workloads run where the data sits under a federated access model, with approved analysis pipelines and results returned at an aggregation level governed by policy. Consent and data-access-committee decisions are machine-enforced, and every analysis run is reproducible by reference to a pinned pipeline version and dataset snapshot.",
    phases: [
      {
        name: "Data governance and consent enforcement",
        detail:
          "Encode consent terms and data access committee decisions as machine-enforceable policy over datasets, with purpose binding per approved project.",
        artefacts: ["Consent policy model", "DAC decision encoding", "Purpose binding"],
      },
      {
        name: "Storage, indexing and cost tiering",
        detail:
          "Tiered storage for raw sequence, aligned and variant-level data with indexing that supports cohort queries without rehydrating raw files.",
        artefacts: ["Storage tiering", "Variant index", "Cost model"],
      },
      {
        name: "Federated analysis execution",
        detail:
          "Approved pipelines execute inside each data custodian's boundary, returning results at a governed aggregation level rather than moving records.",
        artefacts: ["Federated execution model", "Pipeline approval process", "Aggregation thresholds"],
      },
      {
        name: "Reproducibility and audit",
        detail:
          "Pinned pipeline versions, dataset snapshots and container digests recorded per run so a result can be regenerated exactly, with full access audit.",
        artefacts: ["Run provenance records", "Snapshot references", "Access audit"],
      },
    ],
    architecture: arch(
      [
        ["res", "Researchers", 0, 0.2, "client"],
        ["dac", "Data access committee", 0, 0.55, "client"],
        ["cust", "Data custodians", 0, 0.86, "client"],
        ["gw", "Federation gateway", 1, 0.45, "edge"],
        ["pol", "Consent & access policy", 2, 0.16, "service", "Machine enforced"],
        ["cat", "Dataset catalogue", 2, 0.42, "service", "Discoverable, not readable"],
        ["exec", "Federated execution", 2, 0.68, "service"],
        ["agg", "Aggregation control", 2, 0.94, "service", "Threshold enforcement"],
        ["idx", "Variant index", 3, 0.3, "data"],
        ["raw", "Tiered sequence storage", 3, 0.6, "data", "Stays in jurisdiction"],
        ["prov", "Run provenance", 3, 0.88, "data"],
        ["sites", "Custodian sites", 4, 0.6, "external"],
      ],
      [
        "res>gw",
        "dac>pol:approvals",
        "cust>gw",
        "gw>cat:discovery",
        "gw>pol",
        "pol>exec:permit",
        "exec>sites:pipeline runs in place",
        "sites>raw",
        "sites>idx",
        "exec>agg:results",
        "agg>res:governed aggregates",
        "exec>prov",
        "pol~prov:access audit",
      ],
    ),
    stack: [
      { group: "Governance", items: ["Machine-enforced consent", "DAC decision encoding", "Purpose binding", "Aggregation thresholds"] },
      { group: "Data", items: ["Tiered sequence storage", "Variant-level indexing", "Cohort query without rehydration"] },
      { group: "Compute", items: ["Federated execution", "Approved pipeline registry", "Pinned versions and container digests"] },
    ],
    integrations: ["Institutional data custodians", "Sequencing pipelines", "Reference databases", "Identity federation"],
    outcomes: [
      "Cohort-scale analysis runs without genomic data crossing a jurisdictional boundary.",
      "Consent and committee decisions are enforced by the platform rather than by policy documents.",
      "Any published result can be regenerated from pinned pipeline and dataset references.",
    ],
    risks: [
      { risk: "Aggregate results re-identify individuals.", mitigation: "Aggregation thresholds and query auditing, with differential techniques applied where cohort sizes are small." },
      { risk: "Federated execution is too slow to be used.", mitigation: "Variant-level indexes answer most cohort queries without touching raw data; full pipelines run only when required." },
      { risk: "Pipeline drift makes results irreproducible.", mitigation: "Container digests and dataset snapshots are pinned per run and recorded in provenance." },
    ],
    tags: ["Genomics", "Federated compute", "Data governance", "Reproducibility", "Life sciences"],
  },

  {
    ref: "ENG-039",
    slug: "post-quantum-cryptography-migration",
    title: "Post-quantum cryptography migration programme",
    tagline: "Replacing the cryptography in everything, before someone else does the maths.",
    practice: "engineering",
    recordClass: "completed",
    industry: "Security",
    period: "2026",
    role: "Solutions architect — authored design",
    featured: true,
    problem:
      "Data captured today can be decrypted later once quantum-capable attacks arrive, so long-lived confidential data is already exposed. Migrating an enterprise's cryptography is harder than it sounds: most organisations cannot list where their cryptography actually is, let alone which algorithms, key sizes and certificate chains are in use.",
    approach:
      "Inventory first, then make cryptography replaceable. A discovery programme builds a cryptographic bill of materials across code, infrastructure, certificates and third parties. Systems are refactored so algorithms are a configuration decision behind an abstraction, then migrated in risk order — long-lived confidential data first — using hybrid schemes so a failure in a new algorithm does not reduce current security.",
    phases: [
      {
        name: "Cryptographic discovery and inventory",
        detail:
          "Automated and manual discovery across source, infrastructure, certificates, HSMs and third-party dependencies, producing a cryptographic bill of materials with data-lifetime context.",
        artefacts: ["CBOM", "Discovery tooling", "Data lifetime classification"],
      },
      {
        name: "Crypto-agility refactoring",
        detail:
          "Introduce abstraction so algorithm choice is configuration, not compiled-in, with negotiated selection and a clean path to replace again later.",
        artefacts: ["Crypto abstraction layer", "Negotiation design", "Agility test suite"],
      },
      {
        name: "Risk-ordered hybrid migration",
        detail:
          "Migrate in order of harvest-now-decrypt-later exposure using hybrid classical-plus-post-quantum schemes, so the new algorithm adds security without being solely relied upon.",
        artefacts: ["Migration sequence", "Hybrid scheme selection", "Interoperability matrix"],
      },
      {
        name: "Third-party, PKI and assurance",
        detail:
          "Certificate authority and PKI transition, supplier assurance on their own migration, and continuous verification that deployed cryptography matches the intended state.",
        artefacts: ["PKI transition plan", "Supplier assurance", "Continuous conformance checks"],
      },
    ],
    architecture: arch(
      [
        ["sec", "Security engineering", 0, 0.2, "client"],
        ["app", "Application teams", 0, 0.55, "client"],
        ["risk", "Risk & audit", 0, 0.86, "client"],
        ["disc", "Discovery pipeline", 1, 0.25, "service", "Code, infra, certs, suppliers"],
        ["cbom", "Cryptographic BOM", 2, 0.18, "data", "Authoritative inventory"],
        ["abs", "Crypto abstraction layer", 2, 0.48, "service", "Algorithm as configuration"],
        ["pki", "PKI & certificate authority", 2, 0.78, "service"],
        ["conf", "Conformance monitoring", 3, 0.3, "ops", "Deployed vs intended"],
        ["plan", "Migration sequencing", 3, 0.62, "ops", "Risk ordered"],
        ["supp", "Supplier assurance", 3, 0.9, "ops"],
        ["sys", "Enterprise systems", 4, 0.5, "external"],
      ],
      [
        "sec>disc",
        "disc>cbom",
        "sys>disc:scanned",
        "cbom>plan",
        "plan>app:work packages",
        "app>abs:adopt",
        "abs>sys:hybrid schemes",
        "pki>sys:certificates",
        "sys>conf",
        "conf>risk:assurance evidence",
        "supp>cbom:third party state",
        "conf>cbom:drift",
      ],
    ),
    stack: [
      { group: "Discovery", items: ["Source and infrastructure scanning", "Certificate inventory", "Cryptographic bill of materials", "Data lifetime classification"] },
      { group: "Agility", items: ["Algorithm abstraction", "Negotiated selection", "Hybrid classical + post-quantum"] },
      { group: "Assurance", items: ["PKI transition", "Supplier assurance", "Continuous conformance monitoring"] },
    ],
    integrations: ["HSMs and key management", "Certificate authorities", "CI/CD pipelines", "Third-party suppliers"],
    outcomes: [
      "The organisation can state where its cryptography is, which is the precondition for changing it.",
      "Algorithms become a configuration decision, so the next migration is an operation rather than a programme.",
      "Hybrid schemes mean adopting a new algorithm never reduces current security.",
    ],
    risks: [
      { risk: "Shadow cryptography is missed by discovery.", mitigation: "Continuous conformance monitoring compares deployed cryptography against the CBOM and reports drift rather than assuming completeness." },
      { risk: "New algorithms prove weak.", mitigation: "Hybrid schemes retain classical security; the abstraction layer allows replacement without re-engineering." },
      { risk: "Third parties do not migrate in step.", mitigation: "Supplier assurance tracked in the CBOM, with interoperability matrices driving sequencing." },
    ],
    tags: ["Post-quantum", "Cryptography", "Security programme", "Migration", "Assurance"],
  },

  {
    ref: "ENG-040",
    slug: "confidential-computing-data-clean-room",
    title: "Confidential computing data clean room",
    tagline: "Two companies analysing each other's data without either seeing it.",
    practice: "engineering",
    recordClass: "completed",
    industry: "Data collaboration",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Organisations want joint analysis — overlap measurement, joint modelling, fraud signals — but neither will hand over raw records, and contractual assurance is not enough when the data is customer personal data. Most clean rooms rely on trusting the operator, which simply moves the problem.",
    approach:
      "Remove the operator from the trust boundary. Analysis runs inside hardware-attested enclaves where each party verifies, before releasing its key, exactly which code will process its data. Permitted queries are pre-agreed and compiled; outputs pass differential privacy and aggregation controls, with a shared budget so repeated querying cannot reconstruct the inputs.",
    phases: [
      {
        name: "Attestation and key release",
        detail:
          "Hardware attestation of the enclave and the exact workload image, with each party releasing its data key only on successful verification of code it has reviewed.",
        artefacts: ["Attestation flow", "Key release policy", "Workload image signing"],
      },
      {
        name: "Agreed query surface",
        detail:
          "Queries are pre-agreed, reviewed and compiled artefacts rather than free-form SQL, so what runs is what both parties approved.",
        artefacts: ["Query approval process", "Compiled query artefacts", "Review record"],
      },
      {
        name: "Output privacy and budget",
        detail:
          "Differential privacy with a shared, enforced budget across all queries by both parties, plus minimum aggregation thresholds on every output.",
        artefacts: ["Privacy budget ledger", "Noise calibration", "Aggregation thresholds"],
      },
      {
        name: "Audit and dispute",
        detail:
          "Immutable log of attestations, approved queries, budget consumption and outputs, available to both parties and to a regulator.",
        artefacts: ["Shared audit log", "Budget reporting", "Dispute procedure"],
      },
    ],
    architecture: arch(
      [
        ["a", "Party A", 0, 0.22, "client"],
        ["b", "Party B", 0, 0.55, "client"],
        ["reg", "Regulator / auditor", 0, 0.86, "client"],
        ["att", "Attestation service", 1, 0.3, "edge", "Verifies workload image"],
        ["appr", "Query approval", 1, 0.7, "service", "Both parties sign"],
        ["enc", "Confidential enclave", 2, 0.45, "service", "Operator cannot observe"],
        ["dp", "Privacy budget & noise", 2, 0.8, "service"],
        ["ka", "Party A key", 3, 0.2, "data"],
        ["kb", "Party B key", 3, 0.45, "data"],
        ["bud", "Shared budget ledger", 3, 0.7, "data"],
        ["log", "Shared audit log", 3, 0.92, "data", "Immutable"],
        ["da", "Party A data", 4, 0.2, "external"],
        ["db", "Party B data", 4, 0.5, "external"],
      ],
      [
        "a>att:verify before key release",
        "b>att",
        "a>appr",
        "b>appr",
        "att>ka:release on attestation",
        "att>kb",
        "ka>enc",
        "kb>enc",
        "da>enc:encrypted",
        "db>enc:encrypted",
        "appr>enc:approved queries only",
        "enc>dp:raw results",
        "dp>bud:consume",
        "dp>a:noised aggregate",
        "dp>b:noised aggregate",
        "enc~log",
        "dp~log",
        "log>reg",
      ],
    ),
    stack: [
      { group: "Trust", items: ["Hardware attestation", "Signed workload images", "Conditional key release", "Operator outside trust boundary"] },
      { group: "Privacy", items: ["Differential privacy", "Shared enforced budget", "Minimum aggregation thresholds"] },
      { group: "Governance", items: ["Pre-approved compiled queries", "Immutable shared audit", "Dispute procedure"] },
    ],
    integrations: ["Confidential computing infrastructure", "Key management services", "Party data warehouses"],
    outcomes: [
      "Neither party, nor the platform operator, can observe the other's raw records.",
      "A shared privacy budget prevents reconstruction through repeated querying.",
      "Both parties and a regulator read the same audit log.",
    ],
    risks: [
      { risk: "Enclave vulnerabilities undermine the trust model.", mitigation: "Attestation pins firmware and microcode versions; known-vulnerable platforms fail attestation and keys are not released." },
      { risk: "Repeated queries reconstruct individual records.", mitigation: "A single shared budget across both parties, enforced centrally and reported in the audit log." },
      { risk: "An approved query is more revealing than it appears.", mitigation: "Queries are reviewed as compiled artefacts with privacy analysis as part of approval, not just a readability check." },
    ],
    tags: ["Confidential computing", "Clean room", "Differential privacy", "Attestation", "Data collaboration"],
  },

  {
    ref: "ENG-041",
    slug: "private-5g-industrial-edge",
    title: "Private 5G and industrial edge platform",
    tagline: "A factory network where a dropped packet stops a robot.",
    practice: "engineering",
    recordClass: "completed",
    industry: "Industrial & telecoms",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Industrial automation needs deterministic latency and guaranteed bandwidth that shared wireless cannot promise, while the applications that consume it — vision inspection, AGV control, AR maintenance — have very different tolerance for delay. Running them all on one private network means a video upload must never be able to delay a safety-relevant control message.",
    approach:
      "Treat the network as a contracted resource. Applications declare their requirements and are placed onto network slices with enforced quality of service, and workload placement on edge compute is decided against those same latency budgets. Operations gets one view spanning radio, network and application so a performance problem is diagnosed as a system rather than argued between vendors.",
    phases: [
      {
        name: "Requirement classification and slicing",
        detail:
          "Classify every application by latency, jitter, bandwidth and criticality, and map classes onto network slices with enforced quality of service.",
        artefacts: ["Application class model", "Slice design", "QoS enforcement policy"],
      },
      {
        name: "Edge compute placement",
        detail:
          "Place workloads across on-premises edge and central cloud against latency budgets, with placement re-evaluated as conditions change.",
        artefacts: ["Placement policy", "Latency budget model", "Workload orchestration"],
      },
      {
        name: "Device onboarding and security",
        detail:
          "SIM and certificate-based device identity, zero-trust segmentation between slices, and onboarding that does not require a network engineer per device.",
        artefacts: ["Device identity model", "Segmentation policy", "Onboarding workflow"],
      },
      {
        name: "Unified observability and assurance",
        detail:
          "One observability plane correlating radio metrics, network performance and application behaviour, with SLA assurance reporting per slice.",
        artefacts: ["Correlated observability", "SLA assurance", "Fault isolation runbooks"],
      },
    ],
    architecture: arch(
      [
        ["agv", "AGVs & robots", 0, 0.14, "client", "Deterministic control"],
        ["vis", "Vision inspection", 0, 0.4, "client", "High bandwidth"],
        ["ar", "AR maintenance", 0, 0.66, "client"],
        ["ops", "Network operations", 0, 0.9, "client"],
        ["ran", "Private 5G radio", 1, 0.35, "edge"],
        ["core", "5G core & slicing", 1, 0.72, "edge", "QoS enforcement"],
        ["place", "Workload placement", 2, 0.2, "service", "Latency budget aware"],
        ["ident", "Device identity", 2, 0.5, "service", "SIM + certificate"],
        ["obs", "Unified observability", 2, 0.82, "service", "Radio + network + app"],
        ["edge", "On-premises edge compute", 3, 0.3, "service"],
        ["cloud", "Central cloud", 3, 0.7, "external"],
        ["sla", "SLA assurance", 4, 0.75, "ops"],
      ],
      [
        "agv>ran",
        "vis>ran",
        "ar>ran",
        "ran>core",
        "core>place:slice context",
        "ident>core:device admission",
        "place>edge:latency critical",
        "place>cloud:tolerant workloads",
        "ran~obs:radio metrics",
        "core~obs:network metrics",
        "edge~obs:application metrics",
        "obs>sla",
        "sla>ops",
      ],
    ),
    stack: [
      { group: "Network", items: ["Private 5G radio and core", "Network slicing", "Enforced QoS", "Zero-trust segmentation"] },
      { group: "Compute", items: ["On-premises edge", "Latency-budget placement", "Workload orchestration"] },
      { group: "Operations", items: ["Correlated radio/network/application observability", "SLA assurance", "Fault isolation"] },
    ],
    integrations: ["Industrial control systems", "AGV and robot fleets", "Vision systems", "Enterprise IT networks"],
    outcomes: [
      "A video upload cannot delay a control message, because slices enforce it rather than policy requesting it.",
      "Workloads sit where their latency budget allows rather than where it was convenient to deploy them.",
      "Performance problems are diagnosed across radio, network and application in one view.",
    ],
    risks: [
      { risk: "Radio conditions degrade and a critical slice misses its budget.", mitigation: "Admission control and slice prioritisation protect critical classes; degradation sheds tolerant workloads first." },
      { risk: "Device onboarding becomes an operational bottleneck.", mitigation: "SIM and certificate-based identity with a self-service onboarding workflow and policy-driven slice assignment." },
      { risk: "Vendor finger-pointing during incidents.", mitigation: "One correlated observability plane with shared fault isolation runbooks across radio, core and application." },
    ],
    tags: ["Private 5G", "Edge computing", "Industrial", "Network slicing", "Observability"],
  },

  {
    ref: "ENG-042",
    slug: "digital-public-infrastructure-benefits",
    title: "Digital public infrastructure for benefits delivery",
    tagline: "Services for people who have no smartphone, no address and no patience left.",
    practice: "engineering",
    recordClass: "completed",
    industry: "Government & public services",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Public benefit delivery is judged by the people it fails. Digital-first services exclude those without devices, connectivity or documents — frequently the people most entitled to help — while eligibility rules spread across departments mean a citizen tells the same story repeatedly and still gets the wrong answer.",
    approach:
      "Build the eligibility and payment rails once, and make every channel a client of them — including assisted and paper channels, which are first-class rather than fallbacks. Eligibility rules are versioned and explainable, so a decision can be justified to the citizen and to an appeal. Consent-based data sharing between departments removes the repeated story without creating a surveillance database.",
    phases: [
      {
        name: "Channel-agnostic service design",
        detail:
          "One service definition consumed by self-service, assisted, telephone and paper channels, so entitlement does not depend on the route taken.",
        artefacts: ["Service definition", "Channel parity requirements", "Assisted journey design"],
      },
      {
        name: "Versioned, explainable eligibility",
        detail:
          "Eligibility as versioned rules producing a decision with reasons, reproducible for any date so appeals are evaluated against the rules in force at the time.",
        artefacts: ["Rules engine", "Decision explanation", "Point-in-time reproducibility"],
      },
      {
        name: "Consent-based data sharing",
        detail:
          "Cross-department attribute sharing under citizen consent with purpose binding, removing repeated evidence requests without pooling data centrally.",
        artefacts: ["Attribute exchange", "Consent model", "Purpose binding"],
      },
      {
        name: "Payments, appeals and assurance",
        detail:
          "Reliable payment delivery with failure handling, an appeals workflow referencing the original decision record, and published service performance.",
        artefacts: ["Payment orchestration", "Appeals workflow", "Performance reporting"],
      },
    ],
    architecture: arch(
      [
        ["self", "Self service", 0, 0.12, "client"],
        ["assist", "Assisted & telephone", 0, 0.36, "client", "First-class channel"],
        ["paper", "Paper intake", 0, 0.6, "client"],
        ["staff", "Caseworkers", 0, 0.86, "client"],
        ["gw", "Service gateway", 1, 0.45, "edge"],
        ["elig", "Eligibility rules", 2, 0.16, "service", "Versioned, explainable"],
        ["case", "Case & evidence", 2, 0.42, "service"],
        ["attr", "Attribute exchange", 2, 0.68, "service", "Consent bound"],
        ["pay", "Payment orchestration", 2, 0.94, "service"],
        ["dec", "Decision record", 3, 0.3, "data", "Point-in-time reproducible"],
        ["cons", "Consent store", 3, 0.62, "data"],
        ["dept", "Other departments", 4, 0.55, "external"],
        ["bank", "Payment rails", 4, 0.85, "external"],
        ["app", "Appeals", 4, 0.25, "ops"],
      ],
      [
        "self>gw",
        "assist>gw",
        "paper>gw",
        "staff>gw",
        "gw>case",
        "case>elig",
        "elig>dec",
        "attr>case:shared attributes",
        "cons>attr:consent gate",
        "dept~attr",
        "elig>pay:entitlement",
        "pay>bank",
        "dec>app:reasons for appeal",
      ],
    ),
    stack: [
      { group: "Service", items: ["Channel-agnostic service definition", "Assisted and paper parity", "Caseworker tooling"] },
      { group: "Decisions", items: ["Versioned rules engine", "Reasoned decisions", "Point-in-time reproducibility", "Appeals linkage"] },
      { group: "Data", items: ["Consent-bound attribute exchange", "Purpose binding", "No central pooling"] },
    ],
    integrations: ["Other government departments", "Payment rails", "Identity services", "Contact centre systems"],
    outcomes: [
      "Entitlement does not depend on which channel a person can use.",
      "Every decision carries reasons and can be reproduced against the rules in force at the time.",
      "Cross-department data sharing is consented and purpose-bound rather than pooled.",
    ],
    risks: [
      { risk: "Digital-first design excludes the most vulnerable.", mitigation: "Assisted and paper channels consume the same service definition and are held to the same entitlement outcomes, measured explicitly." },
      { risk: "Rule changes break historic decisions.", mitigation: "Rules are versioned with point-in-time evaluation, so an appeal is judged against the rules that applied." },
      { risk: "Attribute sharing becomes de facto surveillance.", mitigation: "Consent and purpose binding per exchange, no central pooling, and every access logged and visible to the citizen." },
    ],
    tags: ["GovTech", "Public services", "Rules engine", "Inclusion", "Consent"],
  },

  {
    ref: "ENG-043",
    slug: "earth-observation-data-platform",
    title: "Earth observation data platform",
    tagline: "Answering 'what changed here' across a continent of pixels.",
    practice: "engineering",
    recordClass: "completed",
    industry: "Space & geospatial",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Satellite imagery is abundant and almost unusable at scale. Scenes arrive in different projections, resolutions and sensor characteristics; cloud obscures a third of them; and the questions customers actually ask — has this site changed, how much vegetation was lost, is that vessel where it claims — require analysis across time, not a single picture.",
    approach:
      "Build an analysis-ready data cube rather than an image archive. Scenes are harmonised onto a common grid with cloud masking and sensor normalisation at ingestion, so a time series query is cheap. Change detection runs as pipelines over the cube with results carrying confidence and the evidence scenes, and compute is scoped by area of interest so cost tracks the question rather than the archive.",
    phases: [
      {
        name: "Ingestion and harmonisation",
        detail:
          "Normalise scenes from multiple providers onto a common spatial grid and temporal index, with cloud and shadow masking and sensor cross-calibration applied at ingestion.",
        artefacts: ["Harmonisation pipeline", "Cloud masking", "Cross-calibration"],
      },
      {
        name: "Analysis-ready data cube",
        detail:
          "Store harmonised observations as a queryable cube so a time series for an area of interest is a direct read rather than a scene-by-scene assembly.",
        artefacts: ["Data cube design", "Spatio-temporal indexing", "Tiering and cost model"],
      },
      {
        name: "Change detection and products",
        detail:
          "Pipelines producing change, classification and anomaly products with confidence scores and references to the evidence scenes behind each result.",
        artefacts: ["Change detection pipelines", "Confidence scoring", "Evidence linkage"],
      },
      {
        name: "Delivery, tasking and cost control",
        detail:
          "APIs and alerting scoped to customer areas of interest, tasking requests for new acquisitions, and compute budgeting per customer so costs are attributable.",
        artefacts: ["Delivery APIs", "Tasking workflow", "Per-customer cost attribution"],
      },
    ],
    architecture: arch(
      [
        ["cust", "Customers & analysts", 0, 0.22, "client"],
        ["alert", "Alerting consumers", 0, 0.58, "client"],
        ["ops", "Platform operations", 0, 0.88, "client"],
        ["gw", "API gateway", 1, 0.45, "edge", "AOI scoped"],
        ["ing", "Ingestion & harmonisation", 2, 0.16, "service"],
        ["cube", "Data cube service", 2, 0.42, "service", "Analysis ready"],
        ["chg", "Change detection", 2, 0.68, "service"],
        ["task", "Tasking", 2, 0.94, "service"],
        ["store", "Tiered raster store", 3, 0.3, "data"],
        ["idx", "Spatio-temporal index", 3, 0.6, "data"],
        ["prod", "Product & evidence store", 3, 0.88, "data"],
        ["sats", "Satellite providers", 4, 0.3, "external"],
        ["cost", "Cost attribution", 4, 0.8, "ops"],
      ],
      [
        "cust>gw",
        "alert>gw",
        "ops>gw",
        "sats~ing:scenes",
        "ing>store",
        "ing>idx",
        "idx>cube",
        "store>cube",
        "cube>chg",
        "chg>prod:results + confidence",
        "prod>gw",
        "gw>task",
        "task>sats:acquisition requests",
        "cube>cost",
        "chg>cost",
      ],
    ),
    stack: [
      { group: "Ingestion", items: ["Multi-provider harmonisation", "Cloud and shadow masking", "Sensor cross-calibration"] },
      { group: "Data", items: ["Analysis-ready data cube", "Spatio-temporal indexing", "Tiered raster storage"] },
      { group: "Analytics", items: ["Change detection pipelines", "Confidence scoring", "Evidence scene linkage"] },
      { group: "Commercial", items: ["AOI-scoped delivery", "Tasking workflow", "Per-customer cost attribution"] },
    ],
    integrations: ["Satellite imagery providers", "Tasking services", "Customer GIS systems", "Alerting channels"],
    outcomes: [
      "A time series query over an area of interest is a direct read rather than an assembly job.",
      "Every change result cites the scenes that evidence it, with a confidence score.",
      "Compute cost is attributable to the question that caused it.",
    ],
    risks: [
      { risk: "Persistent cloud cover leaves gaps at the moment of interest.", mitigation: "Gaps are explicit in the cube with freshness per cell; radar sources are fused where optical is unavailable." },
      { risk: "Storage cost outruns revenue.", mitigation: "Tiered storage with harmonised products hot and raw archives cold, plus per-customer cost attribution to price correctly." },
      { risk: "False change detections erode trust.", mitigation: "Confidence scoring with evidence scenes attached, so an analyst can check the basis rather than accept a label." },
    ],
    tags: ["Geospatial", "Earth observation", "Data cube", "Change detection", "Cost engineering"],
  },
];
