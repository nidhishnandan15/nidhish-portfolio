/**
 * Layout invariants, evaluated in a real browser because none of them can be
 * decided from the source. Each one exists because the corresponding defect
 * reached production on this site.
 */
export type Fault = { kind: string; detail: string };

export const COLLECT = `(() => {
  const faults = [];
  const de = document.documentElement;
  const vw = de.clientWidth;
  const describe = (el) => {
    const id = el.id ? '#' + el.id : '';
    const cls = typeof el.className === 'string' && el.className
      ? '.' + el.className.trim().split(/\\s+/).slice(0, 2).join('.')
      : '';
    return (el.tagName.toLowerCase() + id + cls).slice(0, 60);
  };

  // 1. The page must not scroll sideways.
  if (de.scrollWidth - vw > 1) {
    faults.push({ kind: 'overflow', detail: (de.scrollWidth - vw) + 'px wider than the viewport' });
  }

  // 2. A grid row must fill the columns it declares. The 'Keep reading'
  //    block declared three and supplied two, so the text rendered into a
  //    56px reference column, one word per line.
  //
  //    getComputedStyle resolves auto-fit to pixel values, so the keyword is
  //    gone by the time we read it. An explicit grid missing a child also
  //    collapses its spare track to 0px, which makes the two cases
  //    indistinguishable from the computed value alone. So the author rules
  //    are consulted directly.
  const autoSelectors = [];
  for (const sheet of document.styleSheets) {
    let rules;
    try { rules = sheet.cssRules; } catch (e) { continue; }   // cross-origin
    // A style rule also exposes an (empty) cssRules list now that CSS
    // nesting exists, so recursing on its truthiness walks straight past
    // every real rule. Read the rule first, then descend.
    const walk = (rs) => {
      for (const r of rs) {
        if (r.style && r.selectorText &&
            /auto-fit|auto-fill/.test(r.style.gridTemplateColumns || '')) {
          autoSelectors.push(r.selectorText);
        }
        if (r.cssRules && r.cssRules.length) walk(r.cssRules);
      }
    };
    walk(rules);
  }
  const isAutoTrack = (el) => {
    if (/auto-fit|auto-fill/.test(el.style.gridTemplateColumns || '')) return true;
    return autoSelectors.some((sel) => { try { return el.matches(sel); } catch (e) { return false; } });
  };

  for (const el of document.querySelectorAll('*')) {
    const cs = getComputedStyle(el);
    if (cs.display !== 'grid' && cs.display !== 'inline-grid') continue;
    const tracks = cs.gridTemplateColumns.split(' ').filter(Boolean);
    if (tracks.length < 2) continue;
    if (isAutoTrack(el)) continue;
    let count = [...el.children].filter((c) => getComputedStyle(c).display !== 'none').length;
    // only an in-flow pseudo is a grid item; an absolutely positioned one
    // (a hover rule, an underline) is out of flow and occupies no track
    for (const pseudo of ['::before', '::after']) {
      const pc = getComputedStyle(el, pseudo);
      if (!pc.content || pc.content === 'none' || pc.display === 'none') continue;
      if (pc.position === 'absolute' || pc.position === 'fixed') continue;
      count++;
    }
    if (!count) continue;
    if (count < tracks.length) {
      faults.push({ kind: 'grid-underfilled',
        detail: describe(el) + ' declares ' + tracks.length + ' columns, has ' + count + ' items' });
    }
  }

  // 3. No block of real text may be squeezed narrower than it can set.
  //    Measured against the widest word it contains, not a guess.
  const probe = document.createElement('span');
  probe.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;left:-9999px';
  document.body.appendChild(probe);
  for (const el of document.querySelectorAll('p,h1,h2,h3,h4,li,dd,dt,figcaption,span,div')) {
    const text = (el.innerText || '').trim();
    if (text.length < 24) continue;
    if (el.children.length > 1) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) continue;
    const cs = getComputedStyle(el);
    if (cs.position === 'absolute' && r.right < 0) continue;      // offscreen utilities
    const longest = text.split(/\\s+/).reduce((a, w) => (w.length > a.length ? w : a), '');
    probe.style.font = cs.font || (cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily);
    probe.textContent = longest;
    const wordWidth = probe.getBoundingClientRect().width;
    // a column that cannot fit its own longest word will break mid-word or
    // set one word per line
    if (wordWidth > 0 && r.width + 1 < wordWidth && cs.overflowWrap !== 'break-word' && cs.overflowWrap !== 'anywhere' &&
        cs.wordBreak !== 'break-all' && cs.hyphens !== 'auto') {
      faults.push({ kind: 'text-too-narrow',
        detail: describe(el) + ' is ' + Math.round(r.width) + 'px but needs ' +
                Math.round(wordWidth) + 'px for "' + longest.slice(0, 24) + '"' });
    }
  }
  probe.remove();

  // 4. Nothing may spill outside its own container.
  for (const el of document.querySelectorAll('main *')) {
    const cs = getComputedStyle(el);
    if (cs.position === 'absolute' || cs.position === 'fixed') continue;
    const p = el.parentElement;
    if (!p || p === document.body) continue;
    const pcs = getComputedStyle(p);
    if (pcs.overflow !== 'visible' || pcs.overflowX !== 'visible') continue;
    const r = el.getBoundingClientRect(), pr = p.getBoundingClientRect();
    if (pr.width < 1) continue;
    if (r.right - pr.right > 2 || pr.left - r.left > 2) {
      faults.push({ kind: 'spills-container',
        detail: describe(el) + ' extends past ' + describe(p) +
                ' by ' + Math.round(Math.max(r.right - pr.right, pr.left - r.left)) + 'px' });
    }
  }

  // 5. Touch targets, on touch-sized viewports only.
  if (vw <= 1024) {
    for (const el of document.querySelectorAll('a,button,input,select,summary,[role="button"]')) {
      if (el.offsetParent === null) continue;
      if (el.closest('[aria-hidden="true"]')) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) continue;
      if (r.right < 0 || r.left > vw) continue;   // parked off-screen on purpose
      if (r.height < 44) {
        faults.push({ kind: 'tap-target',
          detail: describe(el) + ' is ' + Math.round(r.height) + 'px tall: "' +
                  (el.textContent || '').trim().slice(0, 24) + '"' });
      }
    }
  }

  return faults;
})()`;
