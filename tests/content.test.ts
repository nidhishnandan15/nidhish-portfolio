import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  aiProjects,
  allProjects,
  deliveredProjects,
  engineeringProjects,
  featuredProjects,
  neighbours,
  projectBySlug,
  registerCounts,
} from "@/data/projects";
import { STATUS, statusOf } from "@/data/status";
import { profile } from "@/data/profile";

/**
 * The site is 8,000+ lines of hand-written content. These tests exist because
 * the failure modes here are silent: a mistyped node id drops a connection from
 * a diagram, a duplicate slug shadows a page, a wrong count makes a claim on
 * the home page untrue. None of it throws at build time.
 */

describe("counts match what the site claims", () => {
  it("has 85 pieces of work", () => {
    expect(allProjects).toHaveLength(85);
    expect(registerCounts.total).toBe(85);
  });

  it("splits 50 engineering and 35 AI", () => {
    expect(engineeringProjects).toHaveLength(50);
    expect(aiProjects).toHaveLength(35);
    expect(engineeringProjects.length + aiProjects.length).toBe(allProjects.length);
  });

  it("splits 14 delivered and 71 completed", () => {
    expect(deliveredProjects).toHaveLength(14);
    expect(registerCounts.completed).toBe(71);
    expect(registerCounts.delivered + registerCounts.completed).toBe(85);
  });

  it("counts industries from the data rather than a literal", () => {
    const actual = new Set(allProjects.map((p) => p.industry)).size;
    expect(registerCounts.industries).toBe(actual);
  });
});

