import { expect, test, type Page } from "@playwright/test";
import { HERO_ROTATE_MS, HERO_SOURCE, HERO_TABS } from "@/lib/hero-offers";
import { SITE } from "@/lib/site";

/**
 * Homepage hero card (components/HeroValueCard.tsx). Run `npm run build` first, then `npm run test:hero`.
 */

const card = (page: Page) => page.locator(".hv");
const tab = (page: Page, label: string) => page.getByRole("tab", { name: label });
const activePanel = (page: Page) => page.locator('[role="tabpanel"]:not([hidden])');

/** The card only reacts (timers, clicks) once React has hydrated it. */
async function hydrated(page: Page) {
  await page.waitForFunction(() => {
    const el = document.querySelector(".hv-tab");
    return !!el && Object.keys(el).some((k) => k.startsWith("__react"));
  });
  await flushReact(page);
}

/** Fibers attach before passive effects run; React flushes those via MessageChannel, which the fake clock leaves real. */
async function flushReact(page: Page) {
  await page.evaluate(async () => {
    for (let i = 0; i < 10; i++) {
      await new Promise<void>((r) => {
        const c = new MessageChannel();
        c.port1.onmessage = () => r();
        c.port2.postMessage(0);
      });
    }
  });
}

async function expectSelected(page: Page, index: number) {
  for (const [i, t] of HERO_TABS.entries()) {
    await expect(tab(page, t.label)).toHaveAttribute("aria-selected", String(i === index));
    await expect(tab(page, t.label)).toHaveAttribute("tabindex", i === index ? "0" : "-1");
    await expect(page.locator(`#hv-panel-${t.id}`)).toBeVisible({ visible: i === index });
  }
}

test.describe("desktop", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("tabs are keyboard operable (arrows wrap, Home/End jump, focus follows)", async ({ page }) => {
    await page.goto("/");
    await tab(page, "Launch a SaaS").focus();
    await expectSelected(page, 0);

    await page.keyboard.press("ArrowRight");
    await expectSelected(page, 1);
    await expect(tab(page, "Add an AI assistant")).toBeFocused();

    await page.keyboard.press("End");
    await expectSelected(page, 3);
    await page.keyboard.press("ArrowRight");
    await expectSelected(page, 0);
    await page.keyboard.press("ArrowLeft");
    await expectSelected(page, 3);
    await page.keyboard.press("Home");
    await expectSelected(page, 0);
    await expect(tab(page, "Launch a SaaS")).toBeFocused();

    // Tab leaves the tablist for the panel's first control (roving tabindex).
    await page.keyboard.press("Tab");
    await expect(activePanel(page).getByRole("link", { name: "Plan my project" })).toBeFocused();
  });

  test("aria wiring", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("tablist", { name: "What do you want to build?" })).toBeVisible();
    for (const t of HERO_TABS) {
      const el = tab(page, t.label);
      await expect(el).toHaveAttribute("aria-controls", `hv-panel-${t.id}`);
      await expect(page.locator(`#hv-panel-${t.id}`)).toHaveAttribute("aria-labelledby", `hv-tab-${t.id}`);
    }
    await expect(page.getByRole("tabpanel")).toHaveCount(1); // hidden panels are out of the accessibility tree
    await expect(activePanel(page).locator(".hv-win")).toHaveAttribute("aria-hidden", "true");
  });

  for (const t of HERO_TABS) {
    test(`Plan my project opens the hire modal with "${t.service}" for "${t.label}"`, async ({ page }) => {
      await page.goto("/");
      await tab(page, t.label).click();
      await activePanel(page).getByRole("link", { name: "Plan my project" }).click();
      const dialog = page.locator("dialog.hm");
      await expect(dialog).toBeVisible();
      await expect(dialog.locator(`input[name="service"][value="${t.service}"]`)).toBeChecked();
      await expect(dialog.locator('input[name="service"]:checked')).toHaveCount(1);

      // A pre-selected service alone is not unsent input: Escape closes without the confirm prompt.
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
      await expect(activePanel(page).getByRole("link", { name: "Plan my project" })).toBeFocused();
    });
  }

  test("the lead carries the hero source and tab", async ({ page }) => {
    let body: Record<string, unknown> | null = null;
    await page.route("**/api/contact", async (route) => {
      body = route.request().postDataJSON();
      await route.fulfill({ json: { ok: true } });
    });
    await page.goto("/");
    await tab(page, "Automate my sales").click();
    await activePanel(page).getByRole("link", { name: "Plan my project" }).click();
    const dialog = page.locator("dialog.hm");
    await dialog.getByLabel("Name").fill("Ada Lovelace");
    await dialog.getByLabel("Email").fill("ada@example.com");
    await dialog.getByLabel("Project details").fill("Automate follow-ups for our sales team.");
    await dialog.getByRole("button", { name: /Send message/ }).click();
    await expect(dialog.getByRole("heading", { name: "Message sent. Thank you." })).toBeVisible();
    expect(body).toMatchObject({ service: "Something else", source: HERO_SOURCE, heroChoice: "Automate my sales" });
  });

  test("booking link uses SITE.booking and opens a new tab safely", async ({ page }) => {
    await page.goto("/");
    const link = activePanel(page).getByRole("link", { name: new RegExp(SITE.bookingLabel) });
    await expect(link).toHaveAttribute("href", SITE.booking);
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    await expect(link).toContainText(SITE.bookingLabel);
  });

  test("auto-advances until the visitor interacts, then stops for good", async ({ page }) => {
    await page.clock.install();
    await page.goto("/");
    await hydrated(page);
    await expect(card(page)).toHaveAttribute("data-auto", "");
    await page.clock.runFor(HERO_ROTATE_MS + 100);
    await expectSelected(page, 1);
    await page.clock.runFor(HERO_ROTATE_MS + 100);
    await expectSelected(page, 2);

    await card(page).hover();
    await expect(card(page)).not.toHaveAttribute("data-auto", "");
    await page.mouse.move(5, 5);
    await page.clock.runFor(HERO_ROTATE_MS * 3);
    await expectSelected(page, 2);
  });

  test("waits while the browser tab is hidden", async ({ page }) => {
    await page.clock.install();
    await page.goto("/");
    await hydrated(page);
    await page.evaluate(() => {
      Object.defineProperty(document, "hidden", { configurable: true, get: () => true });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await page.clock.runFor(HERO_ROTATE_MS * 2);
    await expectSelected(page, 0);
    await page.evaluate(() => {
      Object.defineProperty(document, "hidden", { configurable: true, get: () => false });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await page.clock.runFor(HERO_ROTATE_MS + 100);
    await expectSelected(page, 1);
  });

  test("switching tabs never changes the card's size", async ({ page }) => {
    await page.goto("/");
    const sizes = new Set<string>();
    for (const t of HERO_TABS) {
      await tab(page, t.label).click();
      const b = (await card(page).boundingBox())!;
      sizes.add(`${Math.round(b.width)}x${Math.round(b.height)}`);
    }
    expect([...sizes]).toHaveLength(1);
  });

  test("the h1 stays the LCP element and the hero has no layout shift", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await page.waitForTimeout(2500);
    const r = await page.evaluate(
      () =>
        new Promise<{ lcpInH1: boolean; lcpTag: string; cls: number }>((resolve) => {
          let lcp: Element | null = null;
          let cls = 0;
          new PerformanceObserver((l) => {
            for (const e of l.getEntries()) lcp = (e as PerformanceEntry & { element: Element | null }).element;
          }).observe({ type: "largest-contentful-paint", buffered: true });
          new PerformanceObserver((l) => {
            for (const e of l.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[])
              if (!e.hadRecentInput) cls += e.value;
          }).observe({ type: "layout-shift", buffered: true });
          setTimeout(() => {
            const el = lcp as Element | null;
            resolve({ lcpInH1: !!el?.closest("h1"), lcpTag: el ? el.outerHTML.slice(0, 80) : "none", cls });
          }, 200);
        }),
    );
    expect(r.lcpInH1, `LCP element: ${r.lcpTag}`).toBe(true);
    expect(r.cls).toBe(0);
  });
});

test.describe("reduced motion", () => {
  test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });

  test("no auto-advance, static notifications, instant switching", async ({ page }) => {
    await page.clock.install();
    await page.goto("/");
    await hydrated(page);
    await page.clock.runFor(HERO_ROTATE_MS * 3);
    await expectSelected(page, 0);
    const notes = activePanel(page).locator(".hv-note");
    await expect(notes).toHaveCount(3);
    for (const n of await notes.all()) {
      expect(await n.evaluate((el) => [getComputedStyle(el).animationName, getComputedStyle(el).opacity])).toEqual(["none", "1"]);
    }
    await tab(page, "Get paid online").click();
    expect(await activePanel(page).evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
  });
});

