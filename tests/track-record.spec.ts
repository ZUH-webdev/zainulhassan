import { expect, test } from "@playwright/test";
import { SITE } from "../lib/site";

test("track record preserves facts and accessible Upwork evidence links", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/");
  const proof = page.locator("#track-record");
  await expect(proof.getByRole("heading", { level: 3 })).toHaveCount(4);
  await expect(proof.getByRole("heading", { name: "Top Rated. on Upwork" })).toBeVisible();
  await expect(proof.getByRole("heading", { name: "100% Job Success Score" })).toBeVisible();
  await expect(proof.getByRole("heading", { name: "5-star client review" })).toBeVisible();
  await expect(proof.getByRole("heading", { name: "4+ Years building AI-powered SaaS." })).toBeVisible();
  await expect(proof).toContainText("PDF progress reports");
  await expect(proof).toContainText("clients in Africa, the US and the MENA region");
  const links = proof.getByRole("link");
  await expect(links).toHaveCount(4);
  for (const link of await links.all()) {
    await expect(link).toHaveAttribute("href", SITE.upwork);
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    await expect(link).toHaveAttribute("data-track", "upwork_click");
    await expect(link).toHaveAttribute("data-track-location", "track-record");
    await link.focus();
    await expect(link).toBeFocused();
    expect(await link.evaluate(node => getComputedStyle(node).outlineStyle)).toBe("solid");
  }
  expect(errors).toEqual([]);
});

for (const width of [320, 390, 600, 768, 820, 1024, 1440]) {
  test(`track record fits its composition at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const proof = page.locator("#track-record");
    const layout = await proof.evaluate(section => {
      const boxes = [...section.querySelectorAll("article")].map(node => {
        const { x, y, width, height } = node.getBoundingClientRect();
        return { x, y, width, height };
      });
      return {
        boxes,
        overflow: [...section.querySelectorAll("h2,h3,p,a,.pr-score,.pr-stars,.pr-engineering-line")].some(node => {
          const box = node.getBoundingClientRect();
          return box.right > innerWidth || box.left < 0 || node.scrollWidth > node.clientWidth + 1;
        }),
        touchTargets: [...section.querySelectorAll("a")].every(node => node.getBoundingClientRect().height >= 44),
      };
    });
    expect(layout.overflow).toBe(false);
    expect(layout.touchTargets).toBe(true);
    if (width < 768) expect(layout.boxes[1].y).toBeGreaterThanOrEqual(layout.boxes[0].y + layout.boxes[0].height);
    else expect(layout.boxes[1].x).toBeGreaterThan(layout.boxes[0].x);
    await proof.locator(".pr-success").scrollIntoViewIfNeeded();
    expect(await proof.locator(".pr-digit>span").first().evaluate(node => getComputedStyle(node).animationName)).toBe("none");
    await expect(page.locator("#services .ec-service")).toHaveCount(7);
    await expect(page.locator(".nav")).toBeAttached();
    await expect(page.locator(".bk-fab")).toBeAttached();
    await expect(page.locator("#about")).toBeAttached();
  });
}

test("track record reveals once and responds to reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const metric = page.locator(".pr-success");
  await metric.scrollIntoViewIfNeeded();
  await expect(metric).toHaveAttribute("data-entered", "true");
  expect(await metric.locator(".pr-digit>span").first().evaluate(node => getComputedStyle(node).animationName)).toBe("pr-number");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(() => metric.locator(".pr-digit>span").first().evaluate(node => getComputedStyle(node).animationName)).toBe("none");
});

test("track record keeps evidence readable without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  const proof = page.locator("#track-record");
  await expect(proof.getByRole("heading", { name: "100% Job Success Score" })).toBeVisible();
  await expect(proof.getByRole("link")).toHaveCount(4);
  await context.close();
});
