import { expect, test } from "@playwright/test";
import { HEADSHOT, SITE } from "../lib/site";

test("About keeps the real portrait, facts and links", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/#about");
  const section = page.locator("#about");
  await expect(section.getByRole("heading", { level: 2 })).toHaveText("Behind every product, there's a builder.");
  const portrait = section.getByRole("img", { name: /Zain Ul Hassan/ });
  await expect(portrait).toHaveAttribute("src", new RegExp(encodeURIComponent(HEADSHOT.src)));
  await portrait.scrollIntoViewIfNeeded();
  await expect.poll(() => portrait.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  for (const text of ["Senior Full Stack Developer", "AI SaaS Engineer", "Rising Talent", "Top Rated", "BS in Software Engineering"]) await expect(section).toContainText(text);
  const linkedIn = section.getByRole("link", { name: /LinkedIn/ });
  await expect(linkedIn).toHaveAttribute("href", SITE.linkedin);
  await expect(linkedIn).toHaveAttribute("data-track-location", "about");
  await expect(linkedIn).toHaveAttribute("target", "_blank");
  await expect(linkedIn).toHaveAttribute("rel", "noopener noreferrer");
  await linkedIn.focus();
  expect(await linkedIn.evaluate((node) => getComputedStyle(node).outlineStyle)).toBe("solid");
  await expect(section.getByRole("link", { name: "More about me" })).toHaveAttribute("href", "/about");
  await section.getByRole("link", { name: "Velocity", exact: true }).click();
  await expect(page).toHaveURL(/\/case-studies\/velocity$/, { timeout: 15_000 });
  expect(errors).toEqual([]);
});

for (const width of [320, 390, 600, 768, 1024, 1440, 1920]) {
  test(`About fits and its photo stays in view at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const section = page.locator("#about");
    const r = await section.evaluate((el) => {
      const photo = el.querySelector("figure")!.getBoundingClientRect();
      const story = el.querySelector(".ab-story")!.getBoundingClientRect();
      return {
        outside: [...el.querySelectorAll("h2, h3, p, a, dt, dd, figure, figcaption")].filter((n) => { const b = n.getBoundingClientRect(); return b.left < 0 || b.right > innerWidth + 1 || n.scrollWidth > n.clientWidth + 1 && n.clientWidth > 0; }).map((n) => n.textContent),
        small: [...el.querySelectorAll(".ab-links a")].filter((a) => a.getBoundingClientRect().height < 44).length,
        stacked: story.top >= photo.bottom,
        beside: story.left > photo.right,
      };
    });
    expect(r).toEqual({ outside: [], small: 0, stacked: width < 768, beside: width >= 768 });
    if (width >= 768) {
      // Scroll the facts to the middle of the screen: the whole photo and its caption must still be visible.
      await section.locator("dl").evaluate((n) => scrollTo({ top: scrollY + n.getBoundingClientRect().top - 420, behavior: "instant" }));
      await expect.poll(() => section.locator("figure").evaluate((n) => { const b = n.getBoundingClientRect(); return b.top >= 80 && b.bottom <= innerHeight; })).toBe(true);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  });
}

test("the portrait has no background and rises fully into place", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const img = page.locator(".ab-photo img");
  const place = (at: number) => page.locator("#about .ab-grid").evaluate((n, y) => scrollTo({ top: scrollY + n.getBoundingClientRect().top - innerHeight * y, behavior: "instant" }), at);
  const shift = () => img.evaluate((n) => new DOMMatrix(getComputedStyle(n).transform).m42);
  await place(0.9);
  await expect.poll(shift).toBeGreaterThan(20);
  await place(0.15);
  await expect.poll(shift).toBe(0);
  await expect.poll(() => img.evaluate((n: HTMLImageElement) => n.complete && n.naturalWidth > 0)).toBe(true);
  // The served image really is see-through beside the head, and nothing is painted behind it.
  const alpha = await img.evaluate((n: HTMLImageElement) => {
    const c = document.createElement("canvas");
    c.width = 100;
    c.height = 100;
    const ctx = c.getContext("2d")!;
    ctx.drawImage(n, 0, 0, 100, 100);
    return [ctx.getImageData(3, 3, 1, 1).data[3], ctx.getImageData(96, 3, 1, 1).data[3], ctx.getImageData(48, 40, 1, 1).data[3]];
  });
  expect(alpha.slice(0, 2)).toEqual([0, 0]);
  expect(alpha[2]).toBeGreaterThan(245);
  await expect(page.locator(".ab-photo > div")).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
});

test("About is complete without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/#about");
  await expect(page.locator("#about h2")).toBeVisible();
  await expect(page.locator("#about dl div")).toHaveCount(4);
  await page.locator('#about a[href="/case-studies/leadsmind"]').click();
  await expect(page).toHaveURL(/\/case-studies\/leadsmind$/);
  await context.close();
});
