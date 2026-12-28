import { expect, test, type Page } from "@playwright/test";
import { posts } from "../content/blog";
import { allCaseStudies, unlistedCaseStudies } from "../content/case-studies";
import { services } from "../content/services";
import { showcase } from "../content/work/showcase";

const FINE = { ground: "rgb(255, 255, 255)", sideways: false, outside: [], spill: [], small: [], faint: [] };

/** What is wrong with the white part of an inner page: anything off screen, cut off, too small to tap or hard to read. */
async function problems(page: Page) {
  return page.locator(".pg").evaluate((m) => {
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
      // Tables, code and diagrams scroll sideways inside their own frame.
      outside: shown.filter((n) => !n.parentElement!.closest(".tbl, pre, .figsvg")).filter((n) => { const b = n.getBoundingClientRect(); return b.left < -0.5 || b.right > innerWidth + 0.5; }).map((n) => n.className),
      spill: text.filter((n) => n.scrollWidth > n.clientWidth + 1 && getComputedStyle(n).display !== "inline").map((n) => n.className || n.tagName),
      small: shown.filter((n) => n.matches("button, .cf-in, .cf-chip, .pg-btns a, .pg-ways a, .pg-serv a, .ap-vow a, .bl-row, .bl-topics button, .wi, .sp-card, summary, .ca-btn") && n.getBoundingClientRect().height < 44).map((n) => n.className),
      faint: text.filter((n) => { const a = lum(getComputedStyle(n).color), b = lum(ground(n)); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) < 4.5; }).map((n) => `${n.className}: ${n.textContent}`),
    };
  });
}

