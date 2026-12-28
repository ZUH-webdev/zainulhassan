import { expect, test } from "@playwright/test";
import { testimonials, upworkReviews } from "../content/testimonials";
import { SITE } from "../lib/site";

for (const width of [320, 390, 600, 768, 1024, 1200, 1440, 1920]) {
  test(`testimonials fit at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const section = page.locator("#testimonials");
    const r = await section.evaluate((el) => ({
      outside: [...el.querySelectorAll("h2, p, figcaption, a, .tm-facts li > *")]
        .filter((n) => {
          const range = document.createRange();
          range.selectNodeContents(n);
          const b = range.getBoundingClientRect();
          return b.left < 0 || b.right > innerWidth || n.scrollWidth > n.clientWidth + 1;
        })
        .map((n) => n.textContent),
      faded: [...el.querySelectorAll(".tm-q p span")].filter((n) => getComputedStyle(n).color !== "rgb(10, 10, 10)").length,
    }));
    expect(r).toEqual({ outside: [], faded: 0 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  });
}

test("reviews are quoted exactly, and the facts link to Upwork", async ({ page }) => {
  await page.goto("/");
  const section = page.locator("#testimonials");
  const known = [...testimonials.map((t) => t.quote), ...upworkReviews];
  const shown = await section.locator(".tm-q p").evaluateAll((nodes) => nodes.map((n) => n.textContent!.trim()));
  for (const q of shown) expect(known).toContain(q);
  const link = section.getByRole("link", { name: "See my Upwork profile" });
  await expect(link).toHaveAttribute("href", SITE.upwork);
  await expect(link).toHaveAttribute("rel", "noopener noreferrer");
  await expect(link).toHaveAttribute("data-track", "upwork_click");
  for (const fact of ["Top Rated", "100%", "5 stars", "4+ years"]) await expect(section.locator(".tm-facts strong", { hasText: fact })).toBeVisible();
});

test("the words of a review darken with scrolling and are all black by reading height", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  test.skip((await page.locator(".tm-q").count()) === 0, "reviews are switched off in this build");
  await expect(page.locator(".tm-quotes")).toHaveAttribute("data-live", "");
  const quote = page.locator(".tm-q p").first();
  const place = (at: number) => quote.evaluate((n, y) => scrollTo({ top: scrollY + n.getBoundingClientRect().bottom - innerHeight * y, behavior: "instant" }), at);
  const read = () => quote.locator("span[data-read]").count();
  const all = await quote.locator("span").count();
  await place(1.6);
  await expect.poll(read).toBe(0);
  await place(0.9);
  await expect.poll(async () => { const n = await read(); return n > 0 && n < all; }).toBe(true);
  await place(0.62);
  await expect.poll(read).toBe(all);
});

test("testimonials are readable without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.locator("#testimonials-title")).toBeVisible();
  for (const w of await page.locator(".tm-q p span:first-child").all()) await expect(w).toHaveCSS("color", "rgb(10, 10, 10)");
  await context.close();
});
