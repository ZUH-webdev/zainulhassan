import { expect, test } from "@playwright/test";
import { services } from "../content/services";

for (const width of [1024, 1280, 1920])
  test(`the services menu opens centered under the header at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 720 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/about", { waitUntil: "networkidle" });
    const menu = page.locator(".nmenu");
    await expect(menu).toBeHidden();
    await page.locator(".nl-dd > .nl-i").hover();
    await expect(menu).toBeVisible();
    const m = await menu.evaluate((n) => {
      const b = n.getBoundingClientRect();
      const bar = n.closest(".navbar")!.getBoundingClientRect();
      return {
        offCenter: Math.abs((b.left + b.right) / 2 - (bar.left + bar.right) / 2),
        inside: b.top > bar.bottom && b.bottom <= innerHeight,
        cut: [...n.querySelectorAll("a, b, span")].filter((t) => t.scrollWidth > t.clientWidth + 1 && getComputedStyle(t).display !== "inline").length,
        heights: new Set([...n.querySelectorAll("a")].map((a) => Math.round(a.getBoundingClientRect().height))).size,
      };
    });
    expect(m.offCenter).toBeLessThanOrEqual(1);
    expect(m).toMatchObject({ inside: true, cut: 0, heights: 1 });
    const hrefs = await menu.locator("a").evaluateAll((a) => a.map((n) => n.getAttribute("href")!));
    expect(hrefs.toSorted()).toEqual(["/services", ...services.map((s) => `/services/${s.slug}`)].sort());
  });

test("the pointer can reach the services menu, and choosing a service closes it", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/about", { waitUntil: "networkidle" });
  const menu = page.locator(".nmenu");
  const from = (await page.locator(".nl-dd > .nl-i").boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await expect(menu).toBeVisible();
  // Slowly down through the gap between the header and the panel.
  await page.mouse.move(from.x + from.width / 2, from.y + from.height + 60, { steps: 25 });
  await expect(menu).toBeVisible();
  await menu.getByRole("link", { name: "AI chatbots" }).click();
  await expect(page).toHaveURL(/\/services\/ai-chatbot-development$/, { timeout: 15_000 });
  await expect(menu).toBeHidden();
});

test("the services menu works from the keyboard and Escape closes it", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/about", { waitUntil: "networkidle" });
  const menu = page.locator(".nmenu");
  await page.locator(".nl-dd > .nl-i").focus();
  await expect(menu).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(menu.locator("a").first()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(page.locator(".nl-dd > .nl-i")).toBeFocused();
});
