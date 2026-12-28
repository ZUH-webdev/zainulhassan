import { expect, test, type Page } from "@playwright/test";

const open = async (page: Page, path = "/") => {
  await page.goto(`${path}?hire=1`);
  const modal = page.locator("dialog.hm");
  await expect(modal.locator(".cf-submit")).toBeVisible({ timeout: 20_000 });
  return modal;
};

for (const [width, height] of [[320, 568], [390, 844], [768, 1024], [900, 600], [1024, 768], [1280, 720], [1440, 900], [1920, 1080]]) {
  test(`hire modal fits at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const modal = await open(page);
    // Show every error message as well, the longest state of the form.
    await modal.locator(".cf-submit").click();
    await expect(modal.locator(".cf-err")).not.toHaveCount(0);
    const r = await modal.evaluate((d) => {
      const panel = d.querySelector(".hm-panel")!.getBoundingClientRect();
      const info = d.querySelector(".hm-info")!;
      const shown = [...d.querySelectorAll<HTMLElement>(".hm-info *, .cf *, .hm-x")].filter((n) => n.checkVisibility() && !n.closest(".sr, .cf-hp, svg"));
      const lum = (c: string) => {
        const [x, y, z] = c.match(/[\d.]+/g)!.slice(0, 3).map((v) => { const s = Number(v) / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
        return 0.2126 * x + 0.7152 * y + 0.0722 * z;
      };
      const ground = (n: Element | null): string => {
        for (; n; n = n.parentElement) { const c = getComputedStyle(n).backgroundColor; if (!/, 0\)$|transparent/.test(c)) return c; }
        return "rgb(255, 255, 255)";
      };
      return {
        panelFits: panel.left >= 0 && panel.right <= innerWidth && panel.top >= 0 && panel.bottom <= innerHeight + 1,
        outside: shown.filter((n) => { const b = n.getBoundingClientRect(); return b.left < panel.left - 1 || b.right > panel.right + 1; }).map((n) => n.className),
        cardScrolls: info.scrollHeight > info.clientHeight + 1,
        small: shown.filter((n) => n.matches("button, .ca-btn, .cf-chip, .cf-in") && n.getBoundingClientRect().height < 44).map((n) => n.className),
        faint: shown
          .filter((n) => [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent!.trim()))
          .filter((n) => { const a = lum(getComputedStyle(n).color), b = lum(ground(n)); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) < 4.5; })
          .map((n) => `${n.className}: ${n.textContent}`),
      };
    });
    expect(r).toEqual({ panelFits: true, outside: [], cardScrolls: false, small: [], faint: [] });
    // The close button never covers the first fields.
    const x = (await modal.locator(".hm-x").boundingBox())!;
    const email = (await modal.locator('[name="email"]').boundingBox())!;
    expect(x.y + x.height <= email.y || x.x >= email.x + email.width || email.y + email.height <= x.y).toBe(true);
  });
}

test("Hire me opens the modal, Escape closes it and returns focus", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "networkidle" });
  const button = page.locator(".nav").getByRole("button", { name: /hire me/i }).or(page.locator(".nav").getByRole("link", { name: /hire me/i })).first();
  await button.click();
  const modal = page.getByRole("dialog", { name: "Tell me what you're building." });
  await expect(modal).toBeVisible({ timeout: 20_000 });
  await expect(modal.locator('[name="name"]')).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(modal).toBeHidden();
  await expect(button).toBeFocused();
});

test("an unsent message asks before closing, and a sent one thanks the visitor", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  // Nothing leaves the browser: the contact endpoint is answered here.
  let sent: Record<string, unknown> | undefined;
  await page.route("**/api/contact", (route) => {
    sent = route.request().postDataJSON();
    return route.fulfill({ json: { ok: true } });
  });
  const modal = await open(page);
  await modal.locator('[name="name"]').fill("Test Person");
  await page.mouse.click(6, 6);
  await expect(modal.getByRole("alertdialog")).toBeVisible();
  await modal.getByRole("button", { name: "Keep editing" }).click();
  await modal.locator('[name="email"]').fill("person@example.com");
  await modal.getByRole("radio", { name: "SaaS MVP" }).check();
  await modal.locator('[name="message"]').fill("A booking product for clinics, starting with the calendar.");
  await modal.getByRole("button", { name: "Send message" }).click();
  await expect(modal.getByRole("heading", { name: "Message sent. Thank you." })).toBeVisible();
  expect(sent).toMatchObject({ name: "Test Person", email: "person@example.com", service: "SaaS MVP" });
  await modal.locator(".cf-success").getByRole("button", { name: "Close" }).click();
  await expect(modal).toBeHidden();
});

test("the contact page keeps its dark form", async ({ page }) => {
  await page.goto("/contact");
  await expect(page.locator('.cf-page [name="name"]')).toHaveCSS("background-color", "rgb(14, 16, 19)");
  await expect(page.locator(".cf-page .cf-submit")).toHaveCSS("background-color", "rgb(212, 255, 63)");
});

test("each answer in the hero opens the form with that service chosen", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "networkidle" });
  const modal = page.locator("dialog.hm");
  for (const [answer, service] of [["Launch a SaaS", "SaaS MVP"], ["Add an AI assistant", "AI features"], ["Automate my sales", "Something else"], ["Get paid online", "Payments and billing"]]) {
    await page.locator(".hero-ask a", { hasText: answer }).click();
    await expect(modal.locator('input[name="service"]:checked')).toHaveValue(service, { timeout: 20_000 });
    await page.keyboard.press("Escape");
    await expect(modal).toBeHidden();
  }
});
