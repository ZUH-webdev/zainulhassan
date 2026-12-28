import { expect, test } from "@playwright/test";
import { SITE } from "../lib/site";

for (const width of [320, 390, 768, 1024, 1280, 1440, 1920]) {
  test(`closing: call to action and footer fit at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const r = await page.evaluate(() => {
      const box = (n: Element) => n.getBoundingClientRect();
      const all = [...document.querySelectorAll<HTMLElement>(".ct-panel h2, .ct-panel p, .ct-panel a, .ct-panel button, .ft p, .ft a, .ft button")];
      const name = document.querySelector<SVGTextElement>(".ft-name text")!;
      const shown = name.getComputedTextLength();
      name.removeAttribute("textLength");
      return {
        outside: all.filter((n) => box(n).left < 0 || box(n).right > innerWidth || (n.scrollWidth > n.clientWidth + 1 && n.clientWidth > 0)).map((n) => n.textContent),
        small: all.filter((n) => n.matches("a, button") && box(n).height < 44).map((n) => n.textContent),
        nameFull: Math.abs(box(document.querySelector(".ft-name")!).width - box(document.querySelector(".ft-bar")!).width) < 1,
        // The name fills the line without visibly stretching its letters.
        stretch: Math.abs(shown / name.getComputedTextLength() - 1) < 0.04,
      };
    });
    expect(r).toEqual({ outside: [], small: [], nameFull: true, stretch: true });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  });
}

test("the landing page has no articles, and its links lead to the right places", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#latest-articles")).toHaveCount(0);
  const cta = page.locator("#contact");
  await expect(cta.locator(".ct-strip img")).toHaveCount(0);
  await expect(cta.getByRole("link", { name: /free 30-minute call/ })).toHaveAttribute("href", SITE.booking);
  await expect(cta.getByRole("link", { name: /WhatsApp/ })).toHaveAttribute("href", SITE.whatsappUrl);
  await expect(cta.getByRole("link", { name: /Upwork/ })).toHaveAttribute("href", SITE.upwork);
  await expect(cta.locator(`a[href^="mailto:${SITE.email}"]`)).toHaveText(SITE.email);
  const footer = page.locator(".ft");
  await expect(footer.getByRole("link", { name: /^Chat with .* on WhatsApp/ })).toHaveAttribute("href", SITE.whatsappUrl);
  await expect(footer.getByRole("link", { name: /Upwork/ })).toHaveAttribute("href", SITE.upwork);
  // The address itself is not written in the footer.
  await expect(footer).not.toContainText(SITE.email);
  await cta.locator(".ct-main").click();
  await expect(page.getByRole("dialog", { name: "Tell me what you're building." })).toBeVisible({ timeout: 20_000 });
});

test("the strip moves and stands still with reduced motion", async ({ page }) => {
  await page.goto("/");
  const strip = page.locator(".ct-strip > div");
  await strip.evaluate((n) => n.scrollIntoView({ block: "center", behavior: "instant" }));
  const x = () => strip.evaluate((n) => new DOMMatrix(getComputedStyle(n).transform).m41);
  const a = await x();
  await expect.poll(x).toBeLessThan(a);
  // Both halves are the same width, so the loop is seamless and always fills the screen.
  expect(await strip.evaluate((n) => { const k = [...n.children].map((c) => c.getBoundingClientRect().width); const half = k.length / 2; return Math.abs(k.slice(0, half).reduce((p, c) => p + c, 0) - k.slice(half).reduce((p, c) => p + c, 0)); })).toBeLessThan(1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(() => strip.evaluate((n) => getComputedStyle(n).animationName)).toBe("none");
});

test("every page has the same white header and footer", async ({ page }) => {
  const ground = [255, 255, 255];
  for (const path of ["/", "/about", "/services", "/case-studies/leadsmind", "/blog", "/contact", "/hire"]) {
    await page.goto(path);
    await expect(page.locator(".nav .navbar")).toHaveCSS("background-color", "rgb(255, 255, 255)");
    await expect(page.locator(".navlogo")).toHaveText("Zain Ul Hassan");
    await expect(page.locator(".nav")).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await expect(page.locator(".bk-fab")).toHaveCSS("background-color", "rgb(255, 255, 255)");
    await expect(page.locator(".ft")).toHaveCSS("background-color", `rgb(${ground.join(", ")})`);
    const faint = await page.locator(".ft").evaluate((el, bg) => {
      const lum = (c: readonly number[]) => { const [x, y, z] = c.map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }); return 0.2126 * x + 0.7152 * y + 0.0722 * z; };
      const b = lum(bg);
      return [...el.querySelectorAll("p, a:not(.ft-name, .ft-cta)")].filter((n) => { const a = lum(getComputedStyle(n).color.match(/[\d.]+/g)!.slice(0, 3).map(Number)); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) < 4.5; }).map((n) => n.textContent);
    }, ground);
    expect(faint).toEqual([]);
  }
});

for (const width of [390, 1440]) {
  test(`the landing page is white behind the header at every scroll position at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    for (const y of [0, 10, 25, 40, 60, 90, 120, 200, 400]) {
      await page.evaluate((top) => scrollTo({ top, behavior: "instant" }), y);
      await page.waitForTimeout(60);
      // Real pixels from the strips above and beside the capsule.
      const shot = (await page.screenshot({ clip: { x: 0, y: 0, width: 8, height: 90 } })).toString("base64");
      const darkest = await page.evaluate(async (data) => {
        const img = new Image();
        img.src = `data:image/png;base64,${data}`;
        await img.decode();
        const c = document.createElement("canvas");
        c.width = img.width;
        c.height = img.height;
        const ctx = c.getContext("2d")!;
        ctx.drawImage(img, 0, 0);
        return Math.min(...ctx.getImageData(0, 0, c.width, c.height).data);
      }, shot);
      expect(darkest, `scrolled ${y}px`).toBeGreaterThan(235);
    }
  });
}

test("the landing page builds trust before it makes the offer", async ({ page }) => {
  await page.goto("/");
  const ids = await page.locator("main > [id]").evaluateAll((nodes) => nodes.map((n) => n.id));
  expect(ids).toEqual(["top", "work", "testimonials", "services", "process", "stack", "github", "about", "contact"]);
});
