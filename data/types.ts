/**
 * Shared content types for the portfolio.
 *
 * Status says what state a piece of work is in. Nothing is ever "pending".
 *  - "delivered"       — shipped for a client and running in production.
 *  - "completed"       — the architecture was authored end to end.
 *  - "in-development"  — build is under way.
 *  - "ideation"        — being shaped.
 */
export type RecordStatus =
  | "delivered"
  | "completed"
  | "in-development"
  | "ideation";

/** Kept as an alias so existing record literals stay valid. */
export type RecordClass = RecordStatus;

export type Practice = "engineering" | "ai";

export interface ArchNode {
  /** Stable id, referenced by edges. */
  id: string;
  /** Short label drawn inside the node. */
  label: string;
  /** Layer index, 0 = top of the drawing (edge/clients). */
  layer: number;
  /** Position within the layer, 0..1, left to right. */
  pos: number;
  /** Visual role. */
  kind: "client" | "edge" | "service" | "data" | "external" | "model" | "ops";
  /** Optional one-line annotation shown on hover. */
  note?: string;
}

export interface ArchEdge {
  from: string;
  to: string;
  /** Protocol or contract annotation drawn on the trace. */
  label?: string;
  /** Dashed traces mark asynchronous or event-driven paths. */
  async?: boolean;
}

export interface Architecture {
  nodes: ArchNode[];
  edges: ArchEdge[];
}

export interface SolutionPhase {
  name: string;
  /** What is actually built in this phase. */
  detail: string;
  /** Concrete artefacts produced. */
  artefacts: string[];
}

export interface ProjectRecord {
  /** Register id, e.g. ENG-014 / AI-007. Rendered in the UI. */
  ref: string;
  slug: string;
  title: string;
  /** One line, plain language, what the thing is. */
  tagline: string;
  practice: Practice;
  recordClass: RecordStatus;
  /** Industry vertical. Drives filtering. */
  industry: string;
  /** For delivered work: the client or employer context. */
  context?: string;
  /** For delivered work: period. For blueprints: authored year. */
  period: string;
  /** Nidhish's role on the engagement. */
  role: string;
  /** The business or operational problem, in the reader's language. */
  problem: string;
  /** The approach taken, 2–4 sentences, technical and specific. */
  approach: string;
  /** Full build breakdown, ground up. */
  phases: SolutionPhase[];
  /** Architecture drawing rendered as a live schematic. */
  architecture: Architecture;
  /** Technology choices with the reason each was chosen. */
  stack: { group: string; items: string[] }[];
  /** Systems this integrates with. */
  integrations?: string[];
  /** Delivered: measured results. Blueprint: target operating numbers. */
  outcomes: string[];
  /** Known risks and the mitigation designed for each. */
  risks: { risk: string; mitigation: string }[];
  /** Searchable tags. */
  tags: string[];
  /** Pulled onto the home page. */
  featured?: boolean;
}

export interface SkillGroup {
  name: string;
  /** What this group buys the business, one line. */
  intent: string;
  skills: { name: string; depth: 1 | 2 | 3; note?: string }[];
}

export interface Role {
  title: string;
  org: string;
  location: string;
  start: string;
  end: string;
  current?: boolean;
  summary: string;
  points: string[];
  stack: string[];
}
