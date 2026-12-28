import { expect, test } from "@playwright/test";

for (const path of ["/contact", "/hire"])
  for (const [width, height] of [[320, 568], [390, 844], [768, 1024], [1024, 768], [1280, 720], [1440, 900], [1920, 1080]]) {
  test(`${path} is white, readable and fits at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    const r = await page.locator("main.ct").evaluate((m) => {
      const shown = [...m.querySelectorAll<HTMLElement>("*")].filter((n) => n.checkVisibility() && !n.closest(".sr, .cf-hp, svg"));
      const lum = (c: string) => {
        const [x, y, z] = c.match(/[\d.]+/g)!.slice(0, 3).map((v) => { const s = Number(v) / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
        return 0.2126 * x + 0.7152 * y + 0.0722 * z;
      };
      const ground = (n: Element | null): string => {
        for (; n; n = n.parentElement) { const c = getComputedStyle(n).backgroundColor; if (!/, 0\)$|transparent/.test(c)) return c; }
        return "rgb(255, 255, 255)";
      };
      const text = shown.filter((n) => [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent!.trim()));
      return {
        ground: getComputedStyle(m).backgroundColor,
        sideways: document.documentElement.scrollWidth > innerWidth,
        outside: shown.filter((n) => { const b = n.getBoundingClientRect(); return b.left < -0.5 || b.right > innerWidth + 0.5; }).map((n) => n.className),
        spill: text.filter((n) => n.scrollWidth > n.clientWidth + 1 && getComputedStyle(n).display !== "inline").map((n) => n.className || n.tagName),
        small: shown.filter((n) => n.matches("button, .cf-in, .cf-chip, .ct-btns a, .ct-ways a, .ct-serv a, summary, .ca-btn") && n.getBoundingClientRect().height < 44).map((n) => n.className),
        faint: text.filter((n) => { const a = lum(getComputedStyle(n).color), b = lum(ground(n)); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) < 4.5; }).map((n) => `${n.className}: ${n.textContent}`),
      };
    });
    expect(r).toEqual({ ground: "rgb(255, 255, 255)", sideways: false, outside: [], spill: [], small: [], faint: [] });
  });
}

test("the form comes straight after the opening, and the other ways to reach me follow it", async ({ page }) => {
  await page.goto("/contact");
  const order = await page.locator("main.ct > :is(header, section)").evaluateAll((s) => s.map((n) => n.id || n.className.split(" ").pop()));
  expect(order).toEqual(["ct-head", "brief", "ct-reach", "ct-next", "ct-serv"]);
});

test("a brief with mistakes is explained, and a sent one thanks the visitor", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  // Nothing leaves the browser: the contact endpoint is answered here.
  let sent: Record<string, unknown> | undefined;
  await page.route("**/api/contact", (route) => {
    sent = route.request().postDataJSON();
    return route.fulfill({ json: { ok: true } });
  });
  await page.goto("/contact", { waitUntil: "networkidle" });
  const form = page.locator(".ct-form");
  await form.getByRole("button", { name: "Send message" }).click();
  await expect(form.locator(".cf-err").first()).toBeVisible();
  await form.locator('[name="name"]').fill("Test Person");
  await form.locator('[name="email"]').fill("person@example.com");
  await form.getByRole("radio", { name: "AI features" }).check();
  await form.locator('[name="message"]').fill("A support assistant for our help centre, starting with search.");
  await form.getByRole("button", { name: "Send message" }).click();
  await expect(form.getByRole("heading", { name: "Message sent. Thank you." })).toBeVisible();
  expect(sent).toMatchObject({ service: "AI features", source: "contact-page" });
});

test("the hire page asks in three steps, checks each one, and thanks the visitor", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  // Nothing leaves the browser: the contact endpoint is answered here.
  let sent: Record<string, unknown> | undefined;
  await page.route("**/api/contact", (route) => {
    sent = route.request().postDataJSON();
    return route.fulfill({ json: { ok: true } });
  });
  await page.goto("/hire", { waitUntil: "networkidle" });
  const form = page.locator(".hi-form");
  const next = form.getByRole("button", { name: "Continue" });
  // An empty step explains itself and stays put.
  await next.click();
  await expect(form.locator(".cf-err")).toHaveCount(1);
  await form.getByRole("radio", { name: "SaaS MVP" }).check();
  await next.click();
  await expect(form.getByRole("heading", { name: "Tell me about the project." })).toBeFocused();
  await expect(form.getByRole("heading", { name: "Tell me about the project." })).toBeInViewport();
  await expect(form.locator(".cf-err:visible")).toHaveCount(0);
  await form.locator('[name="message"]').fill("A booking product for clinics, starting with the calendar.");
  await next.click();
  // Going back keeps the answers.
  await form.getByRole("button", { name: "What you need" }).click();
  await expect(form.getByRole("radio", { name: "SaaS MVP" })).toBeChecked();
  await next.click();
  await next.click();
  await form.locator('[name="name"]').fill("Test Person");
  await form.locator('[name="email"]').fill("person@example.com");
  await form.locator('[name="email"]').press("Enter");
  await expect(form.getByRole("heading", { name: "Message sent. Thank you." })).toBeVisible();
  expect(sent).toMatchObject({ name: "Test Person", service: "SaaS MVP", source: "hire-page" });
});

for (const width of [390, 820, 1440])
  test(`the portrait stands on the form panel at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/hire");
    const box = async (q: string) => (await page.locator(q).boundingBox())!;
    const [me, panel, h1] = [await box(".hi-me"), await box(".hi-form"), await box(".hi h1")];
    expect(Math.abs(me.y + me.height - panel.y)).toBeLessThanOrEqual(1);
    expect(me.x >= h1.x + h1.width || me.y >= h1.y + h1.height).toBe(true);
  });
