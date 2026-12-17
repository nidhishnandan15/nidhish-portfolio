#!/usr/bin/env node
/**
 * CI gate. Fails the build when markup reaches for a class no rule defines,
 * or a declaration reads a custom property nothing declares.
 *
 * Unused CSS is reported but does not fail: a rule can legitimately be
 * waiting for markup, and a noisy gate gets switched off.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { audit } from "./style-audit.mjs";

const ROOT = new URL("..", import.meta.url).pathname;

/**
 * Classes applied by something other than this stylesheet. Each needs a
 * reason — an empty excuse here is how the gate stops meaning anything.
 */
const ALLOW = new Map([
  // (none today; the audit that introduced this script cleared them all)
]);

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    if (entry === "node_modules" || entry === ".next" || entry.startsWith(".")) continue;
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(tsx?|jsx?)$/.test(p)) out.push(p);
  }
  return out;
}

const sourceFiles = [
  ...walk(join(ROOT, "app")),
  ...walk(join(ROOT, "components")),
];
const sources = sourceFiles.map((file) => ({
  file: relative(ROOT, file),
  text: readFileSync(file, "utf8"),
}));

const cssFiles = sourceFiles.length
  ? [join(ROOT, "app", "globals.css")]
  : [];
const css = cssFiles.map((f) => readFileSync(f, "utf8")).join("\n");

const r = audit({ css, sources, allowClasses: new Set(ALLOW.keys()) });

const ok = (s) => `\x1b[32m${s}\x1b[0m`;
const bad = (s) => `\x1b[31m${s}\x1b[0m`;
const dim = (s) => `\x1b[2m${s}\x1b[0m`;

console.log(dim(`  ${r.counts.used} classes used · ${r.counts.defined} defined · ${r.counts.tokens} tokens`));

let failed = false;

if (r.structureErrors.length) {
  failed = true;
  console.log(bad(`\n  the stylesheet does not parse:`));
  for (const e of r.structureErrors) console.log(`    ${e}`);
  console.log(dim("    Everything after the damage is dropped by the browser."));
}

if (r.undefinedClasses.length) {
  failed = true;
  console.log(bad(`\n  ${r.undefinedClasses.length} class(es) used in markup but never defined:`));
  for (const c of r.undefinedClasses) {
    console.log(`    .${c.name}`);
    for (const f of c.files) console.log(dim(`        ${f}`));
  }
  console.log(dim("\n    Write the rule, or add it to ALLOW in scripts/check-styles.mjs with a reason."));
}

if (r.unresolvedTokens.length) {
  failed = true;
  console.log(bad(`\n  ${r.unresolvedTokens.length} custom propert(ies) referenced but never declared:`));
  for (const t of r.unresolvedTokens) console.log(`    var(${t})`);
}

if (r.unusedClasses.length) {
  console.log(dim(`\n  ${r.unusedClasses.length} defined but unused (not a failure): ${r.unusedClasses.slice(0, 12).join(", ")}${r.unusedClasses.length > 12 ? " …" : ""}`));
}

if (failed) {
  console.log(bad("\n  styles: FAILED\n"));
  process.exit(1);
}
console.log(ok("\n  styles: every class resolves, every token resolves\n"));
