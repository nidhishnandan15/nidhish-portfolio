import { arch } from "../arch";
import type { ProjectRecord } from "../types";

/** Solution architectures — AI inside regulated industries. */
export const aiRegulated: ProjectRecord[] = [
  {
    ref: "AI-012",
    slug: "contract-intelligence-platform",
    title: "Contract intelligence platform",
    tagline: "Finding the clause that matters in ten thousand agreements.",
    practice: "ai",
    recordClass: "completed",
    industry: "Legal & procurement",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Legal teams cannot answer basic portfolio questions — which contracts have uncapped liability, which auto-renew next quarter, which let a counterparty assign on change of control — because the answers live in thousands of PDFs with inconsistent drafting and no consistent structure.",
    approach:
      "Extract to a clause-level model with a span citation for every value, so a lawyer verifies against the actual text rather than trusting a label. Obligations and dates become tracked entities with owners, and deviations are measured against the organisation's own playbook rather than a generic standard, because 'non-standard' only means anything relative to your standard.",
    phases: [
      {
        name: "Ingestion and document understanding",
        detail:
          "Handle scanned, native and amended documents with layout-aware parsing, linking amendments and side letters to the agreement they modify.",
        artefacts: ["Ingestion pipeline", "Amendment linkage", "Document family model"],
      },
      {
        name: "Clause extraction with citation",
        detail:
          "Extract clauses and values with a character-span citation into the source, so every extracted field is one click from its evidence.",
        artefacts: ["Clause taxonomy", "Span citation", "Confidence scoring"],
      },
      {
        name: "Playbook deviation analysis",
        detail:
          "Compare extracted terms against the organisation's playbook positions, scoring deviation severity and routing material deviations for review.",
        artefacts: ["Playbook model", "Deviation scoring", "Review routing"],
      },
      {
        name: "Obligation and date management",
        detail:
          "Turn renewal, notice and performance obligations into tracked items with owners and lead times, integrated with calendars and alerting.",
        artefacts: ["Obligation registry", "Notice period calculation", "Alerting integration"],
      },
    ],
    architecture: arch(
      [
        ["legal", "Legal team", 0, 0.2, "client"],
        ["proc", "Procurement", 0, 0.52, "client"],
        ["biz", "Business owners", 0, 0.84, "client"],
        ["gw", "Platform gateway", 1, 0.45, "edge"],
        ["ing", "Document ingestion", 2, 0.15, "service", "OCR, layout, amendments"],
        ["ext", "Clause extraction", 2, 0.42, "model", "With span citations"],
        ["dev", "Deviation analysis", 2, 0.68, "service", "Against playbook"],
        ["obl", "Obligation tracking", 2, 0.94, "service"],
        ["docs", "Document store", 3, 0.3, "data"],
        ["clause", "Clause & citation store", 3, 0.62, "data"],
        ["play", "Playbook positions", 3, 0.9, "data"],
        ["cal", "Calendar & alerting", 4, 0.75, "external"],
        ["clm", "CLM / ERP", 4, 0.3, "external"],
      ],
      [
        "legal>gw",
        "proc>gw",
        "biz>gw",
        "clm>ing:contracts",
        "ing>docs",
        "docs>ext",
        "ext>clause",
        "play>dev",
        "clause>dev",
        "dev>legal:material deviations",
        "clause>obl",
        "obl>cal",
        "clause>gw:answers with citations",
      ],
    ),
    stack: [
      { group: "Understanding", items: ["Layout-aware parsing", "OCR for scanned documents", "Amendment and side-letter linkage"] },
      { group: "Extraction", items: ["Clause taxonomy", "Character-span citations", "Confidence scoring"] },
      { group: "Analysis", items: ["Playbook deviation scoring", "Obligation registry", "Notice period calculation"] },
    ],
    integrations: ["CLM and ERP systems", "Document repositories", "Calendar and alerting", "E-signature platforms"],
    outcomes: [
      "Every extracted value cites the exact text it came from.",
      "Deviation is measured against the organisation's own playbook, not a generic standard.",
      "Renewal and notice dates become tracked obligations with owners.",
    ],
    risks: [
      { risk: "Extraction errors create false confidence.", mitigation: "Span citations and confidence scores on every field; low confidence is surfaced rather than smoothed over." },
      { risk: "Amendments are missed and the wrong terms are reported.", mitigation: "Documents are handled as families, with amendment linkage explicit and unlinked amendments flagged." },
      { risk: "Playbook drift makes deviation analysis misleading.", mitigation: "Playbook positions are versioned, and analyses record which version they were evaluated against." },
    ],
    tags: ["Legal tech", "Document AI", "Citation", "Obligation management", "Procurement"],
  },

  {
    ref: "AI-013",
    slug: "intelligent-document-processing",
    title: "Intelligent document processing platform",
    tagline: "Invoices, forms and statements turned into data that can be trusted.",
    practice: "ai",
    recordClass: "completed",
    industry: "Shared services & finance",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Document automation stalls at the last mile. A pipeline that is ninety per cent accurate still needs every document checked, because nobody knows which ten per cent is wrong — so the review cost remains and the business sees no benefit.",
    approach:
      "Make the system's own confidence trustworthy, so review can be targeted. Calibrated confidence per field combined with business validation — does the arithmetic add up, does the supplier exist, does the total match the purchase order — determines whether a document goes straight through or to review. Straight-through rate becomes a managed number per document type rather than an aspiration.",
    phases: [
      {
        name: "Classification and extraction",
        detail:
          "Classify document type then extract fields with layout awareness, handling the variability of real supplier documents rather than a clean template set.",
        artefacts: ["Document type taxonomy", "Extraction models", "Template-free handling"],
      },
      {
        name: "Calibrated confidence and validation",
        detail:
          "Calibrate confidence against observed accuracy and combine it with business rule validation, so routing is driven by likely correctness rather than model self-report.",
        artefacts: ["Confidence calibration", "Business validation rules", "Routing policy"],
      },
      {
        name: "Targeted human review",
        detail:
          "Review interfaces that show only the uncertain fields with source highlighted, and capture corrections as training signal rather than as a one-off fix.",
        artefacts: ["Review interface", "Correction capture", "Training feedback loop"],
      },
      {
        name: "Straight-through management",
        detail:
          "Per-document-type straight-through rate and accuracy tracked as managed metrics, with thresholds tuned against the cost of an error for that type.",
        artefacts: ["STP metrics", "Error cost model", "Threshold tuning"],
      },
    ],
    architecture: arch(
      [
        ["mail", "Inbound documents", 0, 0.18, "external", "Email, portal, scan"],
        ["rev", "Review team", 0, 0.52, "client"],
        ["fin", "Finance systems", 0, 0.85, "external"],
        ["ing", "Ingestion", 1, 0.3, "edge"],
        ["cls", "Classification", 2, 0.14, "model"],
        ["ext", "Field extraction", 2, 0.38, "model"],
        ["conf", "Confidence calibration", 2, 0.62, "service"],
        ["val", "Business validation", 2, 0.88, "service", "Arithmetic, master data, PO match"],
        ["route", "Routing", 3, 0.4, "service", "STP or review"],
        ["store", "Document & field store", 3, 0.72, "data"],
        ["fb", "Correction feedback", 4, 0.45, "data"],
      ],
      [
        "mail>ing",
        "ing>cls",
        "cls>ext",
        "ext>conf",
        "conf>val",
        "val>route",
        "route>fin:straight through",
        "route>rev:uncertain fields only",
        "rev>fb:corrections",
        "fb>ext:training signal",
        "ext>store",
        "rev>fin:after correction",
      ],
    ),
    stack: [
      { group: "Extraction", items: ["Document classification", "Layout-aware field extraction", "Template-free handling"] },
      { group: "Trust", items: ["Calibrated confidence", "Business rule validation", "Master data and PO matching"] },
      { group: "Operations", items: ["Targeted review interface", "Correction as training signal", "Managed straight-through rate"] },
    ],
    integrations: ["ERP and finance systems", "Supplier master data", "Purchase order systems", "Email and scanning intake"],
    outcomes: [
      "Review effort goes where the uncertainty is, which is what makes automation pay.",
      "Confidence is calibrated against observed accuracy rather than self-reported.",
      "Straight-through rate is managed per document type against the cost of an error.",
    ],
    risks: [
      { risk: "Overconfident extraction sends wrong data straight through.", mitigation: "Calibration against observed accuracy plus independent business validation; both must agree for straight-through." },
      { risk: "A new supplier format silently degrades accuracy.", mitigation: "Per-format accuracy monitoring with automatic routing to review when a format's accuracy drops." },
      { risk: "Corrections are lost as one-off fixes.", mitigation: "Review corrections are captured as structured training signal with the original document retained." },
    ],
    tags: ["Document AI", "Automation", "Confidence calibration", "Finance operations", "Human in the loop"],
  },

  {
    ref: "AI-014",
    slug: "clinical-documentation-assistant",
    title: "Clinical documentation assistant",
    tagline: "Giving clinicians back the hour they spend typing after the patient leaves.",
    practice: "ai",
    recordClass: "completed",
    industry: "Healthcare",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Clinicians spend a substantial part of every day writing notes, which is both the main driver of burnout and the main source of documentation errors. Automating it touches the most sensitive data there is, in a setting where a wrong note becomes part of the clinical record and influences future care.",
    approach:
      "Draft, never file. The assistant produces a structured draft from the consultation that the clinician must review and sign, with every clinically significant statement traceable to the point in the encounter it came from. Patient consent is explicit and revocable, audio is handled under a defined retention policy, and the model never writes to the record directly.",
    phases: [
      {
        name: "Consent and capture",
        detail:
          "Explicit patient consent before capture with a visible recording state, defined audio retention, and immediate stop and discard available to either party.",
        artefacts: ["Consent flow", "Capture indicator", "Retention and discard policy"],
      },
      {
        name: "Transcription and clinical structuring",
        detail:
          "Speaker-separated transcription with clinical vocabulary, structured into the note format the specialty uses, with coding suggestions kept separate from the clinical narrative.",
        artefacts: ["Transcription pipeline", "Note structuring", "Coding suggestions"],
      },
      {
        name: "Traceable drafting and review",
        detail:
          "Every clinically significant statement links back to the transcript segment that supports it, and the draft cannot reach the record without clinician sign-off.",
        artefacts: ["Statement traceability", "Review interface", "Sign-off gate"],
      },
      {
        name: "Safety monitoring and EHR integration",
        detail:
          "Track edit rates and hallucination signals as safety metrics, write to the EHR only on sign-off, and retain the review trail for clinical governance.",
        artefacts: ["Safety metrics", "EHR write integration", "Governance trail"],
      },
    ],
    architecture: arch(
      [
        ["pat", "Patient", 0, 0.18, "client", "Consents, can stop"],
        ["clin", "Clinician", 0, 0.52, "client", "Reviews and signs"],
        ["gov", "Clinical governance", 0, 0.86, "client"],
        ["cap", "Capture app", 1, 0.3, "edge", "Visible recording state"],
        ["cons", "Consent service", 1, 0.72, "service"],
        ["asr", "Transcription", 2, 0.16, "model", "Speaker separated"],
        ["struct", "Clinical structuring", 2, 0.44, "model"],
        ["trace", "Traceability service", 2, 0.72, "service"],
        ["safe", "Safety monitoring", 2, 0.96, "service"],
        ["audio", "Audio store", 3, 0.25, "data", "Retention bounded"],
        ["draft", "Draft & trace store", 3, 0.6, "data"],
        ["ehr", "EHR", 4, 0.6, "external", "Written only on sign-off"],
      ],
      [
        "pat>cons",
        "cons>cap:permit capture",
        "clin>cap",
        "cap>audio",
        "audio>asr",
        "asr>struct",
        "struct>trace",
        "trace>draft",
        "draft>clin:review with citations",
        "clin>ehr:signed note only",
        "clin~safe:edit rates",
        "safe>gov",
        "cons>audio:discard on withdrawal",
      ],
    ),
    stack: [
      { group: "Capture", items: ["Explicit consent", "Visible recording state", "Bounded audio retention", "Immediate discard"] },
      { group: "Generation", items: ["Speaker-separated transcription", "Specialty note structuring", "Separate coding suggestions"] },
      { group: "Safety", items: ["Statement-level traceability", "Mandatory clinician sign-off", "Edit-rate safety metrics", "Governance trail"] },
    ],
    integrations: ["EHR systems", "Clinical coding systems", "Identity and role management"],
    outcomes: [
      "Nothing reaches the clinical record without a clinician signing it.",
      "Every clinically significant statement traces to the moment in the encounter it came from.",
      "Edit rates serve as an ongoing safety signal rather than a satisfaction metric.",
    ],
    risks: [
      { risk: "A fabricated clinical detail reaches the record.", mitigation: "Statement-level traceability with mandatory review; unsupported statements are flagged for the clinician rather than presented as drafted text." },
      { risk: "Clinicians sign without reading under time pressure.", mitigation: "Edit and review-time metrics are monitored as a governance signal, and low-confidence sections require explicit acknowledgement." },
      { risk: "Audio retention creates a privacy liability.", mitigation: "Retention is bounded by policy with discard on consent withdrawal and automatic expiry after sign-off." },
    ],
    tags: ["Healthcare AI", "Clinical safety", "Transcription", "Human in the loop", "Consent"],
  },

  {
    ref: "AI-015",
    slug: "medical-imaging-triage",
    title: "Medical imaging triage and prioritisation",
    tagline: "Moving the urgent scan to the top of the list, not making the diagnosis.",
    practice: "ai",
    recordClass: "completed",
    industry: "Healthcare",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Reporting backlogs mean a scan showing a time-critical finding can sit in a queue behind routine studies for hours. The clinical value is in reordering the queue, but any system touching diagnostic workflow carries regulatory weight and the risk that a missed flag becomes a false reassurance.",
    approach:
      "Prioritise, never conclude. The model reorders the worklist and flags studies for earlier review; it does not produce a report and it cannot mark a study as normal. A negative result changes nothing about the standard pathway, which keeps the failure mode on the side of delay rather than missed diagnosis. Performance is monitored per scanner, protocol and patient cohort, because that is where imaging models drift.",
    phases: [
      {
        name: "Integration and routing",
        detail:
          "Receive studies from the imaging archive on acquisition, run inference without blocking the clinical pathway, and write a priority indication back to the worklist.",
        artefacts: ["Imaging archive integration", "Non-blocking inference", "Worklist priority write-back"],
      },
      {
        name: "Triage scope and failure posture",
        detail:
          "Define exactly which findings are in scope, and ensure a negative result never alters routine reporting order or implies a normal study.",
        artefacts: ["Scope definition", "Negative result semantics", "Pathway impact analysis"],
      },
      {
        name: "Segmented performance monitoring",
        detail:
          "Monitor sensitivity and specificity by scanner model, protocol, site and patient cohort, since aggregate performance hides exactly the failures that matter.",
        artefacts: ["Segmented metrics", "Cohort monitoring", "Drift alerting"],
      },
      {
        name: "Clinical governance and audit",
        detail:
          "Record every flag, its outcome against the final report, and the resulting performance, forming the evidence base for clinical governance and regulatory review.",
        artefacts: ["Outcome linkage", "Governance reporting", "Regulatory evidence"],
      },
    ],
    architecture: arch(
      [
        ["rad", "Radiologists", 0, 0.25, "client"],
        ["clin", "Referring clinicians", 0, 0.6, "client"],
        ["gov", "Clinical governance", 0, 0.9, "client"],
        ["pacs", "Imaging archive", 1, 0.25, "external"],
        ["ris", "Reporting worklist", 1, 0.7, "external"],
        ["route", "Study routing", 2, 0.2, "service", "Non-blocking"],
        ["inf", "Triage inference", 2, 0.5, "model", "Flags only"],
        ["prio", "Priority service", 2, 0.78, "service"],
        ["mon", "Segmented monitoring", 3, 0.35, "service"],
        ["out", "Outcome linkage", 3, 0.7, "data", "Flag vs final report"],
        ["aud", "Governance audit", 3, 0.95, "data"],
      ],
      [
        "pacs>route:on acquisition",
        "route>inf",
        "inf>prio:priority indication",
        "prio>ris:reorder worklist",
        "ris>rad",
        "rad>out:final report",
        "inf>out:flag record",
        "out>mon",
        "mon>gov:segmented performance",
        "out>aud",
        "prio>clin:early notification",
      ],
    ),
    stack: [
      { group: "Integration", items: ["Imaging archive intake", "Non-blocking inference", "Worklist priority write-back"] },
      { group: "Safety", items: ["Flag-only scope", "Negative results change nothing", "Standard pathway preserved"] },
      { group: "Assurance", items: ["Per-scanner and per-cohort metrics", "Outcome linkage to final reports", "Governance and regulatory evidence"] },
    ],
    integrations: ["PACS / imaging archives", "RIS / reporting worklists", "Clinical notification channels"],
    outcomes: [
      "Time-critical studies move up the queue without the model producing a diagnosis.",
      "A negative result never implies a normal study, so the failure mode stays on the side of delay.",
      "Performance is tracked by scanner, protocol and cohort rather than as a single headline number.",
    ],
    risks: [
      { risk: "Clinicians treat an absent flag as reassurance.", mitigation: "Negative results are not surfaced at all and the routine pathway is unchanged, so there is nothing to misread." },
      { risk: "Performance degrades after a scanner or protocol change.", mitigation: "Segmented monitoring with alerting on per-scanner and per-protocol drift." },
      { risk: "Inference delays the clinical pathway.", mitigation: "Inference runs out of band; the worklist functions normally whether or not a priority indication arrives." },
    ],
    tags: ["Medical imaging", "Triage", "Clinical safety", "Monitoring", "Regulated AI"],
  },

  {
    ref: "AI-016",
    slug: "credit-decisioning-explainability",
    title: "Credit decisioning with explainability",
    tagline: "A lending decision you can defend to the applicant and the regulator.",
    practice: "ai",
    recordClass: "completed",
    industry: "Financial services",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Better models improve credit decisions and simultaneously make them harder to justify. Regulators require adverse action reasons, fairness across protected characteristics, and the ability to reconstruct why a specific person was declined on a specific day — none of which a high-performing model provides by default.",
    approach:
      "Design the explanation as part of the decision, not as a post-hoc approximation. Features are documented and policy-constrained, reason codes are derived from a method validated against the model's actual behaviour, and every decision is stored with its model version, feature values and reasons. Fairness testing is continuous and the results are part of release approval rather than an annual review.",
    phases: [
      {
        name: "Feature governance",
        detail:
          "Every feature documented with its source, business rationale and proxy risk assessment, with prohibited and restricted features enforced in the pipeline.",
        artefacts: ["Feature catalogue", "Proxy risk assessment", "Prohibited feature enforcement"],
      },
      {
        name: "Model development with constraints",
        detail:
          "Monotonic and policy constraints where regulation or business logic requires them, with the performance cost of each constraint measured and accepted explicitly.",
        artefacts: ["Constraint specification", "Performance trade-off record", "Challenger comparison"],
      },
      {
        name: "Decision records and reason codes",
        detail:
          "Store model version, feature values, score and derived reason codes per decision, so a decision can be reconstructed and explained exactly.",
        artefacts: ["Decision record schema", "Reason code derivation", "Reconstruction capability"],
      },
      {
        name: "Fairness testing and monitoring",
        detail:
          "Pre-release fairness assessment across protected characteristics and continuous post-deployment monitoring, with results forming part of release approval.",
        artefacts: ["Fairness test suite", "Monitoring dashboards", "Release approval criteria"],
      },
    ],
    architecture: arch(
      [
        ["app", "Applicants", 0, 0.2, "client"],
        ["uw", "Underwriters", 0, 0.52, "client"],
        ["risk", "Risk & compliance", 0, 0.85, "client"],
        ["gw", "Decision API", 1, 0.4, "edge"],
        ["feat", "Feature service", 2, 0.14, "service", "Governed catalogue"],
        ["score", "Scoring model", 2, 0.4, "model", "Constrained"],
        ["reason", "Reason code service", 2, 0.66, "service"],
        ["fair", "Fairness monitoring", 2, 0.92, "service"],
        ["cat", "Feature catalogue", 3, 0.25, "data"],
        ["dec", "Decision records", 3, 0.58, "data", "Fully reconstructable"],
        ["ref", "Referral queue", 3, 0.88, "service"],
        ["bureau", "Credit bureaux", 4, 0.25, "external"],
        ["core", "Lending core", 4, 0.7, "external"],
      ],
      [
        "app>gw",
        "bureau>feat",
        "cat>feat:permitted features only",
        "gw>feat",
        "feat>score",
        "score>reason",
        "reason>dec",
        "score>dec",
        "dec>app:adverse action reasons",
        "score~ref:borderline to underwriter",
        "uw>ref",
        "dec>fair",
        "fair>risk",
        "dec>core",
      ],
    ),
    stack: [
      { group: "Features", items: ["Governed feature catalogue", "Proxy risk assessment", "Prohibited feature enforcement"] },
      { group: "Model", items: ["Monotonic and policy constraints", "Measured trade-offs", "Challenger comparison"] },
      { group: "Accountability", items: ["Full decision records", "Validated reason codes", "Continuous fairness monitoring", "Release approval criteria"] },
    ],
    integrations: ["Credit bureaux", "Lending core systems", "Open banking data", "Regulatory reporting"],
    outcomes: [
      "Any decision can be reconstructed exactly, including the reasons given to the applicant.",
      "Prohibited and proxy-risk features are blocked in the pipeline, not caught in review.",
      "Fairness results gate releases rather than appearing in an annual report.",
    ],
    risks: [
      { risk: "Reason codes do not reflect the model's actual behaviour.", mitigation: "The derivation method is validated against model behaviour and re-validated whenever the model changes." },
      { risk: "A permitted feature acts as a proxy for a protected characteristic.", mitigation: "Proxy risk is assessed per feature at catalogue entry and re-tested in continuous fairness monitoring." },
      { risk: "Model updates change outcomes for similar applicants without explanation.", mitigation: "Decision records are versioned and challenger comparisons quantify population-level impact before release." },
    ],
    tags: ["Credit risk", "Explainability", "Fairness", "Regulated AI", "Decision records"],
  },

  {
    ref: "AI-017",
    slug: "insurance-claims-triage",
    title: "Insurance claims triage and settlement support",
    tagline: "Settling the simple claims in minutes so the complex ones get attention.",
    practice: "ai",
    recordClass: "completed",
    industry: "Insurance",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Claims teams handle a long tail of straightforward claims and a small number of complex or fraudulent ones with the same process, so everyone waits. Automating the simple end risks paying claims that should have been questioned; automating the complex end is both unwise and unacceptable.",
    approach:
      "Segment first, then automate only the segment where automation is safe. Complexity and fraud indicators determine the path: clean low-value claims settle automatically within a defined envelope, anything with complexity, injury or fraud signals routes to a human with the analysis already assembled. The automation envelope is a business decision with a measured leakage cost, reviewed rather than assumed.",
    phases: [
      {
        name: "Intake and claim understanding",
        detail:
          "Extract structured claim data from documents, photographs and first-notification conversations, validating against the policy that was in force at the date of loss.",
        artefacts: ["Multi-modal intake", "Policy-in-force validation", "Structured claim model"],
      },
      {
        name: "Complexity and fraud segmentation",
        detail:
          "Score complexity and fraud indicators including network signals across claims and parties, segmenting claims into automated, assisted and investigation paths.",
        artefacts: ["Complexity scoring", "Fraud indicators", "Network analysis", "Segmentation policy"],
      },
      {
        name: "Bounded automated settlement",
        detail:
          "Automatic settlement within a defined envelope — value limits, claim types, clean indicators — with the envelope set against a measured leakage cost.",
        artefacts: ["Automation envelope", "Leakage measurement", "Settlement orchestration"],
      },
      {
        name: "Assisted handling and investigation",
        detail:
          "Handlers receive assembled evidence, policy terms and precedent for complex claims, with investigation cases carrying the network findings that triggered them.",
        artefacts: ["Handler workspace", "Evidence assembly", "Investigation handover"],
      },
    ],
    architecture: arch(
      [
        ["cust", "Claimants", 0, 0.18, "client"],
        ["hand", "Claims handlers", 0, 0.5, "client"],
        ["siu", "Investigation unit", 0, 0.82, "client"],
        ["gw", "Claims gateway", 1, 0.42, "edge"],
        ["intake", "Multi-modal intake", 2, 0.14, "model", "Documents, photos, calls"],
        ["pol", "Policy validation", 2, 0.38, "service", "In force at date of loss"],
        ["seg", "Complexity & fraud scoring", 2, 0.64, "service"],
        ["auto", "Automated settlement", 2, 0.9, "service", "Bounded envelope"],
        ["net", "Network analysis", 3, 0.3, "service"],
        ["claims", "Claims store", 3, 0.6, "data"],
        ["leak", "Leakage measurement", 3, 0.9, "data"],
        ["pay", "Payments", 4, 0.5, "external"],
        ["pms", "Policy system", 4, 0.2, "external"],
      ],
      [
        "cust>gw",
        "gw>intake",
        "pms>pol",
        "intake>pol",
        "pol>seg",
        "net>seg:cross-claim signals",
        "seg>auto:clean and in envelope",
        "seg>hand:assisted path",
        "seg>siu:investigation path",
        "auto>pay",
        "hand>pay",
        "auto>leak",
        "leak>seg:envelope tuning",
        "intake>claims",
      ],
    ),
    stack: [
      { group: "Intake", items: ["Document, image and conversation extraction", "Policy-in-force validation", "Structured claim model"] },
      { group: "Segmentation", items: ["Complexity scoring", "Fraud indicators", "Cross-claim network analysis", "Path routing policy"] },
      { group: "Settlement", items: ["Bounded automation envelope", "Measured leakage", "Assembled evidence for handlers"] },
    ],
    integrations: ["Policy administration systems", "Payment rails", "Fraud data consortia", "Supplier and repair networks"],
    outcomes: [
      "Simple claims settle quickly inside an envelope the business has deliberately set.",
      "Complex and suspicious claims reach a human with the analysis already assembled.",
      "Leakage from automation is measured, so the envelope is a reviewed decision.",
    ],
    risks: [
      { risk: "Automated settlement pays claims that should have been questioned.", mitigation: "The envelope is bounded by value and claim type, leakage is measured continuously, and the envelope tightens automatically when leakage exceeds threshold." },
      { risk: "Fraud models flag legitimate claimants unfairly.", mitigation: "Flags route to human investigation rather than refusal, with fairness monitoring across cohorts." },
      { risk: "Policy terms are misapplied at the date of loss.", mitigation: "Validation resolves the policy version in force at the loss date rather than the current version." },
    ],
    tags: ["Insurance", "Claims automation", "Fraud detection", "Segmentation", "Human in the loop"],
  },

  {
    ref: "AI-018",
    slug: "underwriting-copilot",
    title: "Underwriting copilot",
    tagline: "The submission read, summarised and referenced before the underwriter opens it.",
    practice: "ai",
    recordClass: "completed",
    industry: "Insurance",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Commercial underwriters receive submissions as email threads with inconsistent attachments, and much of their day is spent assembling a picture before any judgement happens. Submissions are declined for capacity reasons that could have been identified in seconds, and appetite is applied inconsistently across a team.",
    approach:
      "Prepare the submission, leave the risk judgement alone. The copilot extracts the exposure picture from whatever arrived, checks it against appetite and capacity, assembles comparable historic risks, and presents the underwriter with a referenced summary. Pricing and acceptance remain the underwriter's; the system's job is that they start from a complete picture rather than an inbox.",
    phases: [
      {
        name: "Submission intake and normalisation",
        detail:
          "Parse email threads, schedules, surveys and broker formats into a normalised exposure record, flagging what is missing rather than guessing.",
        artefacts: ["Intake parsing", "Exposure schema", "Missing information flags"],
      },
      {
        name: "Appetite and capacity screening",
        detail:
          "Screen against written appetite, aggregation limits and capacity before underwriting effort is spent, so declines happen in minutes.",
        artefacts: ["Appetite model", "Aggregation checks", "Early decline workflow"],
      },
      {
        name: "Comparable risk assembly",
        detail:
          "Surface comparable historic risks with their terms and outcomes, giving the underwriter precedent rather than a model's price suggestion.",
        artefacts: ["Comparable search", "Outcome linkage", "Precedent presentation"],
      },
      {
        name: "Referenced summary and audit",
        detail:
          "Present a summary where every stated fact cites the submission document it came from, and record what was presented alongside the underwriting decision.",
        artefacts: ["Referenced summary", "Decision context record", "Audit trail"],
      },
    ],
    architecture: arch(
      [
        ["broker", "Brokers", 0, 0.18, "external"],
        ["uw", "Underwriters", 0, 0.52, "client"],
        ["mgmt", "Portfolio management", 0, 0.85, "client"],
        ["ing", "Submission intake", 1, 0.3, "edge", "Email, attachments, portals"],
        ["norm", "Exposure normalisation", 2, 0.16, "model"],
        ["app", "Appetite & capacity", 2, 0.44, "service"],
        ["comp", "Comparable risks", 2, 0.7, "service"],
        ["sum", "Referenced summary", 2, 0.94, "service"],
        ["expo", "Exposure store", 3, 0.3, "data"],
        ["hist", "Historic risks & outcomes", 3, 0.62, "data"],
        ["agg", "Aggregation exposure", 3, 0.9, "data"],
        ["pas", "Policy admin", 4, 0.6, "external"],
      ],
      [
        "broker>ing",
        "ing>norm",
        "norm>expo",
        "expo>app",
        "agg>app:aggregation limits",
        "app>uw:early decline",
        "expo>comp",
        "hist>comp",
        "comp>sum",
        "norm>sum:cited facts",
        "sum>uw",
        "uw>pas:decision",
        "uw>hist:outcome feedback",
        "agg>mgmt",
      ],
    ),
    stack: [
      { group: "Intake", items: ["Email and attachment parsing", "Broker format handling", "Exposure normalisation", "Missing information flags"] },
      { group: "Screening", items: ["Written appetite model", "Aggregation and capacity checks", "Early decline workflow"] },
      { group: "Support", items: ["Comparable risk retrieval", "Outcome linkage", "Fact-cited summaries", "Decision context audit"] },
    ],
    integrations: ["Policy administration", "Aggregation and exposure management", "Broker portals", "Reinsurance treaties"],
    outcomes: [
      "Capacity and appetite declines happen in minutes rather than after days of work.",
      "Underwriters start from a complete, referenced picture instead of an email thread.",
      "The risk judgement and the price stay with the underwriter.",
    ],
    risks: [
      { risk: "Extraction errors misstate the exposure.", mitigation: "Every fact in the summary cites its source document, and missing information is flagged rather than inferred." },
      { risk: "Appetite screening declines a risk the business wanted.", mitigation: "Early declines are reviewable with the reason shown, and appetite rules are versioned and owned by the portfolio team." },
      { risk: "Underwriters anchor on comparables that are not comparable.", mitigation: "Comparables show their differences explicitly and carry outcome data rather than a recommendation." },
    ],
    tags: ["Insurance", "Underwriting", "Document AI", "Decision support", "Citation"],
  },

  {
    ref: "AI-019",
    slug: "aml-alert-triage-copilot",
    title: "AML alert triage copilot",
    tagline: "Clearing the alerts that are obviously nothing, with a record of why.",
    practice: "ai",
    recordClass: "completed",
    industry: "Financial crime & compliance",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Most transaction-monitoring alerts are false positives, and investigators spend their time re-gathering the same context to write the same closure narrative. Automating closure is tempting and dangerous: a wrongly auto-closed alert is a regulatory failure that is discovered years later.",
    approach:
      "Automate the gathering, recommend the disposition, leave the decision with the investigator. The copilot assembles customer context, transaction history, prior dispositions and adverse media, drafts a narrative with every assertion sourced, and proposes an outcome. The investigator decides. Agreement rate between recommendation and decision is tracked as the quality metric, and the system is tuned on that rather than on throughput.",
    phases: [
      {
        name: "Context assembly",
        detail:
          "Gather customer profile, relationship network, transaction patterns, prior alerts and dispositions, and screening results into one case view.",
        artefacts: ["Context assembly service", "Relationship view", "Prior disposition linkage"],
      },
      {
        name: "Sourced narrative drafting",
        detail:
          "Draft the investigation narrative with every assertion linked to the underlying data, so review is verification rather than rewriting.",
        artefacts: ["Narrative templates", "Assertion sourcing", "Draft quality criteria"],
      },
      {
        name: "Recommendation with reasoning",
        detail:
          "Propose a disposition with explicit reasoning and the factors that would change it, never acting on the recommendation automatically.",
        artefacts: ["Recommendation logic", "Reasoning presentation", "Counterfactual factors"],
      },
      {
        name: "Quality measurement and model risk",
        detail:
          "Track agreement between recommendation and investigator decision, sample closed alerts for quality assurance, and maintain model risk documentation.",
        artefacts: ["Agreement metrics", "QA sampling", "Model risk documentation"],
      },
    ],
    architecture: arch(
      [
        ["inv", "Investigators", 0, 0.22, "client"],
        ["qa", "Quality assurance", 0, 0.56, "client"],
        ["mlro", "Compliance leadership", 0, 0.86, "client"],
        ["alert", "Alert intake", 1, 0.3, "edge", "From monitoring"],
        ["ctx", "Context assembly", 2, 0.16, "service"],
        ["narr", "Narrative drafting", 2, 0.44, "model", "Sourced assertions"],
        ["rec", "Recommendation", 2, 0.7, "service", "Never auto-acts"],
        ["metric", "Agreement metrics", 2, 0.94, "service"],
        ["cust", "Customer & network data", 3, 0.25, "data"],
        ["prior", "Prior dispositions", 3, 0.55, "data"],
        ["case", "Case record", 3, 0.85, "data"],
        ["sar", "SAR filing", 4, 0.7, "external"],
      ],
      [
        "alert>ctx",
        "cust>ctx",
        "prior>ctx",
        "ctx>narr",
        "narr>rec",
        "rec>inv:recommendation + reasoning",
        "inv>case:decision",
        "case>sar:if escalated",
        "case>metric",
        "rec>metric:agreement rate",
        "metric>mlro",
        "case>qa:sampling",
        "qa>mlro",
      ],
    ),
    stack: [
      { group: "Context", items: ["Customer and network assembly", "Transaction pattern analysis", "Prior disposition linkage", "Screening results"] },
      { group: "Drafting", items: ["Sourced narrative generation", "Assertion-level linkage", "Draft quality criteria"] },
      { group: "Control", items: ["Recommendation without action", "Agreement rate tracking", "QA sampling", "Model risk documentation"] },
    ],
    integrations: ["Transaction monitoring systems", "KYC and customer data", "Adverse media and screening", "SAR filing channels"],
    outcomes: [
      "Investigators verify a sourced draft rather than assembling context from scratch.",
      "No alert closes without a human decision.",
      "Agreement rate is the tuning metric, so throughput gains cannot hide quality loss.",
    ],
    risks: [
      { risk: "Investigators rubber-stamp recommendations.", mitigation: "QA sampling of closed alerts independent of the recommendation, with agreement rate interpreted alongside sampling results." },
      { risk: "A drafted narrative contains an unsupported assertion.", mitigation: "Every assertion links to its source data; unsupported statements are not generated into the draft." },
      { risk: "Model risk governance does not cover the copilot.", mitigation: "Model risk documentation is maintained as a release requirement, with the copilot in scope of periodic validation." },
    ],
    tags: ["AML", "Investigation", "Human in the loop", "Model risk", "Compliance"],
  },
];
