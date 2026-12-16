import { arch } from "../arch";
import type { ProjectRecord } from "../types";

/** Solution architectures — supply chain, mobility and industrial systems. */
export const engIndustry: ProjectRecord[] = [
  {
    ref: "ENG-020",
    slug: "pharma-cold-chain-serialisation",
    title: "Pharma cold chain and serialisation platform",
    tagline: "Proving a vaccine stayed cold across four custodians and two borders.",
    practice: "engineering",
    recordClass: "completed",
    industry: "Pharma & life sciences",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Temperature-sensitive medicine changes hands several times, and each handover is where both the cold chain and the evidence break. Serialisation law requires unit-level traceability for verification at dispensing, while quality requires a continuous temperature record — and the two systems are usually unrelated, so a product can be serially valid and thermally ruined.",
    approach:
      "Bind the serial number and the thermal record to the same custody event. Every transfer is a signed handover that carries the sensor excursion history for the period the sender held the goods, so accountability is attributable rather than collective. Stability budget is tracked cumulatively — a shipment is not pass/fail per leg but has a remaining mean-kinetic-temperature allowance that each leg consumes.",
    phases: [
      {
        name: "Serialisation and identity",
        detail:
          "Unit, case and pallet identity with aggregation and disaggregation events, supporting regulatory verification at dispense and commissioning at pack.",
        artefacts: ["Identity and aggregation model", "Commissioning workflow", "Verification API"],
      },
      {
        name: "Custody handover protocol",
        detail:
          "Signed handover events between custodians carrying the excursion record for that custody period, so disputes resolve against evidence rather than assertion.",
        artefacts: ["Handover event schema", "Custodian registry", "Dispute procedure"],
      },
      {
        name: "Cumulative stability budget",
        detail:
          "Mean kinetic temperature accounting against product-specific stability data, consuming a remaining allowance per leg rather than evaluating each leg independently.",
        artefacts: ["Stability budget model", "Excursion scoring", "Disposition rules"],
      },
      {
        name: "Exception handling and regulatory reporting",
        detail:
          "Quarantine workflow on budget breach with quality review, plus regulatory reporting and verification endpoints for dispensers.",
        artefacts: ["Quarantine workflow", "QA review queue", "Regulatory reports"],
      },
    ],
    architecture: arch(
      [
        ["mfg", "Manufacturer", 0, 0.12, "client"],
        ["lsp", "Logistics providers", 0, 0.38, "client"],
        ["dist", "Distributor", 0, 0.62, "client"],
        ["disp", "Dispenser", 0, 0.88, "client"],
        ["gw", "Platform gateway", 1, 0.5, "edge", "Signature verification"],
        ["ser", "Serialisation service", 2, 0.16, "service"],
        ["cust", "Custody & handover", 2, 0.42, "service", "Signed transfers"],
        ["stab", "Stability budget engine", 2, 0.68, "service"],
        ["qa", "Quarantine & QA", 2, 0.92, "service"],
        ["ids", "Identity store", 3, 0.28, "data"],
        ["temp", "Excursion time series", 3, 0.58, "data"],
        ["evid", "Evidence ledger", 3, 0.84, "data", "Append-only"],
        ["iot", "Cold-chain loggers", 4, 0.45, "external"],
        ["reg", "Regulatory verification", 4, 0.8, "external"],
      ],
      [
        "mfg>gw",
        "lsp>gw",
        "dist>gw",
        "disp>gw:verify at dispense",
        "iot~temp:sensor data",
        "gw>ser",
        "gw>cust",
        "ser>ids",
        "cust>evid:signed handover",
        "temp>stab",
        "stab>cust:remaining budget",
        "stab~qa:budget breach",
        "qa>evid",
        "ser>reg",
      ],
    ),
    stack: [
      { group: "Traceability", items: ["Unit/case/pallet serialisation", "Aggregation events", "Signed custody handover", "Append-only evidence"] },
      { group: "Quality", items: ["Mean kinetic temperature", "Cumulative stability budget", "Quarantine workflow"] },
      { group: "Integration", items: ["Cold-chain logger ingestion", "Regulatory verification endpoints", "Distributor systems"] },
    ],
    integrations: ["Cold-chain data loggers", "Regulatory verification systems", "Manufacturer and distributor ERP", "Dispenser systems"],
    outcomes: [
      "Thermal accountability is attributable to the custodian who held the goods, not shared across the chain.",
      "Stability is tracked as a consumed budget rather than independent per-leg pass marks.",
      "Serial verification and thermal disposition answer from the same record.",
    ],
    risks: [
      { risk: "A custodian declines to sign a handover.", mitigation: "Unsigned handovers create an explicit chain gap attributed to that party rather than passing silently." },
      { risk: "Logger data arrives late or incomplete.", mitigation: "The budget engine treats missing data as a worst-case excursion until evidence replaces it." },
      { risk: "Serialisation and quality systems diverge.", mitigation: "One identity spine; disposition and verification read the same record." },
    ],
    tags: ["Cold chain", "Serialisation", "Traceability", "Pharma", "IoT", "Compliance"],
  },

  {
    ref: "ENG-021",
    slug: "port-call-optimisation",
    title: "Port call optimisation platform",
    tagline: "Ships burning fuel to arrive early and wait at anchor.",
    practice: "engineering",
    recordClass: "completed",
    industry: "Maritime & logistics",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "A vessel steams at full speed to make a berth slot that will not be free when it arrives, then sits at anchor burning fuel and emitting for days. The information needed to avoid this — berth availability, pilot and tug schedules, cargo readiness, terminal congestion — exists, but in separate organisations with no shared timeline and no incentive to publish.",
    approach:
      "Build a shared port-call timeline as a neutral data space. Each participant publishes the events they own with a confidence and a revision history; the platform does not ask anyone to surrender their system of record. A just-in-time arrival recommendation is derived from the consolidated timeline and pushed to the vessel as an advisory speed, with the fuel and emissions saving quantified so the commercial case is visible to whoever bears the cost.",
    phases: [
      {
        name: "Shared event model and data space",
        detail:
          "A standardised port-call event vocabulary — estimated and actual times for arrival, berthing, operations, departure — with per-publisher authority and revision history.",
        artefacts: ["Event vocabulary", "Publisher authority model", "Revision semantics"],
      },
      {
        name: "Timeline consolidation and confidence",
        detail:
          "Reconcile competing estimates into a consolidated timeline with confidence, surfacing disagreement between participants rather than averaging it away.",
        artefacts: ["Consolidation engine", "Confidence model", "Disagreement surfacing"],
      },
      {
        name: "Just-in-time arrival advisory",
        detail:
          "Derive a recommended arrival window and advisory speed, with fuel and emissions saving quantified per recommendation and attributed to the party that benefits.",
        artefacts: ["JIT advisory engine", "Fuel/emissions model", "Benefit attribution"],
      },
      {
        name: "Resource scheduling and exception handling",
        detail:
          "Pilot, tug and berth scheduling against the consolidated timeline, with cascade analysis when one slot moves so the knock-on effects are visible immediately.",
        artefacts: ["Resource scheduler", "Cascade analysis", "Exception workflow"],
      },
    ],
    architecture: arch(
      [
        ["vessel", "Vessel / operator", 0, 0.12, "client"],
        ["term", "Terminal", 0, 0.36, "client"],
        ["pilot", "Pilot & tug services", 0, 0.6, "client"],
        ["auth", "Port authority", 0, 0.86, "client"],
        ["gw", "Data space gateway", 1, 0.5, "edge", "Publisher authority checks"],
        ["cons", "Timeline consolidation", 2, 0.18, "service"],
        ["jit", "JIT arrival advisory", 2, 0.45, "service"],
        ["sched", "Resource scheduler", 2, 0.72, "service", "Berth, pilot, tug"],
        ["casc", "Cascade analysis", 2, 0.94, "service"],
        ["events", "Port call event store", 3, 0.35, "data", "Revisioned, attributed"],
        ["model", "Fuel & emissions model", 3, 0.68, "service"],
        ["ais", "AIS / vessel position", 4, 0.3, "external"],
        ["tos", "Terminal operating systems", 4, 0.68, "external"],
      ],
      [
        "vessel>gw",
        "term>gw",
        "pilot>gw",
        "auth>gw",
        "ais~events:positions",
        "tos~events:terminal state",
        "gw>events",
        "events>cons",
        "cons>jit",
        "model>jit:savings",
        "cons>sched",
        "sched>casc",
        "casc>auth:knock-on view",
        "jit>vessel:advisory speed",
      ],
    ),
    stack: [
      { group: "Data space", items: ["Standard event vocabulary", "Publisher authority", "Revision history", "Neutral consolidation"] },
      { group: "Optimisation", items: ["JIT arrival advisory", "Resource scheduling", "Cascade analysis"] },
      { group: "Integration", items: ["AIS position feeds", "Terminal operating systems", "Pilot and tug systems"] },
    ],
    integrations: ["AIS providers", "Terminal operating systems", "Pilotage and towage scheduling", "Port authority systems"],
    outcomes: [
      "A consolidated timeline exists without any participant giving up their own system of record.",
      "Disagreement between participants is visible rather than averaged into a false consensus.",
      "Fuel and emissions savings are quantified per advisory and attributed to the party that bears the cost.",
    ],
    risks: [
      { risk: "Participants publish optimistic estimates.", mitigation: "Publisher accuracy is scored historically and feeds the confidence weighting of their future estimates." },
      { risk: "A key participant refuses to join.", mitigation: "Timeline degrades gracefully with inferred estimates from AIS and historic patterns, clearly marked as inferred." },
      { risk: "Advisory conflicts with charter-party obligations.", mitigation: "Advisories are non-binding recommendations with the commercial trade-off shown, not instructions." },
    ],
    tags: ["Maritime", "Data space", "Optimisation", "Decarbonisation", "Logistics"],
  },

  {
    ref: "ENG-022",
    slug: "autonomous-freight-yard-orchestration",
    title: "Autonomous freight yard orchestration",
    tagline: "Mixing driverless yard tractors with human drivers who do not read protocol specs.",
    practice: "engineering",
    recordClass: "completed",
    industry: "Logistics & automation",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Yard automation fails at the mixed-traffic boundary. Autonomous tractors can move trailers reliably in isolation, but a real yard has human-driven trucks, pedestrians, weather and a dock schedule that changes hourly. A system that stops every time a human does something unexpected is slower than the manual process it replaced.",
    approach:
      "Separate task allocation from motion safety. A yard orchestrator assigns moves against dock schedules and trailer state, while a safety layer independent of the orchestrator governs right-of-way in mixed zones with human traffic always holding priority. Degradation is designed: when the orchestrator is unavailable, the yard falls back to a manual mode that is operationally complete rather than a frozen fleet.",
    phases: [
      {
        name: "Yard digital model and zoning",
        detail:
          "Model the yard as zones with traffic rules — autonomous-only, mixed, human-only — plus dock doors, parking positions and trailer state, so every move has a legal path.",
        artefacts: ["Yard zone model", "Traffic rule set", "Trailer state machine"],
      },
      {
        name: "Task allocation and dock scheduling",
        detail:
          "Allocate moves against dock appointment schedules and detention risk, re-planning as appointments slip, with human-driven moves represented in the same plan.",
        artefacts: ["Task allocator", "Dock schedule integration", "Detention risk model"],
      },
      {
        name: "Mixed-traffic safety layer",
        detail:
          "An independent safety service governing right-of-way, zone occupancy and speed limits, with authority over the orchestrator and a conservative default when perception confidence drops.",
        artefacts: ["Safety authority spec", "Zone occupancy control", "Degradation policy"],
      },
      {
        name: "Fallback, telemetry and operations",
        detail:
          "Complete manual fallback mode, fleet telemetry and an operations console where a human can take any vehicle out of automation without stopping the yard.",
        artefacts: ["Manual fallback mode", "Fleet telemetry", "Operations console"],
      },
    ],
    architecture: arch(
      [
        ["ops", "Yard operations", 0, 0.18, "client"],
        ["drivers", "Human drivers", 0, 0.5, "client", "Mixed traffic"],
        ["dock", "Dock & warehouse", 0, 0.82, "client"],
        ["gw", "Platform gateway", 1, 0.42, "edge"],
        ["safety", "Safety authority", 1, 0.82, "ops", "Independent, overrides orchestrator"],
        ["orch", "Yard orchestrator", 2, 0.2, "service", "Task allocation"],
        ["sched", "Dock scheduling", 2, 0.48, "service"],
        ["fleet", "Fleet control", 2, 0.76, "service"],
        ["model", "Yard digital model", 3, 0.3, "data", "Zones, positions, trailers"],
        ["tele", "Fleet telemetry", 3, 0.64, "data"],
        ["av", "Autonomous tractors", 4, 0.4, "external"],
        ["wms", "WMS / TMS", 4, 0.75, "external"],
      ],
      [
        "ops>gw",
        "dock>gw",
        "wms~sched:appointments",
        "gw>orch",
        "gw>sched",
        "sched>orch",
        "model>orch",
        "orch>fleet:move tasks",
        "safety>fleet:right of way",
        "safety>orch:authority",
        "fleet>av:commands",
        "av~tele:state",
        "tele>safety",
        "drivers>safety:priority",
      ],
    ),
    stack: [
      { group: "Orchestration", items: ["Task allocation", "Dock appointment integration", "Detention risk modelling", "Continuous re-plan"] },
      { group: "Safety", items: ["Independent safety authority", "Zone occupancy control", "Conservative degradation", "Human priority"] },
      { group: "Operations", items: ["Complete manual fallback", "Fleet telemetry", "Per-vehicle manual takeover"] },
    ],
    integrations: ["Autonomous vehicle fleet APIs", "WMS and TMS", "Dock appointment scheduling", "Gate systems"],
    outcomes: [
      "Human traffic always holds priority, enforced by a layer the orchestrator cannot override.",
      "Loss of the orchestrator degrades to a complete manual mode rather than a stopped yard.",
      "Autonomous and human moves appear in one plan rather than two competing ones.",
    ],
    risks: [
      { risk: "Perception degrades in weather and the fleet halts.", mitigation: "Conservative degradation policy reduces speed and shrinks autonomous zones progressively rather than stopping outright." },
      { risk: "Orchestrator optimisation creates unsafe congestion.", mitigation: "Zone occupancy limits sit in the safety layer and are not negotiable by the allocator." },
      { risk: "Dock schedule changes invalidate in-flight moves.", mitigation: "Moves are re-planned continuously and a trailer in motion completes to a safe position before reallocation." },
    ],
    tags: ["Autonomy", "Safety-critical", "Logistics", "Fleet orchestration", "Mixed traffic"],
  },

  {
    ref: "ENG-023",
    slug: "digital-product-passport-circularity",
    title: "Digital product passport for circular economy",
    tagline: "Telling a recycler what is inside a product twelve years after it shipped.",
    practice: "engineering",
    recordClass: "completed",
    industry: "Manufacturing & circular economy",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Circularity regulation requires products to carry a durable record of composition, repairability and end-of-life handling. The manufacturer may not exist when the product is recycled, the bill of materials is commercially sensitive, and a QR code pointing at a company website is not a twelve-year guarantee of anything.",
    approach:
      "Design for the manufacturer's absence. The passport resolves through a persistent identifier with multiple resolvers, and the content is split into tiers — public repair and disposal information that must survive, and commercially sensitive composition data released under policy to authorised recyclers. Content is archived in a format that does not depend on the original issuer remaining online.",
    phases: [
      {
        name: "Persistent identity and resolution",
        detail:
          "Durable product identifiers resolvable through multiple independent resolvers, so a single company failure does not orphan the passport.",
        artefacts: ["Identifier scheme", "Resolver federation", "Failover resolution"],
      },
      {
        name: "Tiered content model",
        detail:
          "Public tier for repair, disassembly and disposal; restricted tier for substance composition released to authorised recyclers under policy; private tier for supplier commercial terms.",
        artefacts: ["Content tiers", "Authorisation model", "Release policies"],
      },
      {
        name: "Supply-chain composition intake",
        detail:
          "Suppliers contribute component declarations that roll up into product composition without exposing component-level cost or source to downstream parties.",
        artefacts: ["Declaration schema", "Roll-up rules", "Confidentiality boundaries"],
      },
      {
        name: "Long-term archival and recycler access",
        detail:
          "Archive snapshots in self-describing formats with integrity hashes, plus a recycler interface that answers the practical question — what is in it and how do I take it apart.",
        artefacts: ["Archival format", "Integrity verification", "Recycler interface"],
      },
    ],
    architecture: arch(
      [
        ["cons", "Consumer / repairer", 0, 0.14, "client"],
        ["recyc", "Authorised recycler", 0, 0.42, "client"],
        ["reg", "Regulator", 0, 0.68, "client"],
        ["supp", "Suppliers", 0, 0.92, "client"],
        ["res", "Resolver federation", 1, 0.3, "edge", "Multiple independent resolvers"],
        ["gw", "Passport gateway", 1, 0.72, "edge"],
        ["tier", "Tiered access policy", 2, 0.2, "service"],
        ["comp", "Composition roll-up", 2, 0.5, "service"],
        ["arch", "Archival service", 2, 0.8, "service", "Self-describing snapshots"],
        ["pass", "Passport store", 3, 0.3, "data"],
        ["decl", "Supplier declarations", 3, 0.62, "data", "Confidentiality-scoped"],
        ["cold", "Long-term archive", 3, 0.88, "data", "Integrity hashed"],
      ],
      [
        "cons>res:scan identifier",
        "recyc>res",
        "reg>gw",
        "supp>gw:declarations",
        "res>gw",
        "gw>tier",
        "tier>pass:scoped read",
        "gw>comp",
        "supp>decl",
        "decl>comp:roll-up",
        "comp>pass",
        "pass>arch",
        "arch>cold",
        "cold>res:fallback resolution",
      ],
    ),
    stack: [
      { group: "Identity", items: ["Persistent identifiers", "Federated resolution", "Failover resolvers"] },
      { group: "Access", items: ["Tiered content policy", "Recycler authorisation", "Confidentiality boundaries"] },
      { group: "Durability", items: ["Self-describing archival snapshots", "Integrity hashing", "Issuer-independent retrieval"] },
    ],
    integrations: ["Supplier PLM and material declaration systems", "Regulatory registries", "Recycler intake systems"],
    outcomes: [
      "A passport remains resolvable after the issuing manufacturer is gone.",
      "Composition data reaches recyclers without exposing supplier commercial terms.",
      "Repair and disassembly information is public by design rather than by request.",
    ],
    risks: [
      { risk: "The issuing company ceases trading.", mitigation: "Federated resolvers and issuer-independent archival snapshots keep the passport retrievable." },
      { risk: "Suppliers refuse to declare composition.", mitigation: "Declarations roll up without exposing component source or cost downstream; gaps are attributed rather than hidden." },
      { risk: "Archive formats become unreadable over a product lifetime.", mitigation: "Self-describing formats with schema embedded, plus periodic format migration with integrity verification." },
    ],
    tags: ["Circular economy", "Digital product passport", "Archival", "Regulation", "Supply chain"],
  },

  {
    ref: "ENG-024",
    slug: "semiconductor-fab-mes-integration",
    title: "Semiconductor fab MES integration layer",
    tagline: "Wafer-level genealogy across tools from vendors who disagree about everything.",
    practice: "engineering",
    recordClass: "completed",
    industry: "Semiconductors",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "A fab runs hundreds of process tools from different vendors across different equipment-interface generations. When yield drops on a lot, the question is which tool, which chamber, which recipe and which maintenance event — and answering it requires joining data that lives in tool controllers, the MES and a dozen engineering systems that never agreed on a lot identifier.",
    approach:
      "Normalise at the equipment boundary and keep genealogy as a first-class graph. An integration layer terminates SECS/GEM and newer interfaces, mapping every tool into one event vocabulary with chamber-level granularity. Wafer genealogy — which wafer saw which chamber under which recipe version — is recorded as a graph so a yield excursion becomes a traversal rather than an investigation.",
    phases: [
      {
        name: "Equipment interface normalisation",
        detail:
          "Terminate SECS/GEM and modern equipment interfaces at an integration layer that maps each tool into one internal event vocabulary with chamber-level resolution.",
        artefacts: ["Equipment adapter set", "Internal event vocabulary", "Per-tool conformance tests"],
      },
      {
        name: "Wafer genealogy graph",
        detail:
          "Record every process step as an edge between wafer, tool, chamber and recipe version, with timestamps, so lineage queries are a graph traversal.",
        artefacts: ["Genealogy graph model", "Lineage query API", "Recipe version registry"],
      },
      {
        name: "Fault detection and excursion response",
        detail:
          "Statistical process control on normalised tool data with automated lot hold on excursion, and a commonality analysis that ranks suspect tools and chambers against affected lots.",
        artefacts: ["SPC rule set", "Auto-hold workflow", "Commonality analysis"],
      },
      {
        name: "Engineering analysis and feedback",
        detail:
          "An analysis workspace joining genealogy, metrology and test results, with findings feeding back into recipe and maintenance decisions.",
        artefacts: ["Analysis workspace", "Metrology joins", "Maintenance feedback"],
      },
    ],
    architecture: arch(
      [
        ["eng", "Process engineers", 0, 0.18, "client"],
        ["fabops", "Fab operations", 0, 0.52, "client"],
        ["yield", "Yield analysis", 0, 0.85, "client"],
        ["eqi", "Equipment integration layer", 1, 0.75, "edge", "SECS/GEM + modern interfaces"],
        ["gw", "Platform gateway", 1, 0.3, "edge"],
        ["gene", "Genealogy service", 2, 0.16, "service", "Graph lineage"],
        ["spc", "SPC & fault detection", 2, 0.44, "service"],
        ["hold", "Lot hold & disposition", 2, 0.7, "service"],
        ["comm", "Commonality analysis", 2, 0.94, "service"],
        ["graph", "Genealogy graph store", 3, 0.3, "data"],
        ["ts", "Tool trace time series", 3, 0.62, "data", "High volume"],
        ["tools", "Process tools", 4, 0.6, "external", "Multi-vendor"],
        ["mes", "MES", 4, 0.25, "external"],
        ["metro", "Metrology & test", 4, 0.88, "external"],
      ],
      [
        "eng>gw",
        "fabops>gw",
        "yield>gw",
        "tools>eqi:SECS/GEM",
        "eqi~ts:trace data",
        "eqi~gene:process events",
        "mes~gene:lot movements",
        "gene>graph",
        "ts>spc",
        "spc~hold:excursion",
        "hold>mes:hold command",
        "graph>comm",
        "metro~comm:results",
        "comm>yield",
      ],
    ),
    stack: [
      { group: "Equipment", items: ["SECS/GEM termination", "Modern equipment interfaces", "Per-tool conformance testing"] },
      { group: "Data", items: ["Graph genealogy store", "High-volume trace time series", "Recipe version registry"] },
      { group: "Quality", items: ["Statistical process control", "Automated lot hold", "Commonality analysis"] },
    ],
    integrations: ["MES", "Process tool controllers", "Metrology and electrical test", "Maintenance management"],
    outcomes: [
      "Lineage questions are graph traversals rather than multi-day investigations.",
      "Tool vendor differences are absorbed at the integration layer, not inside analysis code.",
      "Excursions trigger automatic lot hold before more material is committed.",
    ],
    risks: [
      { risk: "Trace data volume overwhelms storage and query.", mitigation: "Tiered retention — full resolution hot for the investigation window, summarised thereafter, with raw recall on demand." },
      { risk: "A tool reports chamber data inconsistently after a firmware change.", mitigation: "Per-tool conformance tests run against the adapter before firmware is accepted into production." },
      { risk: "Automated holds stop the line on false positives.", mitigation: "Hold rules are tiered by confidence, with low-confidence signals raising review rather than stopping material." },
    ],
    tags: ["Semiconductors", "MES", "SECS/GEM", "Graph data", "SPC", "Industrial integration"],
  },

  {
    ref: "ENG-025",
    slug: "warehouse-robotics-fleet-orchestration",
    title: "Warehouse robotics fleet orchestration",
    tagline: "Three robot vendors, one floor, and a peak season that does not negotiate.",
    practice: "engineering",
    recordClass: "completed",
    industry: "Logistics & automation",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Warehouses buy robots incrementally, so a mature site runs several vendor fleets that each assume they own the floor. Each has its own traffic management and none will yield to another, which means either physically segregating them — wasting space — or accepting deadlocks at peak.",
    approach:
      "Introduce a vendor-neutral orchestration layer that owns floor allocation and task assignment while leaving motion planning to each vendor. Shared space is leased: a fleet must hold a lease on a zone to enter it, and leases are granted by one authority. Task allocation optimises across all fleets against the order wave, so a vendor's idle robot can serve work its own scheduler never saw.",
    phases: [
      {
        name: "Vendor abstraction and capability model",
        detail:
          "One internal model of robot capability, state and task semantics, with adapters per vendor API, so orchestration logic never encodes a vendor specific.",
        artefacts: ["Capability model", "Vendor adapters", "Task semantics mapping"],
      },
      {
        name: "Floor zoning and lease authority",
        detail:
          "Divide the floor into zones with a single lease authority; a fleet must hold a lease to enter, and deadlock is prevented by ordered acquisition rather than resolved after the fact.",
        artefacts: ["Zone map", "Lease protocol", "Deadlock prevention rules"],
      },
      {
        name: "Cross-fleet task allocation",
        detail:
          "Allocate work from the order wave across all fleets by capability, position and congestion, with continuous re-allocation as the wave progresses.",
        artefacts: ["Allocation engine", "Wave integration", "Congestion model"],
      },
      {
        name: "Peak operations and degradation",
        detail:
          "Surge behaviour, manual override zones for human picking, and graceful degradation to per-vendor autonomy if orchestration is lost.",
        artefacts: ["Surge policy", "Human zone handling", "Degradation mode"],
      },
    ],
    architecture: arch(
      [
        ["wms", "WMS / order wave", 0, 0.2, "external"],
        ["ops", "Warehouse operations", 0, 0.55, "client"],
        ["pickers", "Human pickers", 0, 0.86, "client"],
        ["gw", "Orchestration gateway", 1, 0.45, "edge"],
        ["alloc", "Task allocation", 2, 0.18, "service", "Cross-fleet"],
        ["lease", "Zone lease authority", 2, 0.48, "service", "Single authority"],
        ["cap", "Capability registry", 2, 0.76, "service"],
        ["adapt", "Vendor adapters", 3, 0.5, "edge", "Per-fleet APIs"],
        ["floor", "Floor model", 3, 0.2, "data", "Zones, congestion"],
        ["state", "Fleet state store", 3, 0.8, "data"],
        ["f1", "Fleet A", 4, 0.25, "external"],
        ["f2", "Fleet B", 4, 0.5, "external"],
        ["f3", "Fleet C", 4, 0.75, "external"],
      ],
      [
        "wms~gw:order wave",
        "ops>gw",
        "gw>alloc",
        "gw>lease",
        "cap>alloc",
        "floor>lease",
        "floor>alloc:congestion",
        "alloc>adapt:tasks",
        "lease>adapt:zone grants",
        "adapt>f1",
        "adapt>f2",
        "adapt>f3",
        "f1~state",
        "f2~state",
        "f3~state",
        "state>alloc",
        "pickers>lease:human zones",
      ],
    ),
    stack: [
      { group: "Orchestration", items: ["Cross-fleet task allocation", "Zone lease protocol", "Ordered acquisition deadlock prevention"] },
      { group: "Abstraction", items: ["Vendor-neutral capability model", "Per-vendor adapters", "Task semantics mapping"] },
      { group: "Operations", items: ["Surge policy", "Human picking zones", "Per-vendor degradation mode"] },
    ],
    integrations: ["WMS order waves", "Robot vendor fleet APIs", "Conveyance and sortation", "Labour management"],
    outcomes: [
      "Mixed vendor fleets share floor space without physical segregation.",
      "Deadlocks are prevented by lease ordering rather than detected and recovered.",
      "Idle capacity in one fleet serves work that another fleet's scheduler could not see.",
    ],
    risks: [
      { risk: "A vendor API does not expose enough state for safe leasing.", mitigation: "Capability model declares minimum state requirements; fleets that cannot meet them operate in a dedicated zone." },
      { risk: "Loss of the orchestrator stops all fleets.", mitigation: "Degradation returns each fleet to vendor autonomy within pre-agreed static zones." },
      { risk: "Humans and robots contend for the same aisle at peak.", mitigation: "Human zones hold priority leases that the allocator cannot pre-empt." },
    ],
    tags: ["Robotics", "Fleet orchestration", "Warehouse", "Multi-vendor", "Concurrency"],
  },

  {
    ref: "ENG-026",
    slug: "drone-operations-utm",
    title: "Drone operations and traffic management",
    tagline: "Flying beyond visual line of sight without asking a human to watch every aircraft.",
    practice: "engineering",
    recordClass: "completed",
    industry: "Aviation & inspection",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Commercial drone operations only become economic beyond visual line of sight, and that is exactly where regulation demands provable airspace deconfliction, geofencing, contingency planning and flight-by-flight evidence. One pilot per aircraft destroys the business case; no pilot requires a system a regulator will accept.",
    approach:
      "Make the flight authorisation a contract the system can enforce. Every mission is planned against airspace constraints, weather minima and contingency landing sites before it is authorised, and the aircraft carries the authorisation envelope on board so a lost link does not mean a lost aircraft. One operator supervises many flights through exception, with the system escalating only what genuinely needs a human.",
    phases: [
      {
        name: "Airspace, geofence and constraint model",
        detail:
          "Consolidate static and dynamic airspace restrictions, ground risk, and operator-defined geofences into a constraint set a mission plan must satisfy.",
        artefacts: ["Airspace constraint model", "Dynamic restriction intake", "Ground risk map"],
      },
      {
        name: "Mission planning and authorisation",
        detail:
          "Plan routes against constraints, weather minima and energy reserve, select contingency landing sites, and produce an authorisation envelope the aircraft carries.",
        artefacts: ["Mission planner", "Contingency site selection", "Authorisation envelope"],
      },
      {
        name: "Strategic and tactical deconfliction",
        detail:
          "Strategic deconfliction at planning time against other operations, tactical deconfliction in flight from position reports, with conformance monitoring against the authorised envelope.",
        artefacts: ["Deconfliction service", "Conformance monitoring", "Alert thresholds"],
      },
      {
        name: "One-to-many supervision and evidence",
        detail:
          "A supervision console where one operator manages many flights by exception, plus complete flight evidence capture for regulatory reporting and incident investigation.",
        artefacts: ["Supervision console", "Exception escalation rules", "Flight evidence record"],
      },
    ],
    architecture: arch(
      [
        ["sup", "Remote supervisor", 0, 0.22, "client", "One to many"],
        ["cust", "Customer portal", 0, 0.58, "client"],
        ["reg", "Regulator reporting", 0, 0.88, "client"],
        ["gw", "Operations gateway", 1, 0.45, "edge"],
        ["plan", "Mission planner", 2, 0.16, "service"],
        ["auth", "Authorisation service", 2, 0.42, "service", "Envelope issuance"],
        ["decon", "Deconfliction", 2, 0.68, "service", "Strategic + tactical"],
        ["conf", "Conformance monitor", 2, 0.92, "service"],
        ["air", "Airspace constraints", 3, 0.25, "data"],
        ["evid", "Flight evidence", 3, 0.6, "data", "Immutable"],
        ["c2", "Command & control link", 3, 0.88, "edge"],
        ["uas", "Aircraft fleet", 4, 0.6, "external", "Carries envelope on board"],
        ["utm", "External UTM / ATC", 4, 0.25, "external"],
        ["met", "Weather", 4, 0.9, "external"],
      ],
      [
        "sup>gw",
        "cust>gw",
        "reg>gw",
        "utm~air:dynamic restrictions",
        "met>plan:minima",
        "air>plan",
        "plan>auth",
        "auth>decon:strategic",
        "auth>c2:envelope",
        "c2>uas",
        "uas~conf:position reports",
        "conf>decon:tactical",
        "conf~sup:exceptions only",
        "conf>evid",
        "evid>reg",
      ],
    ),
    stack: [
      { group: "Airspace", items: ["Static and dynamic constraint intake", "Geofencing", "Ground risk modelling", "Strategic deconfliction"] },
      { group: "Flight", items: ["Authorisation envelope", "On-board contingency", "Conformance monitoring", "Tactical deconfliction"] },
      { group: "Operations", items: ["One-to-many supervision", "Exception escalation", "Immutable flight evidence"] },
    ],
    integrations: ["External UTM and ATC services", "Weather providers", "Aircraft command and control links", "Regulatory reporting"],
    outcomes: [
      "The aircraft carries its authorisation, so a lost link triggers a planned contingency rather than an improvised one.",
      "One supervisor handles many flights because the system escalates by exception.",
      "Every flight produces regulator-ready evidence as a by-product of operating.",
    ],
    risks: [
      { risk: "Command link loss during a critical phase.", mitigation: "Authorisation envelope and contingency landing sites are on board; the aircraft executes a pre-authorised plan autonomously." },
      { risk: "Dynamic airspace restriction appears mid-flight.", mitigation: "Restriction intake triggers re-evaluation of active envelopes and escalates affected flights immediately." },
      { risk: "Supervisor overload during simultaneous exceptions.", mitigation: "Escalation is ranked by severity with automatic safe-state commands when supervisor acknowledgement is not timely." },
    ],
    tags: ["Drones", "UTM", "BVLOS", "Safety-critical", "Regulatory evidence"],
  },

  {
    ref: "ENG-027",
    slug: "precision-agriculture-platform",
    title: "Precision agriculture data platform",
    tagline: "Field-level decisions from satellites, soil probes and a tractor with no signal.",
    practice: "engineering",
    recordClass: "completed",
    industry: "AgTech",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Agronomic decisions need satellite imagery, soil sensors, weather, machinery telemetry and historical yield — data that arrives at wildly different resolutions and cadences, into an environment where connectivity is poor and the person making the decision is in a cab, not an office. Most platforms produce beautiful maps that nobody acts on.",
    approach:
      "Work backwards from the prescription. The output is a variable-rate application map a machine can execute, so everything upstream is judged by whether it improves that map. Data fuses to a common field grid with explicit resolution and freshness, the agronomic model produces zones with confidence, and the whole prescription path works offline because the field is where it is needed.",
    phases: [
      {
        name: "Field model and data fusion grid",
        detail:
          "Establish a common spatial grid per field and fuse satellite indices, soil probe readings, yield history and machinery passes onto it, each carrying resolution and freshness metadata.",
        artefacts: ["Field grid model", "Fusion pipeline", "Resolution and freshness metadata"],
      },
      {
        name: "Agronomic zoning and prescription generation",
        detail:
          "Derive management zones with confidence and generate variable-rate prescriptions for seed, nutrient and crop protection against agronomic rules and constraints.",
        artefacts: ["Zoning model", "Prescription generator", "Agronomic rule set"],
      },
      {
        name: "Machinery integration and offline execution",
        detail:
          "Export prescriptions in machine-executable formats, with an offline-capable cab application that records as-applied data for reconciliation on return.",
        artefacts: ["Machine format export", "Offline cab app", "As-applied capture"],
      },
      {
        name: "Outcome measurement and model feedback",
        detail:
          "Compare as-applied against prescription and against yield outcome, feeding the variance back so zoning improves season over season.",
        artefacts: ["Variance analysis", "Yield attribution", "Model feedback loop"],
      },
    ],
    architecture: arch(
      [
        ["agro", "Agronomist", 0, 0.18, "client"],
        ["farm", "Farm manager", 0, 0.5, "client"],
        ["cab", "Machinery cab app", 0, 0.84, "client", "Offline-first"],
        ["gw", "Platform gateway", 1, 0.45, "edge", "Sync on reconnect"],
        ["fuse", "Data fusion", 2, 0.16, "service", "Common field grid"],
        ["zone", "Zoning & agronomy model", 2, 0.44, "service"],
        ["pres", "Prescription generator", 2, 0.7, "service"],
        ["var", "Variance & feedback", 2, 0.94, "service"],
        ["grid", "Field grid store", 3, 0.3, "data", "Spatio-temporal"],
        ["applied", "As-applied records", 3, 0.66, "data"],
        ["sat", "Satellite imagery", 4, 0.15, "external"],
        ["soil", "Soil & weather sensors", 4, 0.45, "external"],
        ["mach", "Machinery telemetry", 4, 0.78, "external"],
      ],
      [
        "agro>gw",
        "farm>gw",
        "cab>gw:sync",
        "sat~fuse",
        "soil~fuse",
        "mach~applied",
        "fuse>grid",
        "grid>zone",
        "zone>pres",
        "pres>cab:machine format",
        "cab>applied",
        "applied>var",
        "grid>var:yield outcome",
        "var>zone:feedback",
      ],
    ),
    stack: [
      { group: "Spatial", items: ["Common field grid", "Multi-resolution fusion", "Spatio-temporal storage", "Zoning with confidence"] },
      { group: "Field", items: ["Offline-first cab application", "Machine-executable prescription export", "As-applied capture"] },
      { group: "Learning", items: ["Prescription-to-applied variance", "Yield attribution", "Season-over-season feedback"] },
    ],
    integrations: ["Satellite imagery providers", "Soil and weather sensor networks", "Machinery telemetry and ISOBUS formats", "Yield monitors"],
    outcomes: [
      "Every data source is judged by whether it improves the prescription a machine can execute.",
      "Prescriptions work in the field without connectivity.",
      "Zoning improves each season because applied-versus-outcome variance feeds back.",
    ],
    risks: [
      { risk: "Cloud cover makes satellite indices stale at the decision point.", mitigation: "Freshness is carried per grid cell and the zoning model degrades confidence rather than using stale data silently." },
      { risk: "Machinery formats differ by manufacturer.", mitigation: "Prescription export is an adapter layer with per-manufacturer validation before the file reaches a machine." },
      { risk: "Offline edits conflict on sync.", mitigation: "As-applied records are append-only observations rather than edits, so they merge without conflict." },
    ],
    tags: ["AgTech", "Geospatial", "Offline-first", "Data fusion", "IoT"],
  },
];
