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
