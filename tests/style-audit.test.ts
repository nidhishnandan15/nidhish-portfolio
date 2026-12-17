import { describe, expect, it } from "vitest";
import { audit, definedClasses, structure, usedClasses } from "../scripts/style-audit.mjs";

const src = (text: string, file = "x.tsx") => [{ file, text }];

describe("style audit — catches the faults that shipped", () => {
  it("fails a class used in markup that no rule defines", () => {
    const r = audit({
      css: ".btn { color: red }",
      sources: src('<div className="trust-items" />'),
    });
    expect(r.undefinedClasses.map((c: { name: string }) => c.name)).toEqual(["trust-items"]);
  });

  it("passes a class that is defined", () => {
    const r = audit({ css: ".btn { color: red }", sources: src('<a className="btn" />') });
    expect(r.undefinedClasses).toEqual([]);
  });

  it("fails a var() that nothing declares", () => {
    const r = audit({ css: ":root { --a: 1 } .x { color: var(--nope) }", sources: src('<i className="x" />') });
    expect(r.unresolvedTokens).toEqual(["--nope"]);
  });

  it("accepts a token declared by next/font rather than the stylesheet", () => {
    const r = audit({
      css: ".x { font-family: var(--font-display) }",
      sources: src('const display = { variable: "--font-display" };\n<i className="x" />'),
    });
    expect(r.unresolvedTokens).toEqual([]);
  });
});

describe("style audit — does not cry wolf", () => {
  it("reads both arms of a conditional className", () => {
    const used = usedClasses(src('<i className={on ? "a" : "b"} />'));
    expect([...used.keys()].sort()).toEqual(["a", "b"]);
  });

  it("reads the static parts of a template literal and ignores the holes", () => {
    const used = usedClasses(src("<i className={`btn ${tone} wide`} />"));
    expect([...used.keys()].sort()).toEqual(["btn", "wide"]);
  });

  it("claims nothing for a className it cannot know", () => {
    expect([...usedClasses(src("<i className={styles.card} />")).keys()]).toEqual([]);
    expect([...usedClasses(src("<i className={cls} />")).keys()]).toEqual([]);
  });

  it("sees classes added imperatively", () => {
    expect([...usedClasses(src('el.classList.add("is-open");')).keys()]).toEqual(["is-open"]);
  });

  it("reads compound, pseudo and nested selectors as definitions", () => {
    const d = definedClasses(`
      .a.b:hover::before { content: "" }
      @media (max-width: 40rem) { .c > .d { color: red } }
      [data-tone="warn"] .e { color: red }
    `);
    expect([...d].sort()).toEqual(["a", "b", "c", "d", "e"]);
  });

  it("is not fooled by a dot inside a CSS string", () => {
    const d = definedClasses('.real { content: ".fake" }');
    expect([...d]).toEqual(["real"]);
  });

  it("honours the allowlist", () => {
    const r = audit({
      css: "",
      sources: src('<i className="from-a-library" />'),
      allowClasses: new Set(["from-a-library"]),
    });
    expect(r.undefinedClasses).toEqual([]);
  });

  it("reports unused CSS without failing on it", () => {
    const r = audit({ css: ".ghost { color: red }", sources: src("<i />") });
    expect(r.unusedClasses).toEqual(["ghost"]);
    expect(r.undefinedClasses).toEqual([]);
  });
});

describe("style audit — structural validity", () => {
  it("accepts a balanced stylesheet", () => {
    expect(structure(".a { color: red } @media (min-width: 1px) { .b { color: red } }")).toEqual([]);
  });

  it("catches a block that is never closed", () => {
    expect(structure("@media (min-width: 1px) { .a { color: red }")).toEqual(["1 block(s) never closed"]);
  });

  it("catches a stray closing brace", () => {
    expect(structure(".a { color: red } }")[0]).toMatch(/unmatched/);
  });

  it("is not fooled by braces inside comments or strings", () => {
    expect(structure('.a { content: "{" } /* } */')).toEqual([]);
  });

  it("fails the audit, not just the report", () => {
    const r = audit({ css: ".a { color: red", sources: [{ file: "x.tsx", text: '<i className="a" />' }] });
    expect(r.structureErrors.length).toBe(1);
  });
});