for (const path of ["/contact", "/hire", "/about", "/privacy-policy", "/blog", "/case-studies", "/services"])
  for (const [width, height] of [[320, 568], [390, 844], [768, 1024], [1024, 768], [1280, 720], [1440, 900], [1920, 1080]]) {
  test(`${path} is white, readable and fits at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    expect(await problems(page)).toEqual(FINE);
  });
}

test("the form comes straight after the opening, and the other ways to reach me follow it", async ({ page }) => {
  await page.goto("/contact");
  const order = await page.locator(".pg > :is(header, section)").evaluateAll((s) => s.map((n) => n.id || n.className.split(" ").pop()));
  expect(order).toEqual(["pg-head", "brief", "pg-reach", "pg-next", "pg-serv"]);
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
  const form = page.locator(".pg-form");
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

test("the about page sets the name on one line across the page, with the portrait on its rule", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/about");
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 390, 768, 1024, 1280, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    const r = await page.locator(".ap h1").evaluate((h) => {
      const range = document.createRange();
      range.selectNodeContents(h.firstChild!);
      const [name, img] = [range.getBoundingClientRect(), document.querySelector(".ap-me img")!.getBoundingClientRect()];
      const line = innerWidth < 768 ? document.querySelector(".ap-me dl")!.getBoundingClientRect().top : document.querySelector(".ap-me")!.getBoundingClientRect().bottom - 2;
      return { rows: range.getClientRects().length, fills: name.width / h.clientWidth, gap: Math.abs(img.bottom - line) };
    });
    expect(r.rows, `${width}`).toBe(1);
    expect(r.fills, `${width}`).toBeGreaterThan(0.93);
    expect(r.fills, `${width}`).toBeLessThanOrEqual(1.005);
    expect(r.gap, `${width}`).toBeLessThanOrEqual(1);
  }
});

test("moving between pages without a reload keeps each page's own look", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const looks = () =>
    page.evaluate(() =>
      [...document.querySelectorAll("main :is(h1, h2, section, header, .pg)")].map((n) => {
        const s = getComputedStyle(n);
        return [n.tagName, s.fontSize, s.lineHeight, s.marginTop, s.paddingTop, s.color, s.backgroundColor].join(" ");
      }),
    );
  const paths = ["/", "/blog", "/about", "/blog/stripe-vs-paystack", "/case-studies", "/contact", "/case-studies/leadsmind", "/services", "/privacy-policy", "/services/ai-developer", "/hire"];
  const fresh: Record<string, string[]> = {};
  for (const p of paths) {
    await page.goto(p, { waitUntil: "networkidle" });
    fresh[p] = await looks();
  }
  // Now on /hire: go round again with the site's own router.
  await page.evaluate(() => void ((window as unknown as { kept: boolean }).kept = true));
  for (const p of paths) {
    await page.evaluate((to) => (window as unknown as { next: { router: { push: (u: string) => void } } }).next.router.push(to), p);
    await expect(page).toHaveURL(new RegExp(`${p}$`));
    await page.waitForLoadState("networkidle");
    await expect.poll(looks, { timeout: 15_000 }).toEqual(fresh[p]);
  }
  expect(await page.evaluate(() => (window as unknown as { kept?: boolean }).kept)).toBe(true);
});

test("the privacy policy contents mark the section being read, and lead to it", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/privacy-policy", { waitUntil: "networkidle" });
  const toc = page.getByRole("navigation", { name: "On this page" });
  await expect(toc.locator("[aria-current]")).toHaveText("Who I am");
  for (const title of ["Cookies and tracking", "Security", "Contact"]) {
    await toc.getByRole("link", { name: title, exact: true }).click();
    await expect(page.locator(".pv-text").getByRole("heading", { name: title, exact: true })).toBeInViewport();
    await expect(toc.locator("[aria-current]")).toHaveText(title);
    await expect(toc).toBeInViewport();
  }
});

test("on phones the privacy policy contents open and close", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/privacy-policy", { waitUntil: "networkidle" });
  const toc = page.getByRole("navigation", { name: "On this page" });
  await expect(toc.getByRole("link")).toHaveCount(0);
  await toc.getByRole("button").click();
  await toc.getByRole("link", { name: "Your rights" }).click();
  await expect(page.getByRole("heading", { name: "Your rights" })).toBeInViewport();
  await expect(toc.getByRole("link")).toHaveCount(0);
});

for (const path of [...posts.map((p) => `/blog/${p.slug}`), ...[...allCaseStudies, ...unlistedCaseStudies].map((c) => `/case-studies/${c.slug}`), ...services.map((s) => `/services/${s.slug}`)])
  test(`${path} is white, readable and fits on phones, tablets and laptops`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    // Everything that opens is measured open.
    await page.locator(".pg details").evaluateAll((all) => all.forEach((d) => ((d as HTMLDetailsElement).open = true)));
    await page.evaluate(() => document.fonts.ready);
    for (const width of [320, 390, 820, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      expect(await problems(page), `${width}`).toEqual(FINE);
    }
    // Nothing is left of the old dark theme, diagrams included, and every link in the contents leads somewhere.
    const left = await page.locator(".pg").evaluate((m) => ({
      dark: /#(D4FF3F|9A9DA6|121418|ECEAE4|2E323B)/i.test(m.innerHTML),
      lost: [...m.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')].filter((a) => !document.getElementById(a.hash.slice(1))).map((a) => a.hash),
    }));
    expect(left).toEqual({ dark: false, lost: [] });
  });

test("the blog topics filter the guides, and the newest one leads", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/blog", { waitUntil: "networkidle" });
  const rows = page.locator(".bl-list .bl-row");
  await expect(page.locator(".bl-new")).toHaveAttribute("href", `/blog/${posts[0].slug}`);
  await expect(rows).toHaveCount(posts.length - 1);
  let total = 0;
  for (const topic of ["AI", "Planning an MVP", "Supabase and security", "Payments"]) {
    const button = page.getByRole("button", { name: topic, exact: true });
    await button.click();
    await expect(button).toHaveAttribute("aria-pressed", "true");
    total += await rows.count();
  }
  // Every guide belongs to exactly one topic.
  expect(total).toBe(posts.length);
  await page.getByRole("button", { name: "All guides" }).click();
  await expect(rows).toHaveCount(posts.length - 1);
});

test("the case studies page shows every project in order, and each one leads to the next", async ({ page }) => {
  await page.goto("/case-studies");
  const order = showcase.map((p) => p.href);
  expect(await page.locator(".wi").evaluateAll((a) => a.map((n) => n.getAttribute("href")))).toEqual(order);
  for (const [i, href] of order.entries()) {
    await page.goto(href);
    await expect(page.locator(".wi")).toHaveAttribute("href", order[(i + 1) % order.length]);
    // The whole screenshot is shown: its frame has the picture's own proportions.
    const [shown, own] = await page.locator(".sy-shot").evaluate((f) => {
      const img = f.querySelector("img")!;
      return [f.clientWidth / f.clientHeight, Number(img.getAttribute("width")) / Number(img.getAttribute("height"))];
    });
    expect(Math.abs(shown - own)).toBeLessThan(0.02);
  }
});

test("LeadsMind modules open and close from the keyboard", async ({ page }) => {
  await page.goto("/case-studies/leadsmind", { waitUntil: "networkidle" });
  const crm = page.locator("#mod-crm");
  await expect(page.locator(".sy-mods details")).toHaveCount(11);
  await expect(crm.getByText("Lead and deal pipeline")).toBeHidden();
  await crm.locator("summary").focus();
  await page.keyboard.press("Enter");
  await expect(crm.getByText("Lead and deal pipeline")).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(crm.getByText("Lead and deal pipeline")).toBeHidden();
});

test("the services page lists every service once", async ({ page }) => {
  await page.goto("/services");
  const hrefs = await page.locator(".sp-card").evaluateAll((a) => a.map((n) => n.getAttribute("href")));
  expect(hrefs.toSorted()).toEqual(services.map((s) => `/services/${s.slug}`).sort());
  // Projects are listed on /case-studies, not here.
  await expect(page.locator(".wi")).toHaveCount(0);
});

test("an unknown address gets a real 404 page in the site's own look", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect((await page.goto("/no-such-page"))!.status()).toBe(404);
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 390, 820, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    expect(await problems(page), `${width}`).toEqual(FINE);
  }
  for (const href of ["/", "/case-studies", "/blog", "/contact"]) await expect(page.locator(`.lo-head a[href="${href}"]`)).toBeVisible();
});
