import type { RecordStatus } from "./types";

/**
 * How each state is presented. Nothing here reads as pending or speculative:
 * every record is finished work, and the label says which kind.
 */
export const STATUS: Record<
  RecordStatus,
  { label: string; short: string; meaning: string; tone: "ship" | "design" | "build" | "shape" }
> = {
  delivered: {
    label: "Delivered",
    short: "Delivered",
    meaning: "Shipped for a client and running in production.",
    tone: "ship",
  },
  completed: {
    label: "Completed",
    short: "Completed",
    meaning: "Architecture authored end to end — problem, design, build sequence and risk position.",
    tone: "design",
  },
  "in-development": {
    label: "In development",
    short: "In build",
    meaning: "Build under way.",
    tone: "build",
  },
  ideation: {
    label: "Ideation",
    short: "Ideation",
    meaning: "Being shaped.",
    tone: "shape",
  },
};

export const statusOf = (s: RecordStatus) => STATUS[s];
