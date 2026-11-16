import { expect, test } from "@playwright/test";

const destinations = [
  "saas-mvp-development", "ai-developer", "payments-integration",
  "supabase-developer", "nextjs-developer", "full-stack-developer", "ai-chatbot-development",
].map((slug) => `/services/${slug}`);

test("all seven capabilities keep their original, working destinations", async ({ page, request }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  const links = page.locator("#services .ec-service");
  await expect(links).toHaveCount(7);
  expect(await links.evaluateAll((nodes) => nodes.map((node) => node.getAttribute("href")))).toEqual(destinations);
  for (const destination of destinations) {
    expect((await request.get(destination)).status()).toBe(200);
  }
  await links.first().focus();
  await expect(links.first()).toBeFocused();
  expect(await links.first().evaluate((node) => getComputedStyle(node).outlineStyle)).toBe("solid");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/services\/saas-mvp-development$/);
  expect(errors).toEqual([]);
});

for (const width of [320, 390, 768, 820, 1024, 1440]) {
  test(`capabilities fit and preserve reading order at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const section = page.locator("#services");
    await expect(section.getByRole("heading", { level: 3 })).toHaveCount(8);
    const boxes = await section.locator(".ec-service").evaluateAll((nodes) => nodes.map((node) => {
      const { x, y, width, height } = node.getBoundingClientRect();
      return { x, y, width, height };
    }));
    boxes.forEach((box) => {
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width);
      expect(box.height).toBeGreaterThan(44);
    });
    if (width < 768) {
      boxes.forEach((box, index) => {
        if (index) expect(box.y).toBeGreaterThanOrEqual(boxes[index - 1].y + boxes[index - 1].height);
      });
    } else {
      expect(Math.abs(boxes[1].y - boxes[2].y)).toBeLessThan(2);
      if (width >= 1024) expect(boxes[1].width).toBeGreaterThan(boxes[2].width);
    }
    expect(await section.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true);
    await section.locator(".ec-feature").hover();
    expect(await section.locator(".ec-chart-line").evaluate((node) => getComputedStyle(node).animationName)).toBe("none");
    expect(await section.locator(".ec-dashboard").evaluate((node) => getComputedStyle(node).transform)).toBe("none");
    await expect(section.locator('a[href="/contact"]')).toBeVisible();
    await expect(page.locator(".wa-fab")).toBeAttached();
    await expect(page.locator("#work")).toBeAttached();
  });
}

test("capabilities remain readable and navigable without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  const section = page.locator("#services");
  await expect(section.getByRole("heading", { name: "Engineering ideas into products." })).toBeVisible();
  await expect(section.locator(".ec-service")).toHaveCount(7);
  await section.locator('.ec-chat').click();
  await expect(page).toHaveURL(/\/services\/ai-chatbot-development$/);
  await context.close();
});

test("capabilities reveal once and offer keyboard motion feedback", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const feature = page.locator(".ec-feature");
  await feature.scrollIntoViewIfNeeded();
  await expect(feature).toHaveAttribute("data-entered", "true");
  await feature.focus();
  await expect.poll(() => feature.locator(".ec-arrow").first().evaluate((node) => getComputedStyle(node).transform)).not.toBe("none");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(() => feature.locator(".ec-arrow").first().evaluate((node) => getComputedStyle(node).transform)).toBe("none");
  expect(await feature.evaluate((node) => getComputedStyle(node).animationName)).toBe("none");
});
