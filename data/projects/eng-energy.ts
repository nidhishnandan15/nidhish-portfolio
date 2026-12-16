import { arch } from "../arch";
import type { ProjectRecord } from "../types";

/**
 * Solution architectures — energy, climate and utilities.
 * These are authored architectures, not delivered client engagements.
 */
export const engEnergy: ProjectRecord[] = [
  {
    ref: "ENG-012",
    slug: "ev-charging-network-operations",
    title: "EV charging network operations platform",
    tagline: "Running thousands of chargers that are owned by other people and break in the rain.",
    practice: "engineering",
    recordClass: "completed",
    industry: "Energy & mobility",
    period: "2026",
    role: "Solutions architect — authored design",
    featured: true,
    problem:
      "A charge point operator's reputation is set by the worst charger a driver meets. Hardware comes from a dozen vendors with uneven OCPP support, sites sit behind poor connectivity, and a charger that reports 'available' while refusing to start a session is worse than one that reports a fault. Meanwhile the business needs roaming settlement, demand-charge management and a tariff engine that can change per site, per hour.",
    approach:
      "The platform treats the charger as an unreliable remote device, not a trusted service. An OCPP gateway terminates vendor sessions and normalises them into one internal device model, so vendor quirks are absorbed at the edge. Session state is event-sourced because the money depends on reconstructing exactly what happened during a 40-minute charge that dropped connection twice. Smart charging runs as a control loop against site power limits, and roaming settlement is a reconciliation engine rather than a trust relationship.",
    phases: [
      {
        name: "Device abstraction and OCPP gateway",
        detail:
          "Terminate OCPP 1.6J and 2.0.1 at a gateway that normalises vendor behaviour into a single internal device model, with a conformance test harness per vendor firmware so a field update cannot silently change semantics.",
        artefacts: ["Internal device model", "Vendor conformance harness", "Firmware change gate"],
      },
      {
        name: "Event-sourced session and billing ledger",
        detail:
          "Every meter value, start, stop and fault is an immutable event. Billing is a projection over that log, so a disputed session is replayed rather than argued, and a late-arriving meter value corrects the invoice deterministically.",
        artefacts: ["Session event schema", "Billing projection", "Dispute replay procedure"],
      },
      {
        name: "Smart charging and site power control",
        detail:
          "A control loop allocates available site capacity across active sessions against the grid connection limit and tariff windows, degrading gracefully to a static profile when the site loses backhaul.",
        artefacts: ["Load allocation algorithm", "Offline fallback profile", "Demand-charge model"],
      },
      {
        name: "Roaming, settlement and field operations",
        detail:
          "OCPI roaming with partner networks, settlement reconciliation against our own ledger, and a field-operations queue that ranks faults by revenue and driver impact rather than by arrival order.",
        artefacts: ["OCPI integration", "Settlement reconciliation", "Fault triage ranking"],
      },
    ],
    architecture: arch(
      [
        ["driver", "Driver app", 0, 0.15, "client"],
        ["cpo", "Operator console", 0, 0.45, "client"],
        ["field", "Field engineer app", 0, 0.75, "client"],
        ["chargers", "Charge points", 0, 0.95, "external", "Multi-vendor, intermittent"],
        ["ocpp", "OCPP gateway", 1, 0.78, "edge", "Normalises vendor behaviour"],
        ["gw", "API gateway", 1, 0.3, "edge"],
        ["sess", "Session service", 2, 0.2, "service", "Event-sourced"],
        ["smart", "Smart charging control", 2, 0.48, "service", "Site capacity allocation"],
        ["tariff", "Tariff & pricing", 2, 0.72, "service"],
        ["bill", "Billing projection", 3, 0.2, "service"],
        ["log", "Event log", 3, 0.48, "data", "Immutable, replayable"],
        ["assets", "Asset & fault registry", 3, 0.75, "data"],
        ["ocpi", "Roaming partners (OCPI)", 4, 0.3, "external"],
        ["psp", "Payments", 4, 0.6, "external"],
        ["ops", "Fault triage queue", 4, 0.85, "ops"],
      ],
      [
        "driver>gw",
        "cpo>gw",
        "field>gw",
        "chargers>ocpp:OCPP 1.6J / 2.0.1",
        "ocpp~log:device events",
        "gw>sess",
        "gw>smart",
        "gw>tariff",
        "sess>log",
        "smart>ocpp:charging profiles",
        "log>bill:projection",
        "tariff>bill",
        "bill>psp",
        "bill~ocpi:settlement",
        "ocpp~assets:faults",
        "assets>ops",
      ],
    ),
    stack: [
      { group: "Protocol", items: ["OCPP 1.6J", "OCPP 2.0.1", "OCPI roaming", "MQTT backhaul"] },
      { group: "Platform", items: ["Event sourcing", "Append-only session log", "Projection-based billing", "Control-loop scheduler"] },
      { group: "Data", items: ["Time-series meter values", "Asset registry", "Settlement reconciliation"] },
      { group: "Operations", items: ["Vendor conformance harness", "Revenue-weighted fault triage", "Offline degradation"] },
    ],
    integrations: ["Roaming partners via OCPI", "Payment providers", "Distribution network operator signals", "Vendor firmware management"],
    outcomes: [
      "A disputed charging session can be reconstructed event by event rather than estimated.",
      "Vendor hardware differences are absorbed at the gateway, so onboarding a new charger model does not change core services.",
      "Site power limits are respected automatically, with a safe static profile when connectivity drops.",
    ],
    risks: [
      {
        risk: "A vendor firmware update changes OCPP behaviour in the field.",
        mitigation: "Conformance harness gates firmware rollout, and the gateway pins per-model behaviour rather than assuming spec compliance.",
      },
      {
        risk: "Lost connectivity mid-session produces an unbillable charge.",
        mitigation: "Chargers buffer meter values locally; the event log accepts late arrivals and the billing projection recomputes deterministically.",
      },
      {
        risk: "Roaming partners disagree on session totals.",
        mitigation: "Settlement reconciles partner statements against our own immutable log, with the variance itself as the reviewed artefact.",
      },
    ],
    tags: ["OCPP", "Event sourcing", "IoT", "Energy", "Billing", "Smart charging"],
  },

  {
    ref: "ENG-013",
    slug: "virtual-power-plant-derms",
    title: "Virtual power plant and flexibility dispatch",
    tagline: "Thousands of home batteries behaving, for four seconds, like one power station.",
    practice: "engineering",
    recordClass: "completed",
    industry: "Energy & grid",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Grid flexibility markets pay for a megawatt that arrives within seconds and is provable afterwards. The assets available are domestic batteries, heat pumps and EV chargers owned by consumers who can override them at any moment. The hard part is not control — it is committing a volume to a market you will be penalised for missing, using assets you do not own.",
    approach:
      "Separate the promise from the plant. A forecasting layer estimates available flexibility per asset class with confidence bands, a bidding layer commits only the volume that survives those bands with headroom, and a dispatch layer fans the instruction out over heterogeneous vendor APIs while continuously re-measuring delivery. Settlement evidence is captured as it happens, because proving delivery after the fact is the part regulators actually audit.",
    phases: [
      {
        name: "Asset onboarding and telemetry normalisation",
        detail:
          "One internal asset model across battery, heat pump, EV charger and controllable load, fed by vendor cloud APIs and local gateways, with availability derived from observed behaviour rather than nameplate rating.",
        artefacts: ["Asset model", "Vendor adapter set", "Availability derivation"],
      },
      {
        name: "Flexibility forecasting",
        detail:
          "Per-asset-class forecasts of deliverable flexibility by time block, with confidence intervals and consumer-override probability, aggregated to a portfolio position.",
        artefacts: ["Forecast models", "Confidence banding", "Portfolio position"],
      },
      {
        name: "Market bidding and commitment",
        detail:
          "Bid construction against market products and penalty structures, committing only volume that clears a configured confidence threshold, with explicit reserve headroom.",
        artefacts: ["Bid engine", "Penalty-aware optimiser", "Headroom policy"],
      },
      {
        name: "Dispatch, measurement and settlement evidence",
        detail:
          "Second-resolution dispatch with live delivery measurement, automatic re-dispatch to reserve assets when a response falls short, and immutable evidence capture for settlement and audit.",
        artefacts: ["Dispatch controller", "Delivery measurement", "Settlement evidence pack"],
      },
    ],
    architecture: arch(
      [
        ["cons", "Consumer app", 0, 0.14, "client", "Override always wins"],
        ["trader", "Trading desk", 0, 0.44, "client"],
        ["ops", "Grid operations", 0, 0.76, "client"],
        ["assets", "DER fleet", 0, 0.96, "external", "Batteries, heat pumps, EVs"],
        ["adapt", "Vendor adapters", 1, 0.84, "edge", "Normalise to one asset model"],
        ["gw", "API gateway", 1, 0.35, "edge"],
        ["fore", "Flexibility forecasting", 2, 0.16, "service"],
        ["bid", "Bidding & commitment", 2, 0.42, "service", "Penalty-aware"],
        ["disp", "Dispatch controller", 2, 0.68, "service", "Second resolution"],
        ["meas", "Delivery measurement", 2, 0.9, "service"],
        ["tsdb", "Telemetry store", 3, 0.3, "data", "Time series"],
        ["evid", "Settlement evidence", 3, 0.62, "data", "Immutable"],
        ["mkt", "Flexibility market", 4, 0.4, "external"],
        ["dso", "DSO / TSO signals", 4, 0.72, "external"],
      ],
      [
        "cons>gw",
        "trader>gw",
        "ops>gw",
        "assets>adapt:vendor APIs",
        "adapt~tsdb:telemetry",
        "tsdb>fore",
        "fore>bid:position + confidence",
        "bid>mkt:bids",
        "mkt~disp:accepted volume",
        "dso~disp:grid signals",
        "disp>adapt:setpoints",
        "adapt>meas",
        "meas>evid",
        "meas>disp:shortfall re-dispatch",
        "evid>mkt:settlement",
      ],
    ),
    stack: [
      { group: "Control", items: ["Second-resolution dispatch", "Reserve re-dispatch", "Setpoint fan-out"] },
      { group: "Forecasting", items: ["Per-class flexibility models", "Confidence banding", "Override probability"] },
      { group: "Data", items: ["Time-series telemetry", "Immutable settlement evidence", "Portfolio position store"] },
      { group: "Market", items: ["Penalty-aware bid optimiser", "Market product adapters", "DSO/TSO signal intake"] },
    ],
    integrations: ["Flexibility and balancing markets", "DSO/TSO dispatch signals", "DER vendor cloud APIs", "Metering data"],
    outcomes: [
      "Committed volume is bounded by measured confidence, so penalty exposure is a chosen number rather than a surprise.",
      "Consumer override never fights the platform — it is an input to the forecast.",
      "Settlement evidence is captured during delivery rather than reconstructed afterwards.",
    ],
    risks: [
      {
        risk: "A vendor cloud API becomes unavailable during a dispatch window.",
        mitigation: "Per-vendor availability is tracked and discounted in the forecast; reserve headroom is sized against concurrent vendor failure.",
      },
      {
        risk: "Mass consumer override collapses a committed position.",
        mitigation: "Override probability is modelled per asset class and time block, and bids clear only above a confidence threshold with reserve.",
      },
      {
        risk: "Settlement dispute with no admissible evidence.",
        mitigation: "Immutable per-asset measurement captured at dispatch time, retained to the market's audit horizon.",
      },
    ],
    tags: ["VPP", "DERMS", "Grid flexibility", "Forecasting", "Real-time control", "Energy markets"],
  },

  {
    ref: "ENG-014",
    slug: "battery-passport-traceability",
    title: "Battery passport and second-life traceability",
    tagline: "A cell's whole life on record, from mine to second-life rack, because regulation now asks.",
    practice: "engineering",
    recordClass: "completed",
    industry: "Energy & circular economy",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Digital battery passport rules require a verifiable record of material origin, carbon footprint, state of health and end-of-life handling — across a supply chain where each participant considers their own data commercially sensitive and none of them trusts a shared database owned by another.",
    approach:
      "Hold claims, not raw data. Each participant publishes signed, scoped attestations about the batteries they handled; the passport is an assembled view of those attestations, and selective disclosure lets a regulator see what it is entitled to without exposing a supplier's cost structure to a competitor. State of health is a continuously updated attestation from telemetry rather than a certificate issued once at manufacture.",
    phases: [
      {
        name: "Identity and claim model",
        detail:
          "Define the battery identity hierarchy — cell, module, pack — and the attestation schema per lifecycle stage, so a claim is always attributable to an issuer and a scope.",
        artefacts: ["Identity hierarchy", "Attestation schemas", "Issuer registry"],
      },
      {
        name: "Supply-chain attestation intake",
        detail:
          "Signed claim submission from material suppliers, cell manufacturers, pack assemblers and OEMs, with verification of issuer authority and conflict detection where two issuers assert incompatible facts.",
        artefacts: ["Claim intake API", "Issuer authority model", "Conflict resolution rules"],
      },
      {
        name: "In-life telemetry and state of health",
        detail:
          "Battery management telemetry feeds a state-of-health model that publishes periodic attestations, giving a second-life buyer evidence rather than an assertion.",
        artefacts: ["Telemetry ingestion", "SoH model", "Periodic attestation job"],
      },
      {
        name: "Selective disclosure and regulatory reporting",
        detail:
          "Disclosure policies per audience — regulator, recycler, buyer, public — assembled into a passport view, with every disclosure logged.",
        artefacts: ["Disclosure policies", "Passport assembly", "Regulatory report generator"],
      },
    ],
    architecture: arch(
      [
        ["supp", "Suppliers & OEMs", 0, 0.14, "client"],
        ["reg", "Regulator", 0, 0.42, "client"],
        ["recyc", "Recycler / second life", 0, 0.68, "client"],
        ["pub", "Public lookup", 0, 0.92, "client"],
        ["gw", "Claim & query gateway", 1, 0.5, "edge", "Signature verification"],
        ["ident", "Battery identity service", 2, 0.16, "service", "Cell / module / pack"],
        ["claim", "Attestation service", 2, 0.44, "service", "Signed, scoped claims"],
        ["soh", "State-of-health model", 2, 0.72, "service"],
        ["disc", "Disclosure policy engine", 2, 0.94, "service"],
        ["store", "Claim store", 3, 0.3, "data", "Append-only"],
        ["tele", "Telemetry store", 3, 0.62, "data", "BMS time series"],
        ["bms", "Battery management systems", 4, 0.62, "external"],
        ["audit", "Disclosure log", 3, 0.88, "data"],
      ],
      [
        "supp>gw:signed claims",
        "reg>gw:scoped query",
        "recyc>gw",
        "pub>gw",
        "gw>ident",
        "gw>claim",
        "gw>disc",
        "claim>store",
        "ident>store",
        "bms~tele:telemetry",
        "tele>soh",
        "soh~claim:SoH attestation",
        "disc>store:filtered read",
        "disc~audit:every disclosure",
      ],
    ),
    stack: [
      { group: "Trust", items: ["Signed attestations", "Issuer authority registry", "Selective disclosure", "Append-only claim store"] },
      { group: "Data", items: ["BMS time-series telemetry", "State-of-health modelling", "Identity hierarchy"] },
      { group: "Compliance", items: ["Regulatory report generation", "Disclosure audit log", "Retention policy"] },
    ],
    integrations: ["Battery management systems", "Supplier ERP systems", "Regulatory reporting endpoints", "Recycler intake systems"],
    outcomes: [
      "A passport can be produced for any pack without any participant holding another's raw commercial data.",
      "Second-life valuation rests on measured state of health rather than a manufacture-time certificate.",
      "Every regulatory disclosure is logged and reproducible.",
    ],
    risks: [
      {
        risk: "A participant refuses to publish claims and breaks the chain.",
        mitigation: "The passport renders partial provenance explicitly as a gap attributed to an issuer, rather than silently omitting it.",
      },
      {
        risk: "Two issuers assert conflicting facts about the same pack.",
        mitigation: "Conflicts are surfaced as first-class records with issuer authority ranking, not resolved silently by last-write-wins.",
      },
      {
        risk: "Selective disclosure leaks commercially sensitive data through aggregation.",
        mitigation: "Disclosure policies are evaluated per audience with aggregation thresholds, and every disclosure is logged for review.",
      },
    ],
    tags: ["Digital product passport", "Traceability", "Circular economy", "Attestations", "Compliance"],
  },

  {
    ref: "ENG-015",
    slug: "carbon-mrv-esg-disclosure",
    title: "Carbon MRV and ESG disclosure platform",
    tagline: "Sustainability numbers that survive an auditor rather than a slide review.",
    practice: "engineering",
    recordClass: "completed",
    industry: "Climate & compliance",
    period: "2026",
    role: "Solutions architect — authored design",
    featured: true,
    problem:
      "Mandatory sustainability reporting turned ESG from a marketing exercise into an audited financial-grade disclosure. Most organisations assemble it in spreadsheets from systems that were never designed to be queried for emissions, and cannot answer the auditor's actual question: where did this number come from, and what would it be if one assumption changed.",
    approach:
      "Build it like a general ledger. Every emission figure is a posting with a source document, an emission factor version, a calculation method and a confidence grade. Restatement is a first-class operation, because factors and supplier data change after you have already published. The reporting layer renders disclosures per framework from the same ledger, so Scope 1, 2 and 3 numbers cannot drift between reports.",
    phases: [
      {
        name: "Emissions ledger and factor management",
        detail:
          "A double-entry style ledger of emission postings with versioned emission factors, so recalculating last year under a revised factor is a replay rather than a rebuild.",
        artefacts: ["Ledger schema", "Factor version registry", "Replay procedure"],
      },
      {
        name: "Source-system ingestion and evidence",
        detail:
          "Connectors into ERP, procurement, utility, fleet and travel systems, with every posting carrying a link to its source document and a confidence grade reflecting whether it came from a meter, an invoice or an average.",
        artefacts: ["Connector set", "Evidence linkage", "Confidence grading scheme"],
      },
      {
        name: "Scope 3 supplier data collection",
        detail:
          "Supplier questionnaires and data exchange with graded fallback — primary supplier data, then sector average, then spend-based — and the grade travels with the number into the report.",
        artefacts: ["Supplier portal", "Fallback hierarchy", "Data quality scoring"],
      },
      {
        name: "Disclosure generation, assurance and restatement",
        detail:
          "Framework-specific report rendering from one ledger, an assurance workspace where an auditor can trace any figure to source, and a controlled restatement workflow that preserves what was previously published.",
        artefacts: ["Disclosure templates", "Assurance trace view", "Restatement workflow"],
      },
    ],
    architecture: arch(
      [
        ["sust", "Sustainability team", 0, 0.14, "client"],
        ["fin", "Finance & audit", 0, 0.4, "client"],
        ["supp", "Suppliers", 0, 0.66, "client"],
        ["board", "Board & investors", 0, 0.92, "client"],
        ["gw", "Platform gateway", 1, 0.45, "edge"],
        ["ing", "Ingestion & connectors", 2, 0.14, "service"],
        ["calc", "Calculation engine", 2, 0.4, "service", "Factor-versioned"],
        ["s3", "Scope 3 collection", 2, 0.66, "service", "Graded fallback"],
        ["disc", "Disclosure renderer", 2, 0.92, "service", "Per framework"],
        ["ledger", "Emissions ledger", 3, 0.35, "data", "Postings + evidence links"],
        ["fact", "Factor registry", 3, 0.62, "data", "Versioned"],
        ["evid", "Evidence store", 3, 0.86, "data", "Source documents"],
        ["erp", "ERP / procurement / utility / fleet", 4, 0.2, "external"],
        ["assure", "Assurance workspace", 4, 0.75, "ops"],
      ],
      [
        "sust>gw",
        "fin>gw",
        "supp>gw",
        "board>gw",
        "erp>ing:source data",
        "gw>ing",
        "gw>s3",
        "ing>calc",
        "s3>calc",
        "fact>calc:versioned factors",
        "calc>ledger:postings",
        "ing>evid",
        "ledger>disc",
        "evid>assure",
        "ledger>assure:trace to source",
        "disc>board",
      ],
    ),
    stack: [
      { group: "Core", items: ["Emissions posting ledger", "Versioned factor registry", "Deterministic recalculation", "Restatement workflow"] },
      { group: "Ingestion", items: ["ERP and procurement connectors", "Utility and fleet feeds", "Supplier data exchange"] },
      { group: "Assurance", items: ["Evidence linkage", "Confidence grading", "Auditor trace view"] },
      { group: "Reporting", items: ["Framework-specific renderers", "Scope 1/2/3 consistency", "Investor disclosure"] },
    ],
    integrations: ["ERP", "Procurement", "Utility meters", "Fleet telematics", "Travel systems", "Supplier portals"],
    outcomes: [
      "Any published figure traces to a source document, a factor version and a calculation method.",
      "A revised emission factor triggers a replay, not a rebuild, with prior publications preserved.",
      "Data quality is disclosed alongside the number rather than hidden behind it.",
    ],
    risks: [
      {
        risk: "Scope 3 is dominated by low-quality spend-based estimates.",
        mitigation: "A graded fallback hierarchy makes quality explicit per line, and the report shows the mix rather than a single undifferentiated total.",
      },
      {
        risk: "Restating a published figure damages credibility.",
        mitigation: "Restatement is a controlled, versioned workflow that shows the prior figure, the trigger and the delta.",
      },
      {
        risk: "Source systems change and silently break a posting.",
        mitigation: "Connectors assert schema contracts; a broken contract fails the ingestion rather than posting a wrong number.",
      },
    ],
    tags: ["ESG", "Carbon accounting", "Audit", "Data lineage", "Compliance", "Reporting"],
  },

  {
    ref: "ENG-016",
    slug: "green-hydrogen-plant-operations",
    title: "Green hydrogen plant operations platform",
    tagline: "Running electrolysers against a power price that changes every half hour.",
    practice: "engineering",
    recordClass: "completed",
    industry: "Energy",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "A hydrogen plant's margin is the gap between a volatile electricity price and a contracted offtake obligation. Electrolyser stacks degrade faster under aggressive cycling, certification requires proving the electricity was genuinely renewable at the hour of production, and the offtake contract does not care about any of that.",
    approach:
      "Model the plant as a constrained optimisation that runs continuously, not a control system with a setpoint. Production scheduling weighs power price, stack degradation cost, storage state and offtake obligation across a rolling horizon. Certification evidence — hourly matching of renewable generation to consumption — is captured as the plant runs, because retrospective matching is where certification schemes fail audits.",
    phases: [
      {
        name: "Plant model and constraint definition",
        detail:
          "Digital model of electrolyser stacks, compression, storage and dispatch with ramp limits, efficiency curves and degradation cost per cycling pattern.",
        artefacts: ["Plant model", "Degradation cost function", "Constraint set"],
      },
      {
        name: "Rolling-horizon production optimiser",
        detail:
          "Optimises production schedule over a rolling horizon against day-ahead and intraday power prices, storage state and offtake commitments, re-solving as prices and plant state move.",
        artefacts: ["Optimiser", "Horizon and re-solve policy", "Commitment tracker"],
      },
      {
        name: "Hourly certification evidence",
        detail:
          "Time-matched capture of renewable generation against electrolyser consumption at hourly granularity, with guarantee-of-origin references held as immutable evidence.",
        artefacts: ["Hourly matching engine", "GO reference ledger", "Certification report"],
      },
      {
        name: "Offtake, logistics and SCADA integration",
        detail:
          "Integration to plant SCADA for actuals and safety interlocks, offtake nomination handling, and logistics scheduling for tube trailers or pipeline injection.",
        artefacts: ["SCADA interface", "Nomination workflow", "Logistics schedule"],
      },
    ],
    architecture: arch(
      [
        ["ctrl", "Control room", 0, 0.2, "client"],
        ["comm", "Commercial desk", 0, 0.55, "client"],
        ["offt", "Offtaker portal", 0, 0.85, "client"],
        ["gw", "Platform gateway", 1, 0.5, "edge"],
        ["opt", "Production optimiser", 2, 0.18, "service", "Rolling horizon"],
        ["deg", "Degradation model", 2, 0.42, "service"],
        ["cert", "Certification engine", 2, 0.68, "service", "Hourly matching"],
        ["log", "Logistics & nomination", 2, 0.92, "service"],
        ["hist", "Plant historian", 3, 0.3, "data", "Time series"],
        ["evid", "Certification evidence", 3, 0.62, "data", "Immutable"],
        ["scada", "SCADA / electrolysers", 4, 0.25, "external"],
        ["mkt", "Power markets", 4, 0.6, "external", "Day-ahead and intraday"],
        ["go", "Guarantees of origin", 4, 0.88, "external"],
      ],
      [
        "ctrl>gw",
        "comm>gw",
        "offt>gw",
        "scada~hist:plant actuals",
        "mkt~opt:price curves",
        "hist>deg",
        "deg>opt:cycling cost",
        "opt>scada:setpoints",
        "hist>cert",
        "go>cert:GO references",
        "cert>evid",
        "opt>log:production plan",
        "log>offt",
      ],
    ),
    stack: [
      { group: "Optimisation", items: ["Rolling-horizon solver", "Degradation cost modelling", "Storage state tracking"] },
      { group: "Industrial", items: ["SCADA integration", "Plant historian", "Safety interlock respect"] },
      { group: "Certification", items: ["Hourly time-matching", "Guarantee-of-origin ledger", "Immutable evidence"] },
      { group: "Commercial", items: ["Offtake nomination", "Logistics scheduling", "Market price intake"] },
    ],
    integrations: ["Plant SCADA", "Day-ahead and intraday power markets", "Guarantee-of-origin registries", "Offtaker systems"],
    outcomes: [
      "Production schedules account for stack degradation as a cost rather than ignoring it until replacement.",
      "Hourly renewable matching evidence exists at the moment of production, not reconstructed at certification.",
      "Offtake obligations are visible to the optimiser, so commercial commitments constrain the schedule directly.",
    ],
    risks: [
      {
        risk: "Aggressive price-following destroys stack life.",
        mitigation: "Degradation enters the objective function as a priced constraint, so cycling is traded against margin explicitly.",
      },
      {
        risk: "Certification audit rejects retrospective matching.",
        mitigation: "Hourly matching is captured live with GO references held immutably at the time of production.",
      },
      {
        risk: "Optimiser issues a setpoint the plant cannot safely accept.",
        mitigation: "SCADA safety interlocks are authoritative; the optimiser proposes and the plant control layer disposes.",
      },
    ],
    tags: ["Hydrogen", "Optimisation", "SCADA", "Certification", "Energy markets"],
  },

  {
    ref: "ENG-017",
    slug: "offshore-wind-operations-maintenance",
    title: "Offshore wind O&M planning platform",
    tagline: "Scheduling technicians against weather windows that close without asking.",
    practice: "engineering",
    recordClass: "completed",
    industry: "Energy",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "An offshore turbine fault costs lost generation plus a vessel day, and vessel days are only available when the sea state allows. Planners juggle weather forecasts, vessel availability, technician certifications, spare parts and permit-to-work rules — usually in a spreadsheet, usually the night before, usually wrong by morning.",
    approach:
      "Make the schedule a continuously re-solved plan rather than a document. Work orders carry their real constraints — required certifications, parts, access method, weather limits — and a scheduler re-optimises as forecasts update, ranking interventions by lost-generation value. Technician safety constraints such as permit-to-work and certification validity are hard constraints the optimiser cannot trade away.",
    phases: [
      {
        name: "Asset, fault and work-order model",
        detail:
          "Turbine asset hierarchy with condition monitoring intake, fault classification, and work orders carrying certification, parts, access and weather-limit constraints.",
        artefacts: ["Asset hierarchy", "Fault taxonomy", "Work-order constraint schema"],
      },
      {
        name: "Weather window and vessel modelling",
        detail:
          "Ingest forecast ensembles, derive accessibility windows per access method with confidence, and model vessel capability, transit and crew-transfer limits.",
        artefacts: ["Accessibility window model", "Vessel capability registry", "Forecast confidence handling"],
      },
      {
        name: "Value-ranked scheduling optimiser",
        detail:
          "Re-solves the campaign plan as forecasts and fault states change, ranking by lost-generation value against intervention cost, with safety and certification as hard constraints.",
        artefacts: ["Scheduling optimiser", "Value model", "Hard-constraint set"],
      },
      {
        name: "Field execution and evidence",
        detail:
          "Offline-capable technician application for permit-to-work, task completion and parts consumption, syncing on return to connectivity, with completion evidence feeding the asset record.",
        artefacts: ["Offline field app", "Permit-to-work workflow", "Completion evidence capture"],
      },
    ],
    architecture: arch(
      [
        ["plan", "O&M planner", 0, 0.18, "client"],
        ["tech", "Technician app", 0, 0.5, "client", "Offline-capable"],
        ["mgmt", "Asset management", 0, 0.82, "client"],
        ["gw", "Platform gateway", 1, 0.5, "edge", "Sync on reconnect"],
        ["sched", "Scheduling optimiser", 2, 0.16, "service"],
        ["weather", "Accessibility windows", 2, 0.4, "service"],
        ["wo", "Work order service", 2, 0.64, "service"],
        ["perm", "Permit-to-work", 2, 0.9, "service", "Hard safety gate"],
        ["asset", "Asset & condition store", 3, 0.3, "data"],
        ["vessel", "Vessel & crew registry", 3, 0.6, "data", "Certifications, capability"],
        ["cms", "Condition monitoring / SCADA", 4, 0.25, "external"],
        ["met", "Weather forecast ensembles", 4, 0.6, "external"],
        ["erp", "Parts & ERP", 4, 0.88, "external"],
      ],
      [
        "plan>gw",
        "tech>gw:sync",
        "mgmt>gw",
        "cms~asset:condition data",
        "met>weather:forecast ensembles",
        "weather>sched:windows",
        "asset>sched:lost generation value",
        "vessel>sched:capability",
        "erp>wo:parts availability",
        "wo>sched",
        "sched>wo:campaign plan",
        "perm>tech:gate",
        "tech>asset:completion evidence",
      ],
    ),
    stack: [
      { group: "Optimisation", items: ["Constraint-based scheduler", "Lost-generation value model", "Continuous re-solve"] },
      { group: "Field", items: ["Offline-first mobile", "Conflict-aware sync", "Permit-to-work gating"] },
      { group: "Data", items: ["Condition monitoring intake", "Forecast ensemble handling", "Asset and certification registries"] },
    ],
    integrations: ["Turbine SCADA and condition monitoring", "Weather forecast providers", "Vessel management", "Parts and ERP"],
    outcomes: [
      "The plan updates itself when the forecast moves, instead of being rebuilt overnight.",
      "Interventions are ranked by lost generation value, so the most expensive fault is not waiting behind the nearest one.",
      "Safety and certification constraints cannot be optimised away.",
    ],
    risks: [
      {
        risk: "Forecast error strands a crew offshore.",
        mitigation: "Accessibility windows carry confidence and are sized with a return-margin buffer; marginal windows require planner confirmation.",
      },
      {
        risk: "Field app loses work during long offline periods.",
        mitigation: "Offline-first storage with conflict-aware sync and server-side reconciliation on reconnect.",
      },
      {
        risk: "The optimiser produces a plan the crew will not follow.",
        mitigation: "Planners can pin and veto interventions; the optimiser re-solves around human decisions rather than overriding them.",
      },
    ],
    tags: ["Offshore wind", "Scheduling", "Offline-first", "Condition monitoring", "Safety"],
  },

  {
    ref: "ENG-018",
    slug: "smart-water-utility-platform",
    title: "Smart water utility and leakage reduction",
    tagline: "Finding the leak before the street does.",
    practice: "engineering",
    recordClass: "completed",
    industry: "Utilities",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Utilities lose a large share of treated water before it reaches a customer, and most of it leaks quietly from places nobody is looking. Detection relies on pressure anomalies in a network with sparse sensors, old assets and no reliable as-built map, while regulators increasingly set binding leakage targets.",
    approach:
      "Treat the network as a graph with district metered areas as the unit of accounting. Night-flow analysis per district localises loss, acoustic and pressure sensors narrow it, and a hydraulic model constrained by observed data proposes the likely segment. Field confirmation feeds back into the model so localisation improves with every dig rather than resetting.",
    phases: [
      {
        name: "Network graph and district metering",
        detail:
          "Build the network as a connected graph with district metered areas, reconciling as-built records against observed hydraulic behaviour and flagging where the map and the water disagree.",
        artefacts: ["Network graph", "DMA definitions", "Map-reality discrepancy register"],
      },
      {
        name: "Telemetry ingestion and night-flow analytics",
        detail:
          "Ingest flow, pressure and acoustic telemetry at scale, compute minimum night flow per district, and detect step changes that indicate a new burst against seasonal baselines.",
        artefacts: ["Ingestion pipeline", "Night-flow baselines", "Burst detection"],
      },
      {
        name: "Hydraulic-model-assisted localisation",
        detail:
          "Run a calibrated hydraulic model constrained by live observations to rank candidate leak segments, producing a dig list with confidence rather than a district-level alert.",
        artefacts: ["Calibrated hydraulic model", "Candidate ranking", "Dig list"],
      },
      {
        name: "Field workflow and feedback loop",
        detail:
          "Dispatch, confirm and record outcomes in the field, feeding confirmed and false-positive results back into calibration so ranking improves over time.",
        artefacts: ["Field dispatch workflow", "Outcome capture", "Model feedback loop"],
      },
    ],
    architecture: arch(
      [
        ["ctrl", "Network control", 0, 0.2, "client"],
        ["field", "Field crews", 0, 0.55, "client"],
        ["reg", "Regulatory reporting", 0, 0.86, "client"],
        ["gw", "Platform gateway", 1, 0.5, "edge"],
        ["ing", "Telemetry ingestion", 2, 0.14, "service", "Flow, pressure, acoustic"],
        ["night", "Night-flow analytics", 2, 0.38, "service"],
        ["hyd", "Hydraulic model", 2, 0.64, "service", "Observation-constrained"],
        ["disp", "Dispatch & outcomes", 2, 0.9, "service"],
        ["graph", "Network graph", 3, 0.3, "data", "DMAs, assets, topology"],
        ["tsdb", "Telemetry store", 3, 0.62, "data"],
        ["sens", "Field sensors & meters", 4, 0.3, "external"],
        ["gis", "GIS / as-built records", 4, 0.68, "external"],
      ],
      [
        "ctrl>gw",
        "field>gw",
        "reg>gw",
        "sens~ing:telemetry",
        "gis>graph:as-built",
        "ing>tsdb",
        "tsdb>night",
        "graph>hyd",
        "tsdb>hyd:observations",
        "night>hyd:district signal",
        "hyd>disp:ranked dig list",
        "disp>field",
        "field>hyd:confirmed outcomes",
      ],
    ),
    stack: [
      { group: "Analytics", items: ["Minimum night flow", "Seasonal baselining", "Burst step detection", "Hydraulic calibration"] },
      { group: "Data", items: ["High-volume time series", "Network graph", "GIS reconciliation"] },
      { group: "Field", items: ["Dispatch workflow", "Outcome capture", "Closed feedback loop"] },
    ],
    integrations: ["Field sensors and smart meters", "GIS and as-built records", "SCADA", "Regulatory reporting"],
    outcomes: [
      "Leak localisation produces a ranked segment list with confidence instead of a district-wide alert.",
      "Every dig — successful or not — improves the next ranking.",
      "Discrepancies between the asset map and hydraulic reality are recorded rather than ignored.",
    ],
    risks: [
      {
        risk: "The as-built network map is wrong.",
        mitigation: "Map-reality discrepancies are a tracked register; the hydraulic model is calibrated against observation, not the map alone.",
      },
      {
        risk: "False positives erode field-crew trust.",
        mitigation: "Confidence is shown with every candidate and false positives feed back into calibration, so precision is measured and visible.",
      },
      {
        risk: "Sensor coverage is too sparse for localisation.",
        mitigation: "The platform recommends sensor placement by marginal information gain, making coverage investment a ranked decision.",
      },
    ],
    tags: ["Water", "IoT", "Time series", "Hydraulic modelling", "Field operations"],
  },

  {
    ref: "ENG-019",
    slug: "grid-scale-battery-trading-dispatch",
    title: "Grid-scale battery trading and dispatch",
    tagline: "One asset, several revenue streams, and a state of charge that can only be spent once.",
    practice: "engineering",
    recordClass: "completed",
    industry: "Energy markets",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "A grid battery can earn from frequency response, wholesale arbitrage, capacity obligations and balancing — but each commitment consumes the same finite state of charge, and the markets clear at different times with different penalties. Stacking revenue without over-committing the asset is the entire business.",
    approach:
      "Hold one authoritative state-of-charge plan that every market strategy must reserve against. Commitments are made through a reservation ledger, so a frequency-response obligation physically blocks the energy that an arbitrage trade would otherwise sell. Degradation is priced into every decision, and the dispatch layer enforces the plan against the battery management system with hard limits the trading layer cannot override.",
    phases: [
      {
        name: "Asset model and degradation pricing",
        detail:
          "Model round-trip efficiency, power and energy limits, temperature derating and cycle-based degradation cost so every traded megawatt-hour carries its true wear cost.",
        artefacts: ["Asset model", "Degradation cost curve", "Derating rules"],
      },
      {
        name: "State-of-charge reservation ledger",
        detail:
          "A single ledger where every market commitment reserves energy and power envelopes over time, making over-commitment structurally impossible rather than policy-prevented.",
        artefacts: ["Reservation schema", "Conflict rejection rules", "Envelope visualisation"],
      },
      {
        name: "Multi-market strategy and bidding",
        detail:
          "Strategy modules per market propose bids against available unreserved capacity, with a co-optimisation step ranking stacked combinations by expected value net of degradation and penalty risk.",
        artefacts: ["Strategy modules", "Co-optimisation", "Penalty risk model"],
      },
      {
        name: "Dispatch enforcement and settlement",
        detail:
          "Real-time dispatch to the BMS with hard safety and warranty limits, live delivery measurement, and settlement reconciliation against market statements.",
        artefacts: ["Dispatch controller", "Warranty limit enforcement", "Settlement reconciliation"],
      },
    ],
    architecture: arch(
      [
        ["trader", "Trading desk", 0, 0.22, "client"],
        ["ops", "Asset operations", 0, 0.58, "client"],
        ["fin", "Settlement & finance", 0, 0.88, "client"],
        ["gw", "Platform gateway", 1, 0.5, "edge"],
        ["strat", "Market strategies", 2, 0.15, "service", "FR, arbitrage, capacity, balancing"],
        ["coopt", "Co-optimiser", 2, 0.4, "service", "Stacked value ranking"],
        ["res", "Reservation ledger", 2, 0.66, "service", "Single source of SoC truth"],
        ["disp", "Dispatch controller", 2, 0.92, "service", "Hard warranty limits"],
        ["deg", "Degradation model", 3, 0.25, "service"],
        ["tsdb", "Telemetry & SoC history", 3, 0.58, "data"],
        ["set", "Settlement store", 3, 0.86, "data"],
        ["mkts", "Markets", 4, 0.3, "external", "FR, wholesale, capacity"],
        ["bms", "Battery management system", 4, 0.72, "external"],
      ],
      [
        "trader>gw",
        "ops>gw",
        "fin>gw",
        "strat>coopt:candidate bids",
        "deg>coopt:wear cost",
        "res>coopt:available envelope",
        "coopt>mkts:bids",
        "mkts~res:accepted commitments",
        "res>disp:plan",
        "disp>bms:setpoints",
        "bms~tsdb:actuals",
        "tsdb>deg",
        "tsdb>set",
        "mkts~set:statements",
      ],
    ),
    stack: [
      { group: "Trading", items: ["Multi-market strategy modules", "Co-optimisation", "Penalty risk modelling"] },
      { group: "Control", items: ["Reservation ledger", "Dispatch controller", "Warranty limit enforcement"] },
      { group: "Data", items: ["SoC and telemetry time series", "Degradation modelling", "Settlement reconciliation"] },
    ],
    integrations: ["Frequency response, wholesale and capacity markets", "Battery management system", "Metering and settlement"],
    outcomes: [
      "Over-commitment is structurally impossible because every market reserves against one ledger.",
      "Degradation is priced into each trade rather than discovered at warranty review.",
      "Dispatch enforces warranty limits regardless of what the trading layer committed.",
    ],
    risks: [
      {
        risk: "Two markets clear simultaneously against the same capacity.",
        mitigation: "Reservations are taken at bid time, not at acceptance, and conflicting reservations are rejected rather than queued.",
      },
      {
        risk: "Warranty is voided by aggressive cycling.",
        mitigation: "Warranty envelopes are hard constraints in the dispatch layer, below and independent of trading logic.",
      },
      {
        risk: "A market rule change invalidates a strategy silently.",
        mitigation: "Strategies are versioned modules with rule assumptions declared explicitly and tested against market notices.",
      },
    ],
    tags: ["Energy trading", "BESS", "Co-optimisation", "Real-time dispatch", "Settlement"],
  },
];
