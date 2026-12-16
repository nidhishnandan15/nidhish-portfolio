import { arch } from "../arch";
import type { ProjectRecord } from "../types";

/** Solution architectures — AI in operations and the physical world. */
export const aiOperations: ProjectRecord[] = [
  {
    ref: "AI-020",
    slug: "real-time-fraud-detection",
    title: "Real-time fraud detection",
    tagline: "A decision in forty milliseconds, defensible for seven years.",
    practice: "ai",
    recordClass: "completed",
    industry: "Payments",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Fraud decisions must happen inside the authorisation window, which leaves no room for a slow feature lookup or a model that occasionally takes a second. Attack patterns change weekly, so the model must be updated often, and every decline affects a real customer who may simply be travelling.",
    approach:
      "Precompute everything that can be precomputed and keep the hot path boring. Streaming features are maintained continuously so scoring is a lookup plus an inference, with a hard latency budget and a defined decision when the budget is exceeded. Rules and models work together — rules carry what must be deterministic, the model carries pattern — and every decision is recorded with the feature values that produced it.",
    phases: [
      {
        name: "Streaming feature platform",
        detail:
          "Maintain velocity, behavioural and network features continuously so the authorisation path performs a lookup rather than a computation, with identical definitions used in training and serving.",
        artefacts: ["Feature definitions", "Streaming computation", "Training/serving parity"],
      },
      {
        name: "Latency-bounded decisioning",
        detail:
          "Hard latency budget with a defined fallback decision when exceeded, so the system never holds up an authorisation waiting for a better answer.",
        artefacts: ["Latency budget", "Fallback policy", "Degradation testing"],
      },
      {
        name: "Rules and model combination",
        detail:
          "Deterministic rules for mandated and policy cases, model scoring for pattern detection, with a combination policy that is explicit about which wins and why.",
        artefacts: ["Rule set", "Combination policy", "Override precedence"],
      },
      {
        name: "Rapid retraining and customer impact",
        detail:
          "Short retraining cycles with shadow deployment before promotion, and false-positive impact monitored per customer segment because a wrongly declined customer is a churn event.",
        artefacts: ["Retraining pipeline", "Shadow deployment", "Segment impact monitoring"],
      },
    ],
    architecture: arch(
      [
        ["auth", "Authorisation flow", 0, 0.3, "external", "Hard latency window"],
        ["ops", "Fraud operations", 0, 0.68, "client"],
        ["cust", "Customers", 0, 0.92, "client"],
        ["dec", "Decision service", 1, 0.4, "edge", "Latency bounded"],
        ["feat", "Feature store", 2, 0.16, "data", "Precomputed, hot"],
        ["rules", "Rule engine", 2, 0.42, "service"],
        ["model", "Scoring model", 2, 0.68, "model"],
        ["case", "Case management", 2, 0.94, "service"],
        ["stream", "Streaming computation", 3, 0.2, "service"],
        ["rec", "Decision records", 3, 0.55, "data", "With feature values"],
        ["train", "Retraining pipeline", 3, 0.85, "service"],
        ["events", "Transaction events", 4, 0.2, "external"],
      ],
      [
        "auth>dec",
        "dec>feat:lookup",
        "dec>rules",
        "dec>model",
        "dec>auth:approve, decline, step up",
        "events~stream",
        "stream>feat",
        "dec>rec",
        "rec>train",
        "train>model:shadow then promote",
        "dec~case:review queue",
        "ops>case",
        "case>cust:contact",
      ],
    ),
    stack: [
      { group: "Features", items: ["Streaming velocity and behavioural features", "Network features", "Training/serving parity", "Hot feature store"] },
      { group: "Decisioning", items: ["Hard latency budget", "Defined fallback", "Rules plus model combination", "Explicit precedence"] },
      { group: "Lifecycle", items: ["Short retraining cycles", "Shadow deployment", "Per-segment false-positive monitoring", "Decision records"] },
    ],
    integrations: ["Authorisation systems", "Transaction event streams", "Customer contact channels", "Case management"],
    outcomes: [
      "Scoring stays inside the authorisation window because the work happens before the transaction arrives.",
      "Exceeding the latency budget produces a defined decision rather than a timeout.",
      "False-positive impact is monitored per customer segment, not just in aggregate.",
    ],
    risks: [
      { risk: "Feature computation drifts between training and serving.", mitigation: "One feature definition used by both paths, with parity tests in the pipeline." },
      { risk: "A model update degrades performance in production.", mitigation: "Shadow deployment against live traffic before promotion, with automatic rollback on metric regression." },
      { risk: "Declines concentrate on a particular customer segment.", mitigation: "Segment-level false-positive monitoring with alerting, treated as a fairness and churn control." },
    ],
    tags: ["Fraud detection", "Real-time", "Feature store", "Latency", "Payments"],
  },

  {
    ref: "AI-021",
    slug: "supply-chain-demand-forecasting",
    title: "Supply chain demand forecasting",
    tagline: "Forecasts planners actually use, because they can see why.",
    practice: "ai",
    recordClass: "completed",
    industry: "Retail & supply chain",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Statistically better forecasts frequently fail in practice: planners override them because they cannot see the reasoning, promotions and new products break the history the model depends on, and the forecast is evaluated on accuracy while the business is judged on service level and working capital.",
    approach:
      "Forecast at the level decisions are made, explain the drivers, and measure what the business measures. Hierarchical forecasting reconciles across product and location so plans add up; promotions and new products are handled explicitly rather than as anomalies; and override tracking shows which overrides improve outcomes, turning planner judgement into a measured input rather than a nuisance.",
    phases: [
      {
        name: "Hierarchy and reconciliation",
        detail:
          "Forecast across product, location and time hierarchies with reconciliation so plans are coherent from SKU to category.",
        artefacts: ["Hierarchy definition", "Reconciliation method", "Granularity decisions"],
      },
      {
        name: "Driver modelling",
        detail:
          "Incorporate promotions, pricing, weather, seasonality and events as explicit drivers, with new product forecasting based on attribute similarity rather than absent history.",
        artefacts: ["Driver features", "Promotion modelling", "New product cold start"],
      },
      {
        name: "Explanation and override tracking",
        detail:
          "Show driver contributions per forecast and capture planner overrides with reasons, measuring override value so judgement is evaluated rather than resisted.",
        artefacts: ["Driver attribution", "Override capture", "Override value measurement"],
      },
      {
        name: "Business outcome measurement",
        detail:
          "Measure service level, inventory cost and waste alongside forecast accuracy, with safety stock derived from forecast uncertainty rather than a fixed rule.",
        artefacts: ["Outcome metrics", "Uncertainty-driven safety stock", "Scenario planning"],
      },
    ],
    architecture: arch(
      [
        ["plan", "Demand planners", 0, 0.2, "client"],
        ["supply", "Supply planning", 0, 0.55, "client"],
        ["fin", "Finance", 0, 0.86, "client"],
        ["gw", "Planning gateway", 1, 0.45, "edge"],
        ["fc", "Forecast engine", 2, 0.16, "model", "Hierarchical"],
        ["rec", "Reconciliation", 2, 0.42, "service"],
        ["expl", "Driver attribution", 2, 0.68, "service"],
        ["ovr", "Override tracking", 2, 0.94, "service"],
        ["hist", "Sales & driver history", 3, 0.25, "data"],
        ["fcst", "Forecast store", 3, 0.58, "data", "With uncertainty"],
        ["out", "Outcome metrics", 3, 0.88, "data"],
        ["erp", "ERP / replenishment", 4, 0.5, "external"],
      ],
      [
        "hist>fc",
        "fc>rec",
        "rec>fcst",
        "fcst>expl",
        "expl>plan:driver contributions",
        "plan>ovr:overrides with reasons",
        "ovr>fcst",
        "fcst>erp:replenishment",
        "erp>out:service level, inventory",
        "out>plan",
        "out>fin",
        "ovr>out:override value",
        "fcst>supply",
      ],
    ),
    stack: [
      { group: "Forecasting", items: ["Hierarchical models", "Reconciliation", "Uncertainty quantification", "New product cold start"] },
      { group: "Drivers", items: ["Promotion and price effects", "Weather and events", "Seasonality decomposition"] },
      { group: "Adoption", items: ["Driver attribution", "Override capture and valuation", "Service level and working capital metrics"] },
    ],
    integrations: ["ERP and replenishment", "Promotion planning systems", "Point of sale data", "Weather and event feeds"],
    outcomes: [
      "Plans are coherent from SKU to category because reconciliation is part of the method.",
      "Planner overrides are measured, so judgement becomes an evaluated input.",
      "Safety stock derives from forecast uncertainty rather than a fixed rule.",
    ],
    risks: [
      { risk: "Planners override everything and the model adds nothing.", mitigation: "Override value is measured per planner and category, making the conversation evidence-based rather than positional." },
      { risk: "Promotions break the model.", mitigation: "Promotions are explicit drivers with their own modelling, not treated as outliers to be smoothed." },
      { risk: "Accuracy improves while service level does not.", mitigation: "Business outcomes are the headline metrics; accuracy is reported as a contributing measure." },
    ],
    tags: ["Forecasting", "Supply chain", "Explainability", "Hierarchical models", "Adoption"],
  },

  {
    ref: "AI-022",
    slug: "predictive-maintenance-platform",
    title: "Predictive maintenance platform",
    tagline: "Predicting a failure early enough to do something about it.",
    practice: "ai",
    recordClass: "completed",
    industry: "Industrial",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Predictive maintenance programmes usually fail for practical reasons rather than modelling ones: there are very few labelled failures to learn from, the warning arrives too late to schedule a part and a crew, and maintenance teams stop trusting alerts after the second false alarm.",
    approach:
      "Design to the lead time the maintenance process actually needs, and be honest about uncertainty. Anomaly detection handles the scarcity of failure labels, remaining-useful-life estimates carry confidence intervals, and alerts integrate directly into work order planning so a prediction becomes a scheduled job rather than a notification. Precision is tracked per asset class and published to the teams who act on it.",
    phases: [
      {
        name: "Asset criticality and lead time",
        detail:
          "Establish, per asset class, the failure modes that matter, their consequence, and the lead time maintenance genuinely needs — this sets what a useful prediction is.",
        artefacts: ["Criticality model", "Failure mode catalogue", "Required lead time"],
      },
      {
        name: "Condition data and feature engineering",
        detail:
          "Ingest vibration, thermal, electrical and process data with quality assessment, deriving condition indicators that relate to physical failure modes.",
        artefacts: ["Sensor ingestion", "Data quality assessment", "Condition indicators"],
      },
      {
        name: "Anomaly detection and remaining useful life",
        detail:
          "Anomaly detection where failure labels are scarce, remaining-useful-life estimation with confidence intervals where history supports it, and explicit statements of what the model cannot see.",
        artefacts: ["Anomaly models", "RUL estimation", "Confidence intervals", "Coverage statement"],
      },
      {
        name: "Work order integration and trust",
        detail:
          "Predictions create planned work orders with parts and crew requirements, and outcomes feed back so precision per asset class is measured and visible to the teams.",
        artefacts: ["Work order integration", "Outcome feedback", "Published precision metrics"],
      },
    ],
    architecture: arch(
      [
        ["maint", "Maintenance planners", 0, 0.2, "client"],
        ["tech", "Technicians", 0, 0.55, "client"],
        ["ops", "Operations", 0, 0.86, "client"],
        ["ing", "Sensor ingestion", 1, 0.28, "edge"],
        ["qual", "Data quality", 2, 0.14, "service"],
        ["anom", "Anomaly detection", 2, 0.4, "model"],
        ["rul", "Remaining useful life", 2, 0.66, "model", "With confidence"],
        ["wo", "Work order creation", 2, 0.92, "service"],
        ["tsdb", "Condition time series", 3, 0.28, "data"],
        ["asset", "Asset & criticality", 3, 0.58, "data"],
        ["out", "Outcome & precision", 3, 0.88, "data"],
        ["sens", "Sensors & SCADA", 4, 0.25, "external"],
        ["cmms", "CMMS / ERP", 4, 0.7, "external"],
      ],
      [
        "sens~ing",
        "ing>qual",
        "qual>tsdb",
        "tsdb>anom",
        "tsdb>rul",
        "asset>anom:criticality context",
        "anom>wo",
        "rul>wo",
        "wo>cmms:planned work order",
        "cmms>tech",
        "tech>out:findings",
        "out>maint:precision per asset class",
        "out>anom:feedback",
        "wo>ops",
      ],
    ),
    stack: [
      { group: "Data", items: ["Vibration, thermal, electrical and process ingestion", "Data quality assessment", "Physical condition indicators"] },
      { group: "Models", items: ["Anomaly detection for scarce labels", "Remaining useful life with confidence", "Explicit coverage limits"] },
      { group: "Adoption", items: ["Work order integration", "Parts and crew requirements", "Published precision per asset class"] },
    ],
    integrations: ["Sensors and SCADA", "CMMS and ERP", "Parts inventory", "Scheduling systems"],
    outcomes: [
      "Predictions arrive with the lead time maintenance actually needs, or they are not useful and are not sent.",
      "A prediction becomes a planned work order with parts and crew rather than a notification.",
      "Precision per asset class is published to the teams who act on it.",
    ],
    risks: [
      { risk: "Too few labelled failures to train on.", mitigation: "Anomaly detection against normal operating behaviour, with RUL models introduced only where failure history supports them." },
      { risk: "False alarms destroy trust.", mitigation: "Precision is measured and published per asset class, and thresholds are set against the cost of a false alarm for that class." },
      { risk: "Warning arrives too late to act.", mitigation: "Required lead time is defined before modelling; predictions shorter than that lead time are treated as a coverage gap, not a success." },
    ],
    tags: ["Predictive maintenance", "Industrial AI", "Anomaly detection", "Time series", "Adoption"],
  },

  {
    ref: "AI-023",
    slug: "computer-vision-manufacturing-qa",
    title: "Computer vision for manufacturing quality",
    tagline: "Catching the defect on the line, not at the customer.",
    practice: "ai",
    recordClass: "completed",
    industry: "Manufacturing",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Visual inspection is inconsistent between operators and shifts, and the defects that matter most are often the rarest — which means almost no training examples. Line speed leaves milliseconds per part, and a false reject is scrap while a false accept is a customer complaint.",
    approach:
      "Run inference at the edge within the line's cycle time, and design around defect scarcity from the start. Normal appearance is learned from abundant good parts, with supervised detection added for known defect classes as examples accumulate. Every decision keeps its image so a dispute is resolved by looking, and the threshold between reject and review is set by the relative cost of scrap and escape.",
    phases: [
      {
        name: "Imaging and line integration",
        detail:
          "Specify lighting, optics and triggering for repeatable images, and integrate with the line controller within cycle time constraints.",
        artefacts: ["Imaging specification", "Trigger integration", "Cycle time budget"],
      },
      {
        name: "Scarcity-aware modelling",
        detail:
          "Anomaly detection learned from good parts, supervised classification for known defects, and synthetic augmentation for rare classes with its limits stated.",
        artefacts: ["Anomaly model", "Defect classifier", "Augmentation strategy"],
      },
      {
        name: "Edge deployment and decision policy",
        detail:
          "Edge inference within cycle time, with a three-way decision — accept, reject, route to human review — tuned against the relative cost of scrap and escape.",
        artefacts: ["Edge deployment", "Decision thresholds", "Cost model"],
      },
      {
        name: "Evidence, feedback and drift",
        detail:
          "Retain the image and decision for every part, feed operator adjudications back as labels, and monitor for drift as materials, tooling and lighting change.",
        artefacts: ["Image evidence retention", "Adjudication feedback", "Drift monitoring"],
      },
    ],
    architecture: arch(
      [
        ["line", "Production line", 0, 0.22, "external"],
        ["op", "Operators", 0, 0.56, "client"],
        ["qual", "Quality engineering", 0, 0.86, "client"],
        ["cam", "Cameras & lighting", 1, 0.22, "edge"],
        ["edge", "Edge inference", 1, 0.6, "model", "Within cycle time"],
        ["dec", "Decision policy", 2, 0.3, "service", "Accept / reject / review"],
        ["rev", "Review station", 2, 0.62, "service"],
        ["drift", "Drift monitoring", 2, 0.9, "service"],
        ["img", "Image & decision store", 3, 0.35, "data"],
        ["lbl", "Label store", 3, 0.7, "data"],
        ["train", "Retraining", 4, 0.6, "service"],
        ["mes", "MES", 4, 0.25, "external"],
      ],
      [
        "line>cam:trigger",
        "cam>edge",
        "edge>dec",
        "dec>line:reject signal",
        "dec>rev:uncertain parts",
        "op>rev:adjudication",
        "rev>lbl",
        "edge>img",
        "dec>img",
        "img>drift",
        "drift>qual",
        "lbl>train",
        "train>edge:updated model",
        "dec>mes:quality events",
      ],
    ),
    stack: [
      { group: "Imaging", items: ["Lighting and optics specification", "Line trigger integration", "Repeatability control"] },
      { group: "Models", items: ["Anomaly detection from good parts", "Supervised defect classes", "Synthetic augmentation with stated limits"] },
      { group: "Operations", items: ["Edge inference within cycle time", "Three-way decision policy", "Image evidence retention", "Drift monitoring"] },
    ],
    integrations: ["Line controllers and PLCs", "MES", "Quality management systems"],
    outcomes: [
      "Inference completes within the line's cycle time at the edge.",
      "Every decision keeps its image, so disputes are settled by looking rather than arguing.",
      "Thresholds are set by the relative cost of scrap and escape rather than a default.",
    ],
    risks: [
      { risk: "Rare defect classes have almost no examples.", mitigation: "Anomaly detection from abundant good parts carries the rare cases, with supervised classes added as adjudications accumulate." },
      { risk: "Lighting or material change degrades accuracy.", mitigation: "Drift monitoring on image statistics and decision distribution, with alerting before accuracy visibly falls." },
      { risk: "False rejects increase scrap cost.", mitigation: "A review path sits between accept and reject, and thresholds are tuned against measured scrap and escape costs." },
    ],
    tags: ["Computer vision", "Manufacturing", "Edge AI", "Anomaly detection", "Quality"],
  },

  {
    ref: "AI-024",
    slug: "crop-disease-vision",
    title: "Crop disease detection in the field",
    tagline: "A diagnosis from a phone photo, on a farm with one bar of signal.",
    practice: "ai",
    recordClass: "completed",
    industry: "AgTech",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Early disease detection saves a crop, but the person standing in the field has a phone with poor connectivity, variable light and a plant that may have two problems at once. A wrong diagnosis leads to the wrong spray, which costs money, wastes chemistry and can make the problem worse.",
    approach:
      "Run on device, be clear about uncertainty, and connect the answer to an action that is legal where the farmer is. The model handles field conditions rather than laboratory images, returns ranked possibilities with confidence instead of a single verdict, and routes genuinely uncertain cases to an agronomist. Treatment guidance respects regional approval, because the right chemistry in one country is prohibited in another.",
    phases: [
      {
        name: "Field-condition dataset and model",
        detail:
          "Train on images taken in real field conditions — variable light, partial occlusion, multiple symptoms — rather than curated laboratory photography.",
        artefacts: ["Field dataset strategy", "Augmentation for conditions", "Multi-symptom handling"],
      },
      {
        name: "On-device inference",
        detail:
          "Quantised models running offline on mid-range devices, with capture guidance that improves image quality at the point of capture.",
        artefacts: ["On-device model", "Capture guidance", "Offline operation"],
      },
      {
        name: "Ranked diagnosis and escalation",
        detail:
          "Return ranked possibilities with confidence and the distinguishing features between them, escalating genuinely uncertain cases to an agronomist with the image attached.",
        artefacts: ["Ranked output design", "Differentiating features", "Agronomist escalation"],
      },
      {
        name: "Region-aware treatment guidance",
        detail:
          "Link diagnosis to treatment options approved in the user's region, with resistance management guidance and withdrawal periods.",
        artefacts: ["Regional approval data", "Resistance guidance", "Withdrawal periods"],
      },
    ],
    architecture: arch(
      [
        ["farm", "Farmer app", 0, 0.25, "client", "Offline capable"],
        ["agro", "Agronomists", 0, 0.62, "client"],
        ["adv", "Advisory services", 0, 0.9, "client"],
        ["dev", "On-device model", 1, 0.25, "model", "Quantised, offline"],
        ["gw", "Sync gateway", 1, 0.68, "edge"],
        ["esc", "Escalation service", 2, 0.3, "service"],
        ["treat", "Treatment guidance", 2, 0.62, "service", "Region aware"],
        ["mon", "Regional surveillance", 2, 0.9, "service"],
        ["cases", "Case store", 3, 0.35, "data"],
        ["approv", "Regional approvals", 3, 0.7, "data"],
        ["train", "Retraining set", 4, 0.5, "data"],
      ],
      [
        "farm>dev:on-device inference",
        "dev>farm:ranked diagnosis",
        "farm>gw:sync when connected",
        "gw>esc:uncertain cases",
        "esc>agro",
        "agro>cases:confirmed diagnosis",
        "approv>treat",
        "dev>treat",
        "treat>farm:approved options",
        "cases>train",
        "train>dev:model updates",
        "cases>mon",
        "mon>adv:outbreak signals",
      ],
    ),
    stack: [
      { group: "Model", items: ["Field-condition training", "Quantised on-device inference", "Multi-symptom handling", "Capture guidance"] },
      { group: "Uncertainty", items: ["Ranked possibilities with confidence", "Differentiating features", "Agronomist escalation"] },
      { group: "Action", items: ["Region-approved treatment options", "Resistance management", "Withdrawal periods"] },
    ],
    integrations: ["Regional pesticide approval databases", "Agronomy advisory services", "Farm management systems"],
    outcomes: [
      "Diagnosis works offline, which is where the user actually is.",
      "The answer is a ranked set with confidence, not a single verdict that may be wrong.",
      "Treatment guidance respects what is legally approved in the user's region.",
    ],
    risks: [
      { risk: "A confident wrong diagnosis leads to the wrong treatment.", mitigation: "Ranked output with confidence and differentiating features, with uncertain cases escalated rather than answered." },
      { risk: "Model size exceeds mid-range device capability.", mitigation: "Quantised models validated on target device classes, with server inference as an option when connectivity allows." },
      { risk: "Treatment advice is illegal in the user's country.", mitigation: "Guidance is filtered by regional approval data, which is maintained as a first-class dataset." },
    ],
    tags: ["Computer vision", "AgTech", "On-device AI", "Offline-first", "Uncertainty"],
  },

  {
    ref: "AI-025",
    slug: "ai-sre-incident-response",
    title: "AI-assisted incident response",
    tagline: "The first ten minutes of an incident, already done.",
    practice: "ai",
    recordClass: "completed",
    industry: "Platform engineering",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "The opening phase of an incident is spent establishing what changed, what is affected and who else is involved — the same work every time, performed under pressure at three in the morning by whoever is on call and least likely to know the system.",
    approach:
      "Automate the gathering and the correlation; leave remediation to people. On alert, the assistant correlates recent deployments, configuration changes and dependency health, assembles the relevant runbook sections and similar past incidents, and posts a situation summary with everything sourced. Remediation actions are proposed with their blast radius, and only a defined set of reversible actions may be executed, with approval.",
    phases: [
      {
        name: "Signal correlation",
        detail:
          "Correlate the alert with recent deployments, configuration and feature flag changes, dependency health and related alerts across services.",
        artefacts: ["Correlation sources", "Change timeline", "Dependency mapping"],
      },
      {
        name: "Context assembly and similar incidents",
        detail:
          "Assemble runbook sections relevant to the specific signals and surface similar past incidents with what resolved them.",
        artefacts: ["Runbook retrieval", "Similar incident matching", "Resolution history"],
      },
      {
        name: "Proposed actions with blast radius",
        detail:
          "Propose remediation with explicit blast radius and reversibility, restricting automatic execution to a defined set of reversible actions requiring approval.",
        artefacts: ["Action catalogue", "Blast radius analysis", "Approval requirements"],
      },
      {
        name: "Timeline and post-incident",
        detail:
          "Maintain the incident timeline automatically and draft the post-incident review from it, so the record is accurate rather than reconstructed from memory.",
        artefacts: ["Automatic timeline", "Draft post-incident review", "Action tracking"],
      },
    ],
    architecture: arch(
      [
        ["oncall", "On-call engineers", 0, 0.25, "client"],
        ["ic", "Incident commander", 0, 0.6, "client"],
        ["eng", "Engineering teams", 0, 0.88, "client"],
        ["alert", "Alerting", 1, 0.28, "edge"],
        ["corr", "Correlation service", 2, 0.16, "service"],
        ["ctx", "Context assembly", 2, 0.42, "model", "Runbooks, past incidents"],
        ["act", "Action proposals", 2, 0.68, "service", "Blast radius stated"],
        ["time", "Timeline service", 2, 0.94, "service"],
        ["chg", "Change and deploy log", 3, 0.2, "data"],
        ["obs", "Observability", 3, 0.48, "external"],
        ["kb", "Runbooks & past incidents", 3, 0.76, "data"],
        ["exec", "Approved action execution", 4, 0.6, "ops", "Reversible only, approved"],
      ],
      [
        "alert>corr",
        "chg>corr:recent changes",
        "obs>corr:dependency health",
        "corr>ctx",
        "kb>ctx",
        "ctx>oncall:sourced situation summary",
        "ctx>act",
        "act>ic:proposals with blast radius",
        "ic>exec:approve",
        "exec>obs",
        "corr>time",
        "ic>time",
        "time>eng:draft post-incident review",
      ],
    ),
    stack: [
      { group: "Correlation", items: ["Deployment and change timeline", "Feature flag changes", "Dependency health", "Cross-service alert grouping"] },
      { group: "Context", items: ["Runbook retrieval", "Similar incident matching", "Sourced situation summary"] },
      { group: "Control", items: ["Reversible action catalogue", "Blast radius analysis", "Approval-gated execution", "Automatic timeline"] },
    ],
    integrations: ["Observability platforms", "Deployment and CI systems", "Feature flag services", "Incident management and chat"],
    outcomes: [
      "The situation summary exists before the second responder joins.",
      "Only reversible actions can be executed, and only with approval.",
      "The post-incident review is drafted from an accurate timeline rather than memory.",
    ],
    risks: [
      { risk: "An automated action makes the incident worse.", mitigation: "Execution is limited to a reviewed catalogue of reversible actions, each requiring explicit approval with blast radius shown." },
      { risk: "A confident but wrong correlation misdirects the response.", mitigation: "Correlations are presented with their evidence and ranked, never as a conclusion; the commander decides." },
      { risk: "Responders wait for the assistant instead of acting.", mitigation: "The summary is additive and time-boxed; standard response procedures continue regardless of whether it arrives." },
    ],
    tags: ["SRE", "Incident response", "Correlation", "Human in the loop", "Observability"],
  },

  {
    ref: "AI-026",
    slug: "ai-code-migration-modernisation",
    title: "AI-assisted code migration at scale",
    tagline: "Moving a million lines of legacy code without trusting a model to be right.",
    practice: "ai",
    recordClass: "completed",
    industry: "Software modernisation",
    period: "2026",
    role: "Solutions architect — authored design",
    featured: true,
    problem:
      "Large migrations — a framework version, a language, a cloud platform — are mechanical, enormous and risky. AI can transform code quickly but cannot be trusted at scale, and a migration that introduces subtle behaviour changes across thousands of files is worse than one that never started.",
    approach:
      "Make equivalence the gate, not the model's confidence. Characterisation tests capture current behaviour before any change, transformation runs in small reviewable batches, and every batch must demonstrate behavioural equivalence before merging. Deterministic tooling handles what it can — AI is reserved for the cases that genuinely need judgement, which keeps the risk surface small.",
    phases: [
      {
        name: "Inventory and characterisation",
        detail:
          "Map the codebase, classify change types by mechanical difficulty, and generate characterisation tests capturing current behaviour where coverage is thin.",
        artefacts: ["Codebase inventory", "Change type taxonomy", "Characterisation test suite"],
      },
      {
        name: "Deterministic-first transformation",
        detail:
          "Apply automated refactoring and codemods wherever the change is mechanical, reserving AI transformation for cases requiring interpretation.",
        artefacts: ["Codemod library", "AI transformation scope", "Routing rules"],
      },
      {
        name: "Equivalence verification",
        detail:
          "Verify each batch through characterisation tests, differential testing against the original where possible, and static analysis for the failure classes AI transformation tends to produce.",
        artefacts: ["Equivalence criteria", "Differential test harness", "Targeted static analysis"],
      },
      {
        name: "Batched rollout and review",
        detail:
          "Merge in small reviewable batches with per-batch rollback, tracking progress and defect escape rate so the programme's quality is visible throughout.",
        artefacts: ["Batch strategy", "Rollback per batch", "Escape rate tracking"],
      },
    ],
    architecture: arch(
      [
        ["arch", "Architects", 0, 0.22, "client"],
        ["dev", "Engineers", 0, 0.58, "client"],
        ["qa", "QA", 0, 0.88, "client"],
        ["inv", "Inventory & classification", 1, 0.25, "service"],
        ["char", "Characterisation tests", 1, 0.68, "service", "Behaviour captured first"],
        ["codemod", "Deterministic codemods", 2, 0.2, "service", "Preferred path"],
        ["ai", "AI transformation", 2, 0.48, "model", "Judgement cases only"],
        ["ver", "Equivalence verification", 2, 0.76, "service"],
        ["batch", "Batch manager", 2, 0.96, "service"],
        ["repo", "Repository", 3, 0.4, "service"],
        ["metrics", "Escape rate tracking", 3, 0.8, "data"],
      ],
      [
        "arch>inv",
        "inv>char",
        "inv>codemod:mechanical changes",
        "inv>ai:judgement changes",
        "codemod>ver",
        "ai>ver",
        "char>ver:behaviour baseline",
        "ver>batch:only if equivalent",
        "batch>dev:reviewable batches",
        "dev>repo:merge",
        "repo>metrics",
        "qa>metrics",
        "metrics>arch",
      ],
    ),
    stack: [
      { group: "Preparation", items: ["Codebase inventory", "Change type classification", "Characterisation test generation"] },
      { group: "Transformation", items: ["Deterministic codemods first", "AI for interpretation cases", "Scope routing rules"] },
      { group: "Verification", items: ["Equivalence criteria", "Differential testing", "Targeted static analysis", "Per-batch rollback"] },
    ],
    integrations: ["Version control and CI", "Static analysis tooling", "Test infrastructure", "Build systems"],
    outcomes: [
      "Behaviour is captured before anything changes, so equivalence can be demonstrated rather than assumed.",
      "AI is applied only where deterministic tooling cannot help, keeping the risk surface small.",
      "Every batch is reviewable and individually reversible.",
    ],
    risks: [
      { risk: "Subtle behaviour changes pass the tests.", mitigation: "Characterisation tests are generated against current behaviour, supplemented by differential testing and static analysis targeting known AI failure modes." },
      { risk: "Batch size grows and review becomes nominal.", mitigation: "Batch size limits are enforced by the batch manager, and review time per batch is tracked." },
      { risk: "Test coverage is too thin to verify equivalence.", mitigation: "Characterisation test generation runs first; areas that cannot be characterised are excluded from automated transformation." },
    ],
    tags: ["Code migration", "Legacy modernisation", "AI-assisted engineering", "Verification", "Risk management"],
  },

  {
    ref: "AI-027",
    slug: "edge-on-device-inference",
    title: "Edge and on-device inference platform",
    tagline: "Running models where there is no network and no second chance.",
    practice: "ai",
    recordClass: "completed",
    industry: "Embedded & IoT",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Many useful models must run where connectivity, power and compute are all constrained — a camera on a pole, a handheld in a warehouse, a sensor in a vehicle. Updating thousands of such devices safely is harder than training the model, and a bad model update can brick a fleet.",
    approach:
      "Treat model deployment with the discipline of firmware. Models are optimised per device class and validated on real hardware, not emulators; rollout is staged with automatic rollback on health signals; and devices verify signatures before loading. Monitoring works within the bandwidth available — devices report aggregate signals and upload samples only when something looks wrong.",
    phases: [
      {
        name: "Device class and optimisation",
        detail:
          "Profile target device classes for compute, memory, thermal and power, then optimise models per class through quantisation and pruning with accuracy impact measured on hardware.",
        artefacts: ["Device class profiles", "Optimisation pipeline", "On-hardware accuracy validation"],
      },
      {
        name: "Signed, staged deployment",
        detail:
          "Signed model artefacts verified on device, staged rollout by cohort with health gates, and automatic rollback to the previous model on regression.",
        artefacts: ["Artefact signing", "Cohort rollout", "Automatic rollback"],
      },
      {
        name: "Bandwidth-aware monitoring",
        detail:
          "Devices report aggregate confidence and performance statistics, uploading sample inputs only when anomalous, so monitoring does not consume the connectivity budget.",
        artefacts: ["Aggregate telemetry", "Anomaly-triggered sampling", "Bandwidth budget"],
      },
      {
        name: "Fleet operations and lifecycle",
        detail:
          "Fleet-wide visibility of model versions and health, handling for devices that are offline for long periods, and a defined path for retiring device classes.",
        artefacts: ["Fleet dashboard", "Long-offline handling", "Device class retirement"],
      },
    ],
    architecture: arch(
      [
        ["dev", "Device fleet", 0, 0.25, "external", "Constrained, intermittent"],
        ["ops", "Fleet operations", 0, 0.62, "client"],
        ["ml", "ML engineers", 0, 0.9, "client"],
        ["agent", "On-device runtime", 1, 0.25, "edge", "Verifies signature"],
        ["gw", "Fleet gateway", 1, 0.68, "edge"],
        ["opt", "Optimisation pipeline", 2, 0.18, "service", "Per device class"],
        ["sign", "Signing & release", 2, 0.45, "service"],
        ["roll", "Staged rollout", 2, 0.72, "service", "Health gated"],
        ["mon", "Fleet monitoring", 2, 0.95, "service"],
        ["reg", "Model registry", 3, 0.3, "data", "Per device class"],
        ["tele", "Aggregate telemetry", 3, 0.65, "data"],
        ["samp", "Anomaly samples", 3, 0.92, "data"],
      ],
      [
        "ml>opt",
        "opt>sign",
        "sign>reg",
        "reg>roll",
        "roll>gw:cohort by cohort",
        "gw>agent:signed artefact",
        "agent>dev",
        "dev~tele:aggregate stats",
        "tele>mon",
        "mon>roll:health gate",
        "roll>reg:rollback",
        "dev~samp:anomalies only",
        "samp>ml",
        "mon>ops",
      ],
    ),
    stack: [
      { group: "Optimisation", items: ["Quantisation and pruning", "Per-device-class builds", "On-hardware accuracy validation", "Thermal and power profiling"] },
      { group: "Deployment", items: ["Signed artefacts", "On-device verification", "Cohort staging", "Automatic rollback"] },
      { group: "Monitoring", items: ["Aggregate telemetry", "Anomaly-triggered sampling", "Bandwidth budget", "Long-offline handling"] },
    ],
    integrations: ["Device management platforms", "Model registry", "Connectivity providers", "Hardware test rigs"],
    outcomes: [
      "Models are validated on real hardware before reaching a fleet.",
      "A bad update affects one cohort and rolls back automatically.",
      "Monitoring fits inside the connectivity budget the devices actually have.",
    ],
    risks: [
      { risk: "A model update bricks devices.", mitigation: "Signed artefacts, on-device verification, cohort staging with health gates, and automatic rollback to the previous known-good model." },
      { risk: "Accuracy on device differs from the lab.", mitigation: "Accuracy is validated on target hardware per device class, not on emulators." },
      { risk: "Devices offline for months miss critical updates.", mitigation: "Long-offline handling with version reconciliation on reconnect and a defined maximum supported version gap." },
    ],
    tags: ["Edge AI", "On-device", "Fleet management", "Model deployment", "IoT"],
  },
];