describe("identifiers are unique", () => {
  it("has no duplicate slugs, which would shadow a page", () => {
    const slugs = allProjects.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("has no duplicate references", () => {
    const refs = allProjects.map((p) => p.ref);
    expect(new Set(refs).size).toBe(refs.length);
  });

  it("uses URL-safe slugs", () => {
    const bad = allProjects.filter((p) => !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug));
    expect(bad.map((p) => p.slug)).toEqual([]);
  });

  it("numbers references by practice", () => {
    expect(engineeringProjects.every((p) => p.ref.startsWith("ENG-"))).toBe(true);
    expect(aiProjects.every((p) => p.ref.startsWith("AI-"))).toBe(true);
  });
});

describe("every record is complete enough to render", () => {
  it.each(["title", "tagline", "industry", "period", "role", "problem", "approach"] as const)(
    "has a non-empty %s",
    (field) => {
      const missing = allProjects.filter((p) => !String(p[field] ?? "").trim());
      expect(missing.map((p) => p.ref)).toEqual([]);
    },
  );

  it("has at least one phase, outcome, risk, stack group and tag", () => {
    const thin = allProjects.filter(
      (p) =>
        p.phases.length === 0 ||
        p.outcomes.length === 0 ||
        p.risks.length === 0 ||
        p.stack.length === 0 ||
        p.tags.length === 0,
    );
    expect(thin.map((p) => p.ref)).toEqual([]);
  });

  it("gives every phase at least one artefact", () => {
    const bad = allProjects.flatMap((p) =>
      p.phases.filter((ph) => ph.artefacts.length === 0).map((ph) => `${p.ref}: ${ph.name}`),
    );
    expect(bad).toEqual([]);
  });

  it("pairs every risk with a mitigation", () => {
    const bad = allProjects.flatMap((p) =>
      p.risks
        .filter((r) => !r.risk.trim() || !r.mitigation.trim())
        .map((r) => `${p.ref}: ${r.risk || "(empty risk)"}`),
    );
    expect(bad).toEqual([]);
  });
});

describe("architecture diagrams are internally consistent", () => {
  it("has nodes and edges on every record", () => {
    const empty = allProjects.filter(
      (p) => p.architecture.nodes.length === 0 || p.architecture.edges.length === 0,
    );
    expect(empty.map((p) => p.ref)).toEqual([]);
  });

  it("never references a node id that does not exist: a typo silently drops a connection", () => {
    const broken: string[] = [];
    for (const p of allProjects) {
      const ids = new Set(p.architecture.nodes.map((n) => n.id));
      for (const e of p.architecture.edges) {
        if (!ids.has(e.from)) broken.push(`${p.ref}: edge from "${e.from}"`);
        if (!ids.has(e.to)) broken.push(`${p.ref}: edge to "${e.to}"`);
      }
    }
    expect(broken).toEqual([]);
  });

  it("has unique node ids within a diagram", () => {
    const dup = allProjects
      .filter((p) => {
        const ids = p.architecture.nodes.map((n) => n.id);
        return new Set(ids).size !== ids.length;
      })
      .map((p) => p.ref);
    expect(dup).toEqual([]);
  });

  it("keeps every node position inside the drawing", () => {
    const out = allProjects.flatMap((p) =>
      p.architecture.nodes.filter((n) => n.pos < 0 || n.pos > 1).map((n) => `${p.ref}:${n.id}`),
    );
    expect(out).toEqual([]);
  });

  it("starts layers at zero and leaves no empty layer, so nothing renders as a gap", () => {
    const bad: string[] = [];
    for (const p of allProjects) {
      const layers = [...new Set(p.architecture.nodes.map((n) => n.layer))].sort((a, b) => a - b);
      if (layers[0] !== 0) bad.push(`${p.ref}: starts at layer ${layers[0]}`);
      layers.forEach((l, i) => {
        if (l !== i) bad.push(`${p.ref}: layer ${i} missing`);
      });
    }
    expect(bad).toEqual([]);
  });

  it("never connects a node to itself", () => {
    const loops = allProjects.flatMap((p) =>
      p.architecture.edges.filter((e) => e.from === e.to).map(() => p.ref),
    );
    expect(loops).toEqual([]);
  });
});

describe("status", () => {
  it("resolves a label and meaning for every status in use", () => {
    for (const p of allProjects) {
      const s = statusOf(p.recordClass);
      expect(s.label).toBeTruthy();
      expect(s.meaning).toBeTruthy();
    }
  });

  it("only uses statuses that read as finished work: nothing pending", () => {
    const used = new Set(allProjects.map((p) => p.recordClass));
    expect([...used].sort()).toEqual(["completed", "delivered"]);
  });

  it("defines a presentation for every declared status", () => {
    expect(Object.keys(STATUS).sort()).toEqual(
      ["completed", "delivered", "ideation", "in-development"].sort(),
    );
  });

  it("gives delivered work the context of who it was for", () => {
    const missing = deliveredProjects.filter((p) => !p.context);
    expect(missing.map((p) => p.ref)).toEqual([]);
  });
});

describe("lookups and navigation", () => {
  it("finds every record by its own slug", () => {
    for (const p of allProjects) {
      expect(projectBySlug(p.slug)?.ref).toBe(p.ref);
    }
  });

  it("returns undefined for an unknown slug", () => {
    expect(projectBySlug("no-such-thing")).toBeUndefined();
  });

  it("wraps around at both ends so navigation never dead-ends", () => {
    const first = allProjects[0];
    const last = allProjects[allProjects.length - 1];
    expect(neighbours(first.slug).prev?.ref).toBe(last.ref);
    expect(neighbours(last.slug).next?.ref).toBe(first.ref);
  });

  it("features a usable number of records, all of which exist", () => {
    expect(featuredProjects.length).toBeGreaterThanOrEqual(6);
    for (const p of featuredProjects) {
      expect(projectBySlug(p.slug)).toBeDefined();
    }
  });
});

describe("prose style", () => {
  it("uses no em dashes anywhere in the content", () => {
    // Heavy em-dash use is the commonest tell of machine-written copy, and
    // every one of these had a correct English alternative: a colon for an
    // elaboration, commas or brackets for an aside, a comma before a
    // dependent clause.
    const offenders: string[] = [];
    for (const p of allProjects) {
      const fields = [p.title, p.tagline, p.problem, p.approach, p.role, p.context,
                      p.industry, ...p.outcomes, ...p.phases.flatMap((x) => [x.name, x.detail, ...x.artefacts]),
                      ...p.risks.flatMap((r) => [r.risk, r.mitigation])];
      for (const f of fields) if (typeof f === "string" && f.includes("—")) offenders.push(`${p.ref}: ${f.slice(0, 60)}`);
    }
    expect(offenders).toEqual([]);
  });

  it("keeps em dashes out of package.json, escaped or not", async () => {
    // JSON may hold an em dash as the literal character or as the six-character
    // escape \u2014. The escape form reads as plain ASCII on disk, so a search
    // for the character alone walks straight past it, which is how one survived
    // the sweep that removed the rest.
    const { readFileSync } = await import("node:fs");
    const raw = readFileSync("package.json", "utf8");
    expect(raw, "package.json holds a literal em dash").not.toContain("\u2014");
    expect(raw, "package.json holds an escaped em dash").not.toContain("\\u2014");
  });
});

describe("brand mark", () => {
  it("ships both the mark and its retina source", async () => {
    const { existsSync, statSync } = await import("node:fs");
    for (const f of ["public/img/mark.webp", "public/img/mark@2x.webp"]) {
      expect(existsSync(f), `${f} is missing`).toBe(true);
      // a mark that grows past ~60KB is being served larger than it renders
      expect(statSync(f).size).toBeLessThan(60_000);
    }
  });
});

describe("contact details", () => {
  it("keeps every profile URL absolute and well formed", () => {
    for (const [k, v] of Object.entries({ linkedin: profile.linkedin, github: profile.github })) {
      expect(v, `${k} must be an absolute https URL`).toMatch(/^https:\/\/[^\s"']+$/);
      expect(() => new URL(v)).not.toThrow();
    }
  });

  it("never hardcodes a profile URL as display text", () => {
    // The contact page used to print linkedin.com/in/nidhishnandan beside an
    // href built from profile.linkedin. The two drifted apart and the site
    // advertised a LinkedIn account that was not his.
    const pages = ["app/contact/page.tsx", "components/Chrome.tsx", "app/page.tsx"];
    for (const f of pages) {
      const src = readFileSync(f, "utf8");
      expect(src, `${f} spells a profile URL out instead of reading profile.*`)
        .not.toMatch(/>\s*(www\.)?(linkedin\.com|github\.com)\//);
    }
  });
});
