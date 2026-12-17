import { describe, expect, it } from "vitest";
import { methodCounts, stages, threads } from "@/data/methodology";

describe("methodology", () => {
  it("has an ordered, gap-free delivery spine", () => {
    expect(stages.length).toBeGreaterThanOrEqual(5);
    stages.forEach((s, i) => {
      expect(s.step).toBe(String(i + 1).padStart(2, "0"));
    });
  });

  it("gives every stage an intent, body, practice and artefacts", () => {
    for (const s of stages) {
      expect(s.name.length).toBeGreaterThan(3);
      expect(s.intent.endsWith(".")).toBe(true);
      expect(s.body.length).toBeGreaterThan(200);
      expect(s.practice.length).toBeGreaterThanOrEqual(5);
      expect(s.artefacts.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("gives every cross-cutting thread an intent, body and practice", () => {
    expect(threads.length).toBeGreaterThanOrEqual(2);
    for (const t of threads) {
      expect(t.intent.endsWith(".")).toBe(true);
      expect(t.body.length).toBeGreaterThan(200);
      expect(t.practice.length).toBeGreaterThanOrEqual(5);
    }
  });

  it("keeps the displayed counts derived, not hardcoded", () => {
    const practices =
      stages.reduce((n, s) => n + s.practice.length, 0) +
      threads.reduce((n, t) => n + t.practice.length, 0);
    expect(methodCounts.practices).toBe(practices);
    expect(methodCounts.artefacts).toBe(
      stages.reduce((n, s) => n + s.artefacts.length, 0),
    );
    expect(methodCounts.stages).toBe(stages.length);
  });

  it("names no practice twice inside one stage", () => {
    for (const s of stages) {
      expect(new Set(s.practice).size).toBe(s.practice.length);
      expect(new Set(s.artefacts).size).toBe(s.artefacts.length);
    }
  });

  it("states where AI is not used, not only where it is", () => {
    const ai = threads.find((t) => t.name.includes("AI"));
    expect(ai).toBeDefined();
    expect(ai!.body).toMatch(/does not|not belong/i);
  });
});
