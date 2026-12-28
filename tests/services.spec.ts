import { expect, test } from "@playwright/test";

const destinations = [
  "saas-mvp-development", "ai-developer", "payments-integration",
  "supabase-developer", "nextjs-developer", "full-stack-developer", "ai-chatbot-development",
].map((slug) => `/services/${slug}`);

test("all seven services keep their original, working destinations", async ({ page, request }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  const links = page.locator("#services .sv-card");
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
  test(`services fit and preserve reading order at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const section = page.locator("#services");
    await expect(section.getByRole("heading", { level: 3 })).toHaveCount(7);
    const boxes = await section.locator(".sv-card").evaluateAll((nodes) => nodes.map((node) => {
      const { x, y, width, height } = node.getBoundingClientRect();
      return { x, y, width, height, cut: node.scrollWidth > node.clientWidth || node.scrollHeight > node.clientHeight };
    }));
    boxes.forEach((box, index) => {
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width);
      expect(box.cut).toBe(false);
      // One full-width card per row, wider than tall from tablets up.
      if (index) expect(box.y).toBeGreaterThanOrEqual(boxes[index - 1].y + boxes[index - 1].height);
      if (width >= 768) expect(box.width).toBeGreaterThan(box.height * 3);
    });
    expect(await section.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true);
    await expect(section.locator('a[href="/contact"]')).toBeVisible();
    await expect(page.locator(".bk-fab")).toBeAttached();
    await expect(page.locator("#work")).toBeAttached();
  });
}

test("services remain readable and navigable without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  const section = page.locator("#services");
  await expect(section.getByRole("heading", { level: 2 })).toBeVisible();
  await expect(section.locator(".sv-card")).toHaveCount(7);
  await section.locator(".sv-card").last().click();
  await expect(page).toHaveURL(/\/services\/ai-chatbot-development$/);
  await context.close();
});

test("a service card fills on hover and on keyboard focus", async ({ page }) => {
  await page.goto("/");
  const cards = page.locator("#services .sv-card");
  const color = (n: number) => cards.nth(n).evaluate((node) => getComputedStyle(node).color);
  await cards.nth(2).hover();
  await expect.poll(() => color(2)).toBe("rgb(255, 255, 255)");
  await cards.nth(3).focus();
  await page.keyboard.press("Tab");
  await expect(cards.nth(4)).toBeFocused();
  await expect.poll(() => color(4)).toBe("rgb(255, 255, 255)");
});
