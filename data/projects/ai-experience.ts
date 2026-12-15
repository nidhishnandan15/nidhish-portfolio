import { arch } from "../arch";
import type { ProjectRecord } from "../types";

/** Solution architectures — AI in customer experience and frontier research. */
export const aiExperience: ProjectRecord[] = [
  {
    ref: "AI-028",
    slug: "voice-ai-contact-centre",
    title: "Voice AI for the contact centre",
    tagline: "Resolving the call, or handing over before the customer has to repeat themselves.",
    practice: "ai",
    recordClass: "completed",
    industry: "Customer operations",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Voice automation is judged on one thing: whether the customer ends the call better off. Most deployments optimise containment, which produces systems that refuse to transfer, and the hand-off — when it finally comes — drops the customer into a queue where they start again.",
    approach:
      "Design the hand-off first and make it excellent, then automate what can safely be automated behind it. The assistant can complete a defined set of verified, reversible tasks; anything outside that set transfers with full context and the customer does not repeat themselves. Barge-in, latency and failure behaviour get as much design attention as the dialogue, because that is what callers actually experience.",
    phases: [
      {
        name: "Task scope and hand-off design",
        detail:
          "Define which tasks can be completed in voice — verified, reversible, low-consequence — and design the hand-off path that carries transcript, intent and actions taken to the agent.",
        artefacts: ["Task scope", "Hand-off payload", "Agent context screen"],
      },
      {
        name: "Conversation and latency engineering",
        detail:
          "Streaming recognition and synthesis with barge-in support and a latency budget, because perceived responsiveness determines whether callers cooperate.",
        artefacts: ["Latency budget", "Barge-in handling", "Turn-taking design"],
      },
      {
        name: "Identity, authorisation and action",
        detail:
          "Verify identity to the standard the task requires, execute only within scope through governed integrations, and confirm every action back to the caller.",
        artefacts: ["Verification tiers", "Action catalogue", "Confirmation patterns"],
      },
      {
        name: "Quality measurement",
        detail:
          "Measure resolution and customer effort rather than containment, with transcript review sampling and accessibility behaviour tested explicitly.",
        artefacts: ["Resolution metrics", "Effort measurement", "Accessibility testing"],
      },
    ],
    architecture: arch(
      [
        ["caller", "Callers", 0, 0.25, "client"],
        ["agent", "Human agents", 0, 0.62, "client"],
        ["qa", "Quality & operations", 0, 0.9, "client"],
        ["tel", "Telephony", 1, 0.28, "edge"],
        ["conv", "Conversation service", 1, 0.68, "model", "Streaming, barge-in"],
        ["id", "Identity verification", 2, 0.18, "service", "Tiered to task"],
        ["act", "Action execution", 2, 0.45, "service", "Scoped catalogue"],
        ["hand", "Hand-off service", 2, 0.72, "service", "Carries full context"],
        ["met", "Quality metrics", 2, 0.96, "service"],
        ["trans", "Transcript store", 3, 0.4, "data"],
        ["crm", "CRM & core systems", 4, 0.45, "external"],
        ["acd", "Agent routing", 4, 0.75, "external"],
      ],
      [
        "caller>tel",
        "tel>conv",
        "conv>id",
        "id>act:if verified",
        "act>crm",
        "act>caller:confirmation",
        "conv>hand:out of scope",
        "hand>acd",
        "hand>agent:transcript, intent, actions",
        "conv>trans",
        "trans>met",
        "met>qa",
        "agent>crm",
      ],
    ),
    stack: [
      { group: "Conversation", items: ["Streaming recognition and synthesis", "Barge-in", "Latency budget", "Turn-taking design"] },
      { group: "Action", items: ["Tiered identity verification", "Scoped reversible action catalogue", "Spoken confirmation"] },
      { group: "Quality", items: ["Resolution and effort metrics", "Full-context hand-off", "Transcript sampling", "Accessibility testing"] },
    ],
    integrations: ["Telephony and contact centre platforms", "CRM and core systems", "Agent routing", "Identity verification"],
    outcomes: [
      "The hand-off carries context, so a transferred caller never starts again.",
      "Automation is limited to verified, reversible tasks with spoken confirmation.",
      "Success is measured as resolution and customer effort, not containment.",
    ],
    risks: [
      { risk: "Optimising containment traps callers.", mitigation: "Containment is not a target metric; resolution and effort are, and transfer is always available on request." },
      { risk: "Recognition fails for accents or speech differences.", mitigation: "Accessibility and accent coverage are tested explicitly, with fast fallback to a human on repeated recognition failure." },
      { risk: "An automated action is wrong and irreversible.", mitigation: "Only reversible actions are in scope, each confirmed back to the caller before execution." },
    ],
    tags: ["Voice AI", "Contact centre", "Latency", "Hand-off design", "Accessibility"],
  },

  {
    ref: "AI-029",
    slug: "multilingual-support-translation",
    title: "Multilingual support and real-time translation",
    tagline: "Supporting forty languages without hiring forty teams.",
    practice: "ai",
    recordClass: "completed",
    industry: "Customer operations",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Serving customers in their own language is commercially obvious and operationally hard. Machine translation handles general text well and fails precisely where it matters — product terminology, legal wording, and the sentence where a mistranslation becomes a commitment the business did not make.",
    approach:
      "Control the vocabulary and protect the sentences that carry risk. A maintained terminology base and translation memory keep product and legal language consistent, while legally significant content is served from human-approved translations rather than generated. Quality is estimated per segment so low-confidence output routes to review rather than reaching a customer.",
    phases: [
      {
        name: "Terminology and memory",
        detail:
          "Maintain a terminology base and translation memory per language so product names, features and legal phrases translate consistently every time.",
        artefacts: ["Terminology base", "Translation memory", "Consistency enforcement"],
      },
      {
        name: "Risk-tiered content handling",
        detail:
          "Classify content by consequence: general conversation may be machine-translated, while legal, financial and safety content is served from approved translations only.",
        artefacts: ["Content risk tiers", "Approved translation store", "Routing rules"],
      },
      {
        name: "Quality estimation and review",
        detail:
          "Estimate translation quality per segment, routing low-confidence output to human review before delivery rather than after a complaint.",
        artefacts: ["Quality estimation", "Review thresholds", "Reviewer workflow"],
      },
      {
        name: "Agent assistance and locale",
        detail:
          "Real-time translation for agents handling cross-language conversations, with locale handling for dates, currency, addresses and formality.",
        artefacts: ["Agent translation interface", "Locale rules", "Formality handling"],
      },
    ],
    architecture: arch(
      [
        ["cust", "Customers", 0, 0.22, "client"],
        ["agent", "Support agents", 0, 0.56, "client"],
        ["loc", "Localisation team", 0, 0.88, "client"],
        ["gw", "Support gateway", 1, 0.4, "edge"],
        ["cls", "Content risk classifier", 2, 0.16, "service"],
        ["mt", "Translation service", 2, 0.42, "model"],
        ["qe", "Quality estimation", 2, 0.68, "service"],
        ["rev", "Review queue", 2, 0.94, "service"],
        ["term", "Terminology & memory", 3, 0.3, "data"],
        ["appr", "Approved translations", 3, 0.62, "data", "Legal, financial, safety"],
        ["locale", "Locale rules", 3, 0.9, "data"],
        ["kb", "Knowledge base", 4, 0.4, "external"],
      ],
      [
        "cust>gw",
        "agent>gw",
        "gw>cls",
        "cls>appr:high risk content",
        "cls>mt:general content",
        "term>mt",
        "mt>qe",
        "qe>cust:if confident",
        "qe>rev:if uncertain",
        "rev>loc",
        "loc>term:corrections",
        "loc>appr",
        "locale>gw",
        "kb>appr",
      ],
    ),
    stack: [
      { group: "Consistency", items: ["Terminology base", "Translation memory", "Enforced product vocabulary"] },
      { group: "Risk", items: ["Content risk classification", "Approved-only legal and safety translations", "Routing rules"] },
      { group: "Quality", items: ["Per-segment quality estimation", "Pre-delivery review", "Localisation feedback loop"] },
    ],
    integrations: ["Knowledge base and help centre", "Support platforms", "Localisation management systems"],
    outcomes: [
      "Product and legal terminology is consistent across every language.",
      "Legally significant content is never machine-generated at the point of delivery.",
      "Low-confidence translations are reviewed before a customer sees them.",
    ],
    risks: [
      { risk: "A mistranslation creates a binding commitment.", mitigation: "Legal, financial and safety content is served only from human-approved translations." },
      { risk: "Terminology drifts as products change.", mitigation: "Terminology base is owned by localisation with review corrections feeding directly into it." },
      { risk: "Review becomes a bottleneck.", mitigation: "Thresholds are tuned per language against measured quality, so review effort concentrates where the model is genuinely weaker." },
    ],
    tags: ["Translation", "Localisation", "Customer support", "Quality estimation", "Risk tiering"],
  },

  {
    ref: "AI-030",
    slug: "personalisation-recommendation-platform",
    title: "Personalisation and recommendation platform",
    tagline: "Relevance that does not depend on knowing too much.",
    practice: "ai",
    recordClass: "completed",
    industry: "Retail & media",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Recommendation systems narrow quickly: they learn what a person clicked and show more of it, which looks good on click-through and erodes discovery and long-term value. They also depend on behavioural data that privacy regulation and platform changes increasingly restrict.",
    approach:
      "Optimise for the outcome the business actually wants and work with less data. Content and context signals carry cold start so a useful experience does not require a behavioural history; exploration is deliberate and budgeted rather than accidental; and business rules — margin, availability, editorial, compliance — are applied as constraints rather than being learned implicitly by the model.",
    phases: [
      {
        name: "Objective and constraint definition",
        detail:
          "Define the optimisation target in business terms — long-term value, retention, margin — and express availability, editorial and compliance rules as explicit constraints.",
        artefacts: ["Objective definition", "Constraint catalogue", "Proxy metric mapping"],
      },
      {
        name: "Candidate generation and cold start",
        detail:
          "Generate candidates from content similarity, context and behaviour, so a new user or item has a sensible experience without behavioural history.",
        artefacts: ["Candidate sources", "Content embeddings", "Cold start strategy"],
      },
      {
        name: "Ranking with budgeted exploration",
        detail:
          "Rank candidates against the objective with an explicit exploration budget, and apply diversity controls that prevent collapse into narrow repetition.",
        artefacts: ["Ranking model", "Exploration budget", "Diversity controls"],
      },
      {
        name: "Experimentation and privacy",
        detail:
          "Measure through controlled experiments on long-horizon metrics, with consent-aware personalisation that degrades gracefully when behavioural data is unavailable.",
        artefacts: ["Experiment framework", "Long-horizon metrics", "Consent-aware degradation"],
      },
    ],
    architecture: arch(
      [
        ["user", "Users", 0, 0.25, "client"],
        ["mkt", "Merchandising & editorial", 0, 0.62, "client"],
        ["data", "Data science", 0, 0.9, "client"],
        ["gw", "Serving gateway", 1, 0.4, "edge", "Consent aware"],
        ["cand", "Candidate generation", 2, 0.16, "service"],
        ["rank", "Ranking", 2, 0.42, "model"],
        ["cons", "Constraint application", 2, 0.68, "service", "Margin, availability, editorial"],
        ["exp", "Experimentation", 2, 0.94, "service"],
        ["emb", "Content embeddings", 3, 0.25, "data"],
        ["beh", "Behaviour signals", 3, 0.55, "data", "Consent scoped"],
        ["metrics", "Long-horizon metrics", 3, 0.88, "data"],
        ["cat", "Catalogue & inventory", 4, 0.5, "external"],
      ],
      [
        "user>gw",
        "gw>cand",
        "emb>cand:content similarity",
        "beh>cand:when consented",
        "cand>rank",
        "rank>cons",
        "cat>cons:availability",
        "mkt>cons:editorial rules",
        "cons>user:final slate",
        "gw>exp:assignment",
        "user~metrics",
        "metrics>exp",
        "exp>data",
      ],
    ),
    stack: [
      { group: "Candidates", items: ["Content embeddings", "Context signals", "Consent-scoped behaviour", "Cold start strategy"] },
      { group: "Ranking", items: ["Business objective optimisation", "Budgeted exploration", "Diversity controls"] },
      { group: "Control", items: ["Explicit business constraints", "Experimentation on long-horizon metrics", "Consent-aware degradation"] },
    ],
    integrations: ["Catalogue and inventory", "Consent management", "Analytics and experimentation", "Content management"],
    outcomes: [
      "A useful experience exists before any behavioural history is available.",
      "Business rules are constraints rather than patterns the model has to infer.",
      "Exploration is a budgeted decision, so relevance does not collapse into repetition.",
    ],
    risks: [
      { risk: "Click-through improves while long-term value falls.", mitigation: "Experiments are evaluated on long-horizon retention and value metrics, with click-through treated as a diagnostic." },
      { risk: "Loss of behavioural data degrades the system sharply.", mitigation: "Content and context signals carry the experience, so behavioural data improves rather than enables it." },
      { risk: "Recommendations become narrow and repetitive.", mitigation: "Explicit diversity controls and exploration budget, monitored as first-class metrics." },
    ],
    tags: ["Recommendation", "Personalisation", "Privacy", "Experimentation", "Ranking"],
  },

  {
    ref: "AI-031",
    slug: "dynamic-pricing-platform",
    title: "Dynamic pricing platform",
    tagline: "Pricing that moves with demand and still passes a fairness review.",
    practice: "ai",
    recordClass: "completed",
    industry: "Retail & travel",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Dynamic pricing maximises revenue and generates the headlines that destroy trust. Technically it is an optimisation problem; commercially it is a reputational one, because a price that moves for the wrong reason — or appears to differ by who is asking — is a story before it is a complaint.",
    approach:
      "Constrain the optimiser with policy that is written before the model runs. Prices respond to demand, inventory and competition within guardrails covering rate of change, floors and ceilings, and protected contexts where prices must not move. Every price carries the factors that produced it, so a customer question or a regulatory enquiry has an answer, and simulation runs before any policy change reaches customers.",
    phases: [
      {
        name: "Pricing policy and guardrails",
        detail:
          "Define floors, ceilings, maximum rate of change, and contexts where prices must not vary, agreed with commercial, legal and brand before modelling begins.",
        artefacts: ["Pricing policy", "Guardrail definitions", "Protected contexts"],
      },
      {
        name: "Demand and elasticity modelling",
        detail:
          "Model demand response and elasticity by segment and context, incorporating inventory position, competitor signals and seasonality.",
        artefacts: ["Elasticity models", "Competitor signal intake", "Inventory coupling"],
      },
      {
        name: "Constrained optimisation",
        detail:
          "Optimise within the guardrails rather than clipping afterwards, so the recommended price is always policy-compliant by construction.",
        artefacts: ["Constrained optimiser", "Objective definition", "Compliance by construction"],
      },
      {
        name: "Explanation, simulation and audit",
        detail:
          "Record the factors behind every price, simulate policy changes against historic demand before release, and retain a full price history for audit.",
        artefacts: ["Price explanation records", "Simulation harness", "Price audit trail"],
      },
    ],
    architecture: arch(
      [
        ["cust", "Customers", 0, 0.22, "client"],
        ["comm", "Commercial team", 0, 0.56, "client"],
        ["legal", "Legal & brand", 0, 0.88, "client"],
        ["gw", "Pricing API", 1, 0.35, "edge"],
        ["pol", "Policy & guardrails", 2, 0.16, "service", "Defined before modelling"],
        ["el", "Elasticity model", 2, 0.42, "model"],
        ["opt", "Constrained optimiser", 2, 0.68, "service"],
        ["sim", "Simulation harness", 2, 0.94, "service"],
        ["hist", "Price & factor history", 3, 0.4, "data", "Full audit trail"],
        ["inv", "Inventory position", 3, 0.72, "data"],
        ["comp", "Competitor signals", 4, 0.3, "external"],
        ["sales", "Sales systems", 4, 0.7, "external"],
      ],
      [
        "cust>gw:price request",
        "comm>pol",
        "legal>pol",
        "pol>opt:hard constraints",
        "comp>el",
        "inv>opt",
        "el>opt",
        "opt>gw:compliant price",
        "gw>hist:price + factors",
        "gw>sales",
        "pol>sim",
        "hist>sim:historic demand",
        "sim>comm:policy impact",
      ],
    ),
    stack: [
      { group: "Policy", items: ["Floors and ceilings", "Rate-of-change limits", "Protected contexts", "Agreed before modelling"] },
      { group: "Modelling", items: ["Segment elasticity", "Inventory coupling", "Competitor signals", "Seasonality"] },
      { group: "Assurance", items: ["Constrained optimisation", "Per-price factor records", "Policy simulation", "Full price audit trail"] },
    ],
    integrations: ["Sales and booking systems", "Inventory management", "Competitor price feeds", "Analytics"],
    outcomes: [
      "Recommended prices are policy-compliant by construction rather than clipped afterwards.",
      "Every price can be explained by the factors that produced it.",
      "Policy changes are simulated against historic demand before customers see them.",
    ],
    risks: [
      { risk: "Prices appear to differ by individual.", mitigation: "Personal attributes are excluded from pricing features, and protected contexts are enforced in the optimiser." },
      { risk: "Rapid price movement damages trust.", mitigation: "Rate-of-change limits are hard constraints, agreed with brand and legal before modelling." },
      { risk: "A policy change has unintended consequences.", mitigation: "Simulation against historic demand is required before any policy change is released." },
    ],
    tags: ["Pricing", "Constrained optimisation", "Fairness", "Simulation", "Auditability"],
  },

  {
    ref: "AI-032",
    slug: "synthetic-data-platform",
    title: "Synthetic data generation platform",
    tagline: "Realistic test data that cannot be traced back to a real person.",
    practice: "ai",
    recordClass: "completed",
    industry: "Data & privacy",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Teams need realistic data to build and test with, and production data in a development environment is a breach waiting to happen. Naive anonymisation preserves re-identification risk, while poor-quality synthetic data produces systems that work in testing and fail on real inputs.",
    approach:
      "Treat utility and privacy as two measured properties, not one claim. Generators preserve the distributions and referential relationships that make data useful, while privacy is quantified through membership inference and attribute disclosure testing. Every dataset ships with both scores, so a team can see what they are getting rather than trusting a label.",
    phases: [
      {
        name: "Source profiling and schema",
        detail:
          "Profile distributions, correlations, referential integrity and edge cases, including the rare records that break systems in production.",
        artefacts: ["Data profile", "Relationship map", "Edge case catalogue"],
      },
      {
        name: "Generation with referential integrity",
        detail:
          "Generate data that preserves distributions, cross-table relationships and temporal consistency, so a synthetic customer has a coherent history.",
        artefacts: ["Generation models", "Referential integrity", "Temporal consistency"],
      },
      {
        name: "Privacy measurement",
        detail:
          "Test membership inference and attribute disclosure risk, with differential privacy applied where guarantees are required rather than claimed.",
        artefacts: ["Privacy test suite", "Risk scores", "Differential privacy options"],
      },
      {
        name: "Utility measurement and delivery",
        detail:
          "Measure utility by training models on synthetic and evaluating on real, publish both scores with every dataset, and deliver through a self-service catalogue.",
        artefacts: ["Utility benchmarks", "Dataset scorecards", "Self-service catalogue"],
      },
    ],
    architecture: arch(
      [
        ["dev", "Development teams", 0, 0.22, "client"],
        ["ds", "Data science", 0, 0.56, "client"],
        ["priv", "Privacy office", 0, 0.88, "client"],
        ["cat", "Dataset catalogue", 1, 0.4, "edge", "Self service"],
        ["prof", "Source profiling", 2, 0.16, "service"],
        ["gen", "Generation engine", 2, 0.42, "model"],
        ["pt", "Privacy testing", 2, 0.68, "service"],
        ["ut", "Utility testing", 2, 0.94, "service"],
        ["src", "Production data", 3, 0.2, "data", "Controlled access"],
        ["syn", "Synthetic datasets", 3, 0.58, "data", "With scorecards"],
        ["score", "Scorecards", 3, 0.9, "data"],
        ["envs", "Development environments", 4, 0.55, "external"],
      ],
      [
        "src>prof:controlled",
        "prof>gen",
        "gen>syn",
        "syn>pt",
        "src>pt:membership testing",
        "syn>ut",
        "src>ut:real evaluation set",
        "pt>score",
        "ut>score",
        "score>cat",
        "syn>cat",
        "cat>dev",
        "cat>ds",
        "score>priv",
        "cat>envs",
      ],
    ),
    stack: [
      { group: "Generation", items: ["Distribution-preserving models", "Referential integrity across tables", "Temporal consistency", "Edge case preservation"] },
      { group: "Privacy", items: ["Membership inference testing", "Attribute disclosure risk", "Differential privacy where required"] },
      { group: "Delivery", items: ["Train-on-synthetic / test-on-real utility", "Published scorecards", "Self-service catalogue"] },
    ],
    integrations: ["Production data stores under controlled access", "Development and test environments", "Privacy governance systems"],
    outcomes: [
      "Every synthetic dataset ships with measured privacy and utility scores.",
      "Referential and temporal consistency make the data usable for real integration testing.",
      "Privacy is tested rather than asserted.",
    ],
    risks: [
      { risk: "Synthetic data leaks real records.", mitigation: "Membership inference and attribute disclosure testing on every dataset, with differential privacy where guarantees are needed." },
      { risk: "Low utility means teams go back to production data.", mitigation: "Utility is measured by training on synthetic and evaluating on real, and published so teams can judge before adopting." },
      { risk: "Rare edge cases are smoothed away.", mitigation: "Edge cases are catalogued during profiling and preserved explicitly in generation." },
    ],
    tags: ["Synthetic data", "Privacy", "Testing", "Differential privacy", "Data governance"],
  },

  {
    ref: "AI-033",
    slug: "federated-learning-health",
    title: "Federated learning for health research",
    tagline: "Training across hospitals that will never share a patient record.",
    practice: "ai",
    recordClass: "completed",
    industry: "Healthcare research",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Clinical models need data from many institutions to generalise, and no institution will send patient data to another. Federated training solves the movement problem and introduces new ones: updates can leak information, participating sites have very different data distributions, and the resulting model's governance is unclear.",
    approach:
      "Train where the data is, and protect the updates as carefully as the data. Model updates are aggregated with secure aggregation so no individual site's contribution is visible, and privacy accounting bounds what the process can reveal in total. Heterogeneity between sites is handled explicitly in the aggregation, and per-site performance is reported so a model is not adopted where it does not work.",
    phases: [
      {
        name: "Federation governance",
        detail:
          "Agree participation terms, model ownership, publication rights and withdrawal mechanics before any training, since these are harder to settle afterwards.",
        artefacts: ["Federation agreement", "Ownership terms", "Withdrawal mechanics"],
      },
      {
        name: "Harmonisation and site readiness",
        detail:
          "Harmonise schemas and clinical coding across sites, assess data quality, and characterise distribution differences before training rather than discovering them in results.",
        artefacts: ["Schema harmonisation", "Quality assessment", "Distribution characterisation"],
      },
      {
        name: "Secure aggregation and privacy accounting",
        detail:
          "Aggregate updates so individual contributions are not visible, with differential privacy accounting bounding cumulative disclosure across rounds.",
        artefacts: ["Secure aggregation", "Privacy budget accounting", "Round protocol"],
      },
      {
        name: "Heterogeneity handling and evaluation",
        detail:
          "Handle non-identical distributions in aggregation, and evaluate per site as well as globally so adoption decisions are informed by local performance.",
        artefacts: ["Heterogeneity-aware aggregation", "Per-site evaluation", "Adoption guidance"],
      },
    ],
    architecture: arch(
      [
        ["s1", "Hospital A", 0, 0.16, "client"],
        ["s2", "Hospital B", 0, 0.4, "client"],
        ["s3", "Hospital C", 0, 0.64, "client"],
        ["gov", "Federation governance", 0, 0.9, "client"],
        ["coord", "Training coordinator", 1, 0.45, "service", "Never sees raw data"],
        ["agg", "Secure aggregation", 2, 0.3, "service"],
        ["priv", "Privacy accounting", 2, 0.62, "service"],
        ["eval", "Per-site evaluation", 2, 0.9, "service"],
        ["local", "Local training nodes", 3, 0.25, "service", "Inside each institution"],
        ["model", "Global model registry", 3, 0.62, "data"],
        ["budget", "Privacy budget ledger", 3, 0.9, "data"],
      ],
      [
        "s1>local",
        "s2>local",
        "s3>local",
        "coord>local:round instructions",
        "local>agg:masked updates",
        "agg>model:aggregated only",
        "agg>priv",
        "priv>budget",
        "budget>coord:halt when exhausted",
        "model>eval",
        "local>eval:local test sets",
        "eval>gov:per-site performance",
        "gov>coord:participation terms",
      ],
    ),
    stack: [
      { group: "Training", items: ["Local training inside institutions", "Round coordination", "Heterogeneity-aware aggregation"] },
      { group: "Privacy", items: ["Secure aggregation", "Differential privacy accounting", "Cumulative budget ledger"] },
      { group: "Governance", items: ["Federation agreement", "Per-site evaluation", "Withdrawal mechanics", "Adoption guidance"] },
    ],
    integrations: ["Institutional clinical data warehouses", "Identity federation", "Model registries"],
    outcomes: [
      "No patient record leaves its institution, and no individual site's update is visible.",
      "Cumulative privacy disclosure is bounded and accounted across rounds.",
      "Per-site performance is reported, so a model is not adopted where it underperforms.",
    ],
    risks: [
      { risk: "Model updates leak information about training data.", mitigation: "Secure aggregation plus differential privacy accounting, with training halting when the budget is exhausted." },
      { risk: "Site heterogeneity produces a model that suits no one.", mitigation: "Distributions are characterised before training and handled in aggregation, with per-site evaluation informing adoption." },
      { risk: "A site withdraws after contributing.", mitigation: "Withdrawal mechanics are agreed up front, including what happens to models already trained." },
    ],
    tags: ["Federated learning", "Healthcare", "Differential privacy", "Secure aggregation", "Governance"],
  },

  {
    ref: "AI-034",
    slug: "knowledge-graph-reasoning",
    title: "Knowledge graph and LLM reasoning",
    tagline: "Questions that need three joins and a definition nobody wrote down.",
    practice: "ai",
    recordClass: "completed",
    industry: "Enterprise software",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Many enterprise questions are relational rather than textual — which suppliers sit behind our top ten products, which systems would a given outage affect, which customers are exposed to a changed regulation. Retrieval over documents cannot answer these, and the underlying facts are scattered across systems that model the same entity differently.",
    approach:
      "Build the graph from the systems of record and let the model translate questions into queries rather than invent answers. Entity resolution produces a maintained graph with provenance on every edge; natural language questions compile to graph queries that execute deterministically; and results come back with the path that produced them, so an answer can be inspected rather than believed.",
    phases: [
      {
        name: "Ontology and entity resolution",
        detail:
          "Define a pragmatic ontology for the entities and relationships the business asks about, and resolve entities across systems with confidence and provenance on every link.",
        artefacts: ["Ontology", "Entity resolution", "Provenance model"],
      },
      {
        name: "Graph construction and maintenance",
        detail:
          "Build and continuously update the graph from systems of record via change data capture, with conflicting assertions represented rather than silently resolved.",
        artefacts: ["Ingestion pipelines", "CDC updates", "Conflict representation"],
      },
      {
        name: "Question to query compilation",
        detail:
          "Translate natural language into graph queries against a known schema, executing deterministically so the answer is computed rather than generated.",
        artefacts: ["Query compilation", "Schema grounding", "Validation before execution"],
      },
      {
        name: "Explained results and feedback",
        detail:
          "Return results with the traversal path and source provenance, and route corrections to the owning system rather than patching the graph.",
        artefacts: ["Path explanation", "Provenance display", "Correction routing"],
      },
    ],
    architecture: arch(
      [
        ["user", "Business users", 0, 0.22, "client"],
        ["analyst", "Analysts", 0, 0.56, "client"],
        ["own", "System owners", 0, 0.88, "client"],
        ["gw", "Query gateway", 1, 0.4, "edge"],
        ["nl", "Query compilation", 2, 0.18, "model", "NL to graph query"],
        ["exec", "Graph execution", 2, 0.45, "service", "Deterministic"],
        ["expl", "Path explanation", 2, 0.72, "service"],
        ["res", "Entity resolution", 2, 0.95, "service"],
        ["graph", "Knowledge graph", 3, 0.35, "data", "Provenance per edge"],
        ["cdc", "Change data capture", 3, 0.72, "service"],
        ["sys", "Systems of record", 4, 0.5, "external"],
      ],
      [
        "user>gw",
        "analyst>gw",
        "gw>nl",
        "nl>exec:validated query",
        "exec>graph",
        "exec>expl",
        "expl>user:answer + traversal path",
        "sys~cdc",
        "cdc>res",
        "res>graph",
        "expl>own:corrections",
        "own>sys:fix at source",
      ],
    ),
    stack: [
      { group: "Graph", items: ["Pragmatic ontology", "Entity resolution with confidence", "Per-edge provenance", "Conflict representation"] },
      { group: "Query", items: ["Natural language to graph query compilation", "Schema grounding", "Deterministic execution", "Pre-execution validation"] },
      { group: "Trust", items: ["Traversal path explanation", "Source provenance", "Correction routed to source systems"] },
    ],
    integrations: ["Systems of record via CDC", "Identity and access", "Data catalogue", "BI tools"],
    outcomes: [
      "Relational questions are answered by executing a query, not by generating prose.",
      "Every answer shows the path and sources that produced it.",
      "Corrections go to the owning system, so the graph does not drift from reality.",
    ],
    risks: [
      { risk: "Entity resolution merges distinct entities.", mitigation: "Confidence and provenance on every link, with low-confidence merges surfaced rather than applied silently." },
      { risk: "Query compilation produces a valid but wrong query.", mitigation: "Compiled queries are validated against the schema and shown with the answer, so an analyst can check the question was understood." },
      { risk: "The graph becomes a stale second copy.", mitigation: "Continuous CDC updates from systems of record, with freshness per source visible in results." },
    ],
    tags: ["Knowledge graph", "Entity resolution", "Query generation", "Provenance", "Enterprise data"],
  },

  {
    ref: "AI-035",
    slug: "molecular-screening-drug-discovery",
    title: "Molecular screening for drug discovery",
    tagline: "Narrowing a billion candidates to the hundred worth making.",
    practice: "ai",
    recordClass: "completed",
    industry: "Life sciences",
    period: "2026",
    role: "Solutions architect — authored design",
    problem:
      "Early discovery searches a chemical space far larger than any laboratory can test, so the bottleneck is deciding what to synthesise. Computational screening generates candidate lists quickly and is often wrong in ways that only appear after months of bench work — and the model cannot tell you which predictions it is wrong about.",
    approach:
      "Design the loop, not just the model. Screening cascades from cheap filters to expensive simulation so compute is spent where it changes a decision, predictions carry calibrated uncertainty, and selection explicitly balances expected value against information gain — because a batch that teaches you something is worth more than one that confirms what you knew. Experimental results feed back into the next round.",
    phases: [
      {
        name: "Chemical space and filtering",
        detail:
          "Define the accessible chemical space with synthesisability and property filters applied before expensive methods, removing candidates that could never be made.",
        artefacts: ["Space definition", "Synthesisability filters", "Property constraints"],
      },
      {
        name: "Cascaded prediction",
        detail:
          "Stage predictions from fast learned models to physics-based simulation, with each stage narrowing the set so expensive compute runs on few candidates.",
        artefacts: ["Cascade design", "Stage thresholds", "Compute budget allocation"],
      },
      {
        name: "Calibrated uncertainty and selection",
        detail:
          "Report calibrated uncertainty per prediction and select batches balancing expected value with information gain, including deliberate exploration.",
        artefacts: ["Uncertainty calibration", "Batch selection", "Exploration policy"],
      },
      {
        name: "Experimental feedback loop",
        detail:
          "Capture bench results against predictions, retrain on the growing in-house dataset, and track prospective accuracy as the honest measure of whether the system works.",
        artefacts: ["Result capture", "Retraining loop", "Prospective accuracy tracking"],
      },
    ],
    architecture: arch(
      [
        ["chem", "Medicinal chemists", 0, 0.25, "client"],
        ["bio", "Biologists", 0, 0.6, "client"],
        ["lead", "Programme leads", 0, 0.9, "client"],
        ["gw", "Discovery workspace", 1, 0.4, "edge"],
        ["filt", "Filtering", 2, 0.14, "service", "Synthesisability, properties"],
        ["pred", "Learned prediction", 2, 0.38, "model", "Fast, calibrated"],
        ["sim", "Physics simulation", 2, 0.62, "service", "Expensive, few candidates"],
        ["sel", "Batch selection", 2, 0.9, "service", "Value and information gain"],
        ["space", "Chemical space", 3, 0.25, "data"],
        ["res", "Experimental results", 3, 0.62, "data"],
        ["track", "Prospective accuracy", 3, 0.9, "data"],
        ["lab", "Synthesis & assay", 4, 0.6, "external"],
      ],
      [
        "chem>gw",
        "bio>gw",
        "space>filt",
        "filt>pred",
        "pred>sim:top candidates only",
        "sim>sel",
        "pred>sel:with uncertainty",
        "sel>chem:proposed batch",
        "chem>lab:synthesis",
        "lab>res:assay results",
        "res>pred:retraining",
        "res>track",
        "track>lead:prospective accuracy",
      ],
    ),
    stack: [
      { group: "Screening", items: ["Synthesisability and property filters", "Cascaded prediction stages", "Physics-based simulation", "Compute budget allocation"] },
      { group: "Decision", items: ["Calibrated uncertainty", "Expected value and information gain", "Deliberate exploration"] },
      { group: "Learning", items: ["Experimental result capture", "Retraining on in-house data", "Prospective accuracy tracking"] },
    ],
    integrations: ["Compound libraries", "Laboratory information systems", "High-performance compute", "Assay data systems"],
    outcomes: [
      "Expensive simulation runs only on candidates that survived cheap filters.",
      "Batch selection balances value against learning, so each round improves the next.",
      "Prospective accuracy is tracked, which is the only honest measure in discovery.",
    ],
    risks: [
      { risk: "Retrospective accuracy does not transfer to new chemical space.", mitigation: "Prospective accuracy on synthesised batches is the reported metric, with distribution shift from training space monitored." },
      { risk: "The model is confidently wrong on novel scaffolds.", mitigation: "Calibrated uncertainty with explicit out-of-distribution detection, and exploration budget allocated to novel regions." },
      { risk: "Candidates are predicted well but cannot be synthesised.", mitigation: "Synthesisability filters are applied before prediction, not after selection." },
    ],
    tags: ["Drug discovery", "Active learning", "Uncertainty", "Simulation", "Life sciences"],
  },
];
