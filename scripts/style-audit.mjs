/**
 * Catches two classes of defect that reached production on this site:
 *
 *   1. A className used in markup that no rule ever defines, so the element
 *      renders unstyled. This shipped the run-on platform strip on the home
 *      page and the invisible contact-form status messages.
 *   2. A var(--token) that resolves to nothing, so a declaration is dropped.
 *
 * The logic is pure so it can be tested against planted faults. A checker
 * nobody has seen fail is not a checker.
 */

/**
 * Structural validity. Added because the first version of this audit happily
 * passed a stylesheet with two unclosed blocks: every class and token still
 * resolved on paper, while the browser silently dropped every rule after the
 * damage. Resolution is not the same as being parseable.
 */
export function structure(css) {
  const clean = css
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/"(?:[^"\\]|\\.)*"/g, '""')
    .replace(/'(?:[^'\\]|\\.)*'/g, "''");

  const errors = [];
  let depth = 0, line = 1, strayLine = 0;
  for (const ch of clean) {
    if (ch === "\n") line++;
    else if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth < 0 && !strayLine) strayLine = line;
    }
  }
  if (strayLine) errors.push(`unmatched "}" at line ~${strayLine}`);
  if (depth > 0) errors.push(`${depth} block(s) never closed`);
  return errors;
}

/** Selector regions are the parts of a stylesheet that sit before a `{`. */
export function definedClasses(css) {
  const clean = css
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/"(?:[^"\\]|\\.)*"/g, '""')
    .replace(/'(?:[^'\\]|\\.)*'/g, "''");

  const found = new Set();
  // Walk the text: whatever sits between a block boundary and the next `{`
  // is a selector list. Scanning rather than matching, because a regex that
  // consumes the brace cannot then use it as the next match's boundary —
  // that silently skipped every rule nested inside an at-rule.
  let prelude = "";
  for (const ch of clean) {
    if (ch === "{") {
      const sel = prelude.trim();
      // at-rule preludes (@media, @supports) carry no class names
      if (!sel.startsWith("@")) {
        for (const c of sel.matchAll(/\.(-?[A-Za-z_][\w-]*)/g)) found.add(c[1]);
      }
      prelude = "";
    } else if (ch === "}") {
      prelude = "";
    } else {
      prelude += ch;
    }
  }
  return found;
}

export function definedTokens(css) {
  const out = new Set();
  for (const m of css.matchAll(/(--[A-Za-z0-9-]+)\s*:/g)) out.add(m[1]);
  return out;
}

export function referencedTokens(css) {
  const out = new Set();
  for (const m of css.matchAll(/var\(\s*(--[A-Za-z0-9-]+)/g)) out.add(m[1]);
  return out;
}

/** Tokens declared by next/font via `variable: "--x"`, not by the stylesheet. */
export function externalTokens(sources) {
  const out = new Set();
  for (const { text } of sources) {
    for (const m of text.matchAll(/variable:\s*["'](--[A-Za-z0-9-]+)["']/g)) out.add(m[1]);
  }
  return out;
}

/** Read the balanced `{...}` that follows an index, or null. */
function balanced(text, start) {
  if (text[start] !== "{") return null;
  let depth = 0;
  for (let i = start; i < text.length; i++) {
    if (text[i] === "{") depth++;
    else if (text[i] === "}") {
      depth--;
      if (depth === 0) return text.slice(start + 1, i);
    }
  }
  return null;
}

/**
 * Pull class names out of markup, including dynamic forms. A bare
 * interpolation such as {styles.x} yields nothing, which is correct — we
 * cannot know it, so we must not claim it is missing.
 */
export function usedClasses(sources) {
  const out = new Map(); // class -> Set(file)
  const add = (cls, file) => {
    for (const c of cls.split(/\s+/)) {
      if (!c || c.includes("$") || c.includes("{")) continue;
      if (!out.has(c)) out.set(c, new Set());
      out.get(c).add(file);
    }
  };

  for (const { file, text } of sources) {
    for (const m of text.matchAll(/className=/g)) {
      const at = m.index + m[0].length;
      if (text[at] === '"' || text[at] === "'") {
        const q = text[at];
        const end = text.indexOf(q, at + 1);
        if (end > -1) add(text.slice(at + 1, end), file);
        continue;
      }
      if (text[at] !== "{") continue;
      const expr = balanced(text, at);
      if (expr === null) continue;
      // every plain string literal inside the expression
      for (const s of expr.matchAll(/"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'/g)) {
        add(s[1] ?? s[2] ?? "", file);
      }
      // static chunks of template literals, interpolations removed
      for (const t of expr.matchAll(/`((?:[^`\\]|\\.)*)`/g)) {
        add(t[1].replace(/\$\{[^}]*\}/g, " "), file);
      }
    }
    // classes attached imperatively
    for (const m of text.matchAll(/classList\.(?:add|toggle|remove)\(([^)]*)\)/g)) {
      for (const s of m[1].matchAll(/["']([^"']+)["']/g)) add(s[1], file);
    }
  }
  return out;
}

/**
 * @param allowClasses names that are intentionally undefined here, each with
 *        a reason recorded at the call site.
 */
export function audit({ css, sources, allowClasses = new Set() }) {
  const defined = definedClasses(css);
  const used = usedClasses(sources);
  const tokensDefined = new Set([...definedTokens(css), ...externalTokens(sources)]);

  const undefinedClasses = [...used.entries()]
    .filter(([c]) => !defined.has(c) && !allowClasses.has(c))
    .map(([c, files]) => ({ name: c, files: [...files].sort() }))
    .sort((a, b) => a.name.localeCompare(b.name));

  const unresolvedTokens = [...referencedTokens(css)]
    .filter((t) => !tokensDefined.has(t))
    .sort();

  const unusedClasses = [...defined]
    .filter((c) => !used.has(c))
    .sort();

  return { undefinedClasses, unresolvedTokens, unusedClasses,
           structureErrors: structure(css),
           counts: { defined: defined.size, used: used.size, tokens: tokensDefined.size } };
}