test.describe("phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

  test("pills scroll in one row, two notifications, full-width buttons, 44px targets", async ({ page }) => {
    await page.goto("/");
    const row = page.locator(".hv-tabs");
    const r = await row.evaluate((el) => ({
      scrollable: el.scrollWidth > el.clientWidth,
      snap: getComputedStyle(el).scrollSnapType,
      tops: [...el.children].map((c) => Math.round(c.getBoundingClientRect().top)),
      heights: [...el.children].map((c) => c.getBoundingClientRect().height),
    }));
    expect(r.scrollable).toBe(true);
    expect(r.snap).toContain("x");
    expect(new Set(r.tops).size).toBe(1);
    for (const h of r.heights) expect(h).toBeGreaterThanOrEqual(44);

    await expect(activePanel(page).locator(".hv-note:visible")).toHaveCount(2);

    const panel = (await activePanel(page).boundingBox())!;
    for (const name of ["Plan my project", new RegExp(SITE.bookingLabel)]) {
      const b = (await activePanel(page).getByRole("link", { name }).boundingBox())!;
      expect(Math.round(b.width)).toBe(Math.round(panel.width));
      expect(b.height).toBeGreaterThanOrEqual(44);
    }
    const proof = (await page.locator(".hv-proof a").boundingBox())!;
    expect(proof.height).toBeGreaterThanOrEqual(44);

    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });

  test("auto-advance scrolls the selected pill into view inside the row, never the page", async ({ page }) => {
    await page.clock.install();
    await page.goto("/");
    await hydrated(page);
    const row = page.locator(".hv-tabs");
    for (let i = 0; i < 3; i++) {
      await page.clock.runFor(HERO_ROTATE_MS + 100);
      await flushReact(page);
    }
    await expectSelected(page, 3);
    await expect.poll(() => row.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });
});
