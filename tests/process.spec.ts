import { expect, test } from "@playwright/test";

for (const width of [320, 390, 768, 1024, 1440, 1920]) {
  test(`the process curve fits at ${width}px and every node sits on it`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const stage = page.locator("#process .pc-stage");
    await stage.scrollIntoViewIfNeeded();
    await expect(stage).not.toHaveAttribute("data-live");
    const report = await stage.evaluate((el) => {
      const path = el.querySelector<SVGPathElement>(".pc-base path")!;
      const m = path.getScreenCTM()!;
      const total = path.getTotalLength();
      const points = Array.from({ length: 801 }, (_, i) => path.getPointAtLength((total * i) / 800).matrixTransform(m));
      return [...el.querySelectorAll(".pc-step")].map((step) => {
        const n = step.querySelector(".pc-node")!.getBoundingClientRect();
        const cx = n.x + n.width / 2;
        const cy = n.y + n.height / 2;
        const texts = [...step.querySelectorAll("h3, p")].map((t) => {
          const range = document.createRange();
          range.selectNodeContents(t);
          return range.getBoundingClientRect();
        });
        return {
          off: Math.min(...points.map((p) => Math.hypot(p.x - cx, p.y - cy))),
          crossed: texts.some((t) => points.some((p) => p.x > t.left - 6 && p.x < t.right + 6 && p.y > t.top && p.y < t.bottom)),
          onNode: texts.some((t) => t.left < n.right && t.right > n.left && t.top < n.bottom && t.bottom > n.top),
          inside: texts.every((t) => t.left >= 0 && t.right <= innerWidth),
          shown: [...step.querySelectorAll("h3, p")].every((t) => getComputedStyle(t).opacity === "1"),
        };
      });
    });
    expect(report).toHaveLength(4);
    for (const s of report) {
      expect(s.off).toBeLessThan(5);
      expect(s).toMatchObject({ crossed: false, onNode: false, inside: true, shown: true });
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  });
}

test("steps pop up one after another as the page scrolls, and fold away on the way back", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const steps = page.locator("#process .pc-step");
  await expect(page.locator("#process .pc-stage")).toHaveAttribute("data-live", "");
  const reach = (i: number) =>
    steps.nth(i).evaluate((n) => {
      const r = n.getBoundingClientRect();
      scrollTo({ top: scrollY + r.top + r.height / 2 - innerHeight * 0.5, behavior: "instant" });
    });
  const on = () => steps.evaluateAll((nodes) => nodes.map((n) => getComputedStyle(n.querySelector("p")!).opacity === "1"));
  for (let i = 0; i < 4; i++) {
    await reach(i);
    await expect.poll(on).toEqual([0, 1, 2, 3].map((n) => n <= i));
  }
  await reach(0);
  await expect.poll(on).toEqual([true, false, false, false]);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("all four steps are readable", async ({ page }) => {
    await page.goto("/");
    for (const p of await page.locator("#process .pc-text p").all()) await expect(p).toHaveCSS("opacity", "1");
    await expect(page.locator("#process h3")).toHaveCount(4);
  });
});
