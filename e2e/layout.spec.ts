import { expect, test } from "@playwright/test";
import { COLLECT, type Fault } from "./invariants";

/**
 * Every viewport a real visitor arrives on, including 320px, which is the
 * narrowest screen still in use and the width most layouts break at first.
 */
const VIEWPORTS = [
  { name: "320 small phone", width: 320, height: 720 },
  { name: "375 iPhone SE", width: 375, height: 812 },
  { name: "390 iPhone 14", width: 390, height: 844 },
  { name: "414 phone large", width: 414, height: 896 },
  { name: "768 tablet", width: 768, height: 1024 },
  { name: "1024 tablet wide", width: 1024, height: 768 },
  { name: "1280 laptop", width: 1280, height: 800 },
  { name: "1440 desktop", width: 1440, height: 900 },
  { name: "1920 wide", width: 1920, height: 1080 },
  { name: "2560 ultra-wide", width: 2560, height: 1440 },
  // Landscape is where a phone layout usually fails: the viewport is wide
  // but only a few hundred pixels tall, so anything sized in vh collapses.
  { name: "landscape phone", width: 844, height: 390 },
  { name: "landscape phone small", width: 736, height: 320 },
  { name: "landscape tablet", width: 1180, height: 820 },
];

/** Pages chosen for shape, not at random: the longest title, the longest
 *  tagline, the densest schematic, the form, and the error page. */
const PAGES = [
  "/",
  "/work/",
  "/about/",
  "/contact/",
  "/work/zucora-smartone-dashboard/",
  "/work/eclerx-comcast-operations-analytics/",
  "/work/battery-passport-traceability/",
  "/work/knowledge-graph-reasoning/",
  "/work/avs-industries-sap-erp/",
  "/this-page-does-not-exist",
];

for (const vp of VIEWPORTS) {
  test.describe(vp.name, () => {
    for (const path of PAGES) {
      test(`${path} holds its layout`, async ({ page }) => {
        await page.setViewportSize({ width: vp.width, height: vp.height });
        await page.goto(path, { waitUntil: "networkidle" });
        // let any entrance animation settle before measuring
        await page.waitForTimeout(250);
        const faults = (await page.evaluate(COLLECT)) as Fault[];
        expect(
          faults,
          `${vp.width}px ${path}\n` + faults.map((f) => `  [${f.kind}] ${f.detail}`).join("\n"),
        ).toEqual([]);
      });
    }
  });
}

test.describe("both colour schemes", () => {
  for (const scheme of ["light", "dark"] as const) {
    test(`${scheme} mode holds its layout on the home page`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.setViewportSize({ width: 375, height: 812 });
      await page.goto("/", { waitUntil: "networkidle" });
      await page.waitForTimeout(250);
      const faults = (await page.evaluate(COLLECT)) as Fault[];
      expect(faults, faults.map((f) => `  [${f.kind}] ${f.detail}`).join("\n")).toEqual([]);
    });
  }
});


/**
 * A touch device is not just a narrow window. Hover styles never fire, the
 * on-screen keyboard changes the viewport, and the pointer is coarse.
 */
test.describe("touch device", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  for (const path of ["/", "/work/", "/about/", "/contact/"]) {
    test(`${path} works as a touch target`, async ({ page }) => {
      await page.goto(path, { waitUntil: "networkidle" });
      await page.waitForTimeout(250);
      const faults = (await page.evaluate(COLLECT)) as Fault[];
      expect(faults, faults.map((f) => `  [${f.kind}] ${f.detail}`).join("\n")).toEqual([]);
    });
  }
});

/**
 * WCAG 1.4.4: text must stay usable at 200%. Browser zoom is equivalent to a
 * narrower viewport, which the 320px case already covers, but text-only
 * enlargement is a separate failure mode: the box does not shrink with it.
 */
test.describe("text enlarged to 200%", () => {
  for (const path of ["/", "/work/", "/about/", "/contact/"]) {
    test(`${path} survives doubled text`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(path, { waitUntil: "networkidle" });
      await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
      await page.waitForTimeout(250);
      const faults = (await page.evaluate(COLLECT)) as Fault[];
      // tap-target size is not meaningful once everything is doubled
      const real = faults.filter((f) => f.kind !== "tap-target");
      expect(real, real.map((f) => `  [${f.kind}] ${f.detail}`).join("\n")).toEqual([]);
    });
  }
});

test.describe("reduced motion", () => {
  test("the home page is fully visible with animation disabled", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/", { waitUntil: "networkidle" });
    // nothing may be left mid-animation and therefore invisible
    const hidden = await page.evaluate(() => {
      const out: string[] = [];
      for (const el of document.querySelectorAll("[data-reveal]")) {
        const cs = getComputedStyle(el);
        if (parseFloat(cs.opacity) < 0.95) out.push(el.className + " opacity " + cs.opacity);
      }
      return out;
    });
    expect(hidden).toEqual([]);
  });
});
