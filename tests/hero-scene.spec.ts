import { expect, test, type Page } from "@playwright/test";
import { HERO_MODES } from "@/lib/hero-modes";
import { SITE } from "@/lib/site";

/**
 * Homepage hero scene (components/HeroLaunchScene.tsx) and the hero's left column.
 * Run `npm run build` first, then `npm run test:hero`. The sequence is CSS-timed (8s per mode),
 * so the auto-cycle tests wait in real time.
 */

const scene = (page: Page) => page.locator(".hls");
const tab = (page: Page, label: string) => page.getByRole("tab", { name: label });
const panel = (page: Page) => page.locator("#hl-panel");
const start = (page: Page) => scene(page).getByRole("link", { name: /Start with this/ });

async function expectSelected(page: Page, index: number) {
  for (const [i, m] of HERO_MODES.entries()) {
    await expect(tab(page, m.label)).toHaveAttribute("aria-selected", String(i === index));
    await expect(tab(page, m.label)).toHaveAttribute("tabindex", i === index ? "0" : "-1");
  }
  await expect(panel(page)).toHaveAttribute("aria-labelledby", `hl-tab-${HERO_MODES[index].id}`);
  await expect(page.locator(`#hl-out-${HERO_MODES[index].id}`)).toHaveAttribute("data-on", "");
}

/** Wait until the entrance is over and the sequence is playing. */
async function playing(page: Page) {
  // The scene starts once it is at least 35% visible; bring it fully into view first.
  await page.locator(".hl-stage").scrollIntoViewIfNeeded();
  await expect(scene(page)).toHaveAttribute("data-play", "", { timeout: 10_000 });
}

test.describe("desktop", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("satellites are keyboard operable tabs with correct aria", async ({ page }) => {
    await page.goto("/");
    await playing(page);
    await expect(page.getByRole("tablist", { name: "What do you want to build?" })).toBeVisible();
    for (const m of HERO_MODES) await expect(tab(page, m.label)).toHaveAttribute("aria-controls", "hl-panel");
    await expect(panel(page)).toHaveAttribute("role", "tabpanel");
    await expect(panel(page).locator(".hl-chrome")).toHaveAttribute("aria-hidden", "true");

    await tab(page, HERO_MODES[0].label).focus();
    await expectSelected(page, 0);
    await page.keyboard.press("ArrowRight");
    await expectSelected(page, 1);
    await expect(tab(page, HERO_MODES[1].label)).toBeFocused();
    await page.keyboard.press("End");
    await expectSelected(page, 3);
    await page.keyboard.press("ArrowRight");
    await expectSelected(page, 0);
    await page.keyboard.press("ArrowLeft");
    await expectSelected(page, 3);
    await page.keyboard.press("Home");
    await expectSelected(page, 0);
    await expect(tab(page, HERO_MODES[0].label)).toBeFocused();
    await expect(scene(page)).not.toHaveAttribute("data-auto", "");

    // Focus ring: 2px lime outline, 2px offset.
    const ring = await tab(page, HERO_MODES[0].label).evaluate((el) => {
      const s = getComputedStyle(el.querySelector(".hl-sat-in")!);
      return [s.outlineStyle, s.outlineWidth, s.outlineOffset];
    });
    expect(ring).toEqual(["solid", "2px", "2px"]);
  });

  test("auto-cycles through modes, then stops for good after the visitor hovers a satellite", async ({ page }) => {
    await page.goto("/");
    await page.mouse.move(2, 890);
    await playing(page);
    await expect(scene(page)).toHaveAttribute("data-auto", "");
    await expect(tab(page, HERO_MODES[1].label)).toHaveAttribute("aria-selected", "true", { timeout: 12_000 });

    await tab(page, HERO_MODES[3].label).hover();
    await expectSelected(page, 3);
    await expect(scene(page)).not.toHaveAttribute("data-auto", "");
    await page.mouse.move(2, 890);
    await page.waitForTimeout(9_000);
    await expectSelected(page, 3);
  });

  test("switching modes crossfades: the old scene exits while the new one starts from zero", async ({ page }) => {
    await page.goto("/");
    await playing(page);
    await page.waitForTimeout(2_000);
    await tab(page, HERO_MODES[2].label).click();
    await expect(page.locator(".hl-scene.hl-exit")).toHaveCount(1);
    const t = await page.locator(".hl-scene:not(.hl-exit)").evaluate((el) => el.getAnimations().find((a) => (a as CSSAnimation).animationName === "hlClock")?.currentTime);
    expect(Number(t)).toBeLessThan(1_000);
    await expect(page.locator(".hl-scene.hl-exit")).toHaveCount(0);
    await expect(page.locator(".hl-scene")).toHaveCount(1);
  });

  for (const m of HERO_MODES) {
    test(`"Start with this" opens the hire modal with "${m.service}" for "${m.label}"`, async ({ page }) => {
      await page.goto("/");
      await tab(page, m.label).click();
      await start(page).click();
      const dialog = page.locator("dialog.hm");
      await expect(dialog).toBeVisible();
      await expect(dialog.locator(`input[name="service"][value="${m.service}"]`)).toBeChecked();
      await expect(dialog.locator('input[name="service"]:checked')).toHaveCount(1);
    });
  }

  test("the lead carries the scene source and mode", async ({ page }) => {
    let body: Record<string, unknown> | null = null;
    await page.route("**/api/contact", async (route) => {
      body = route.request().postDataJSON();
      await route.fulfill({ json: { ok: true } });
    });
    await page.goto("/");
    await tab(page, "Get paid online").click();
    await start(page).click();
    const dialog = page.locator("dialog.hm");
    await dialog.getByLabel("Name").fill("Ada Lovelace");
    await dialog.getByLabel("Email").fill("ada@example.com");
    await dialog.getByLabel("Project details").fill("We need checkout and subscriptions for our app.");
    await dialog.getByRole("button", { name: /Send message/ }).click();
    await expect(dialog.getByRole("heading", { name: "Message sent. Thank you." })).toBeVisible();
    expect(body).toMatchObject({ service: "Payments and billing", source: "hero-scene", heroChoice: "Get paid online" });
  });

  test("the booking link lives in the hero text block and uses SITE.booking", async ({ page }) => {
    await page.goto("/");
    const link = page.locator("#top .hero-book");
    await expect(link).toHaveAttribute("href", SITE.booking);
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    await expect(link).toContainText(SITE.bookingLabel);
    await expect(scene(page).locator(`a[href="${SITE.booking}"]`)).toHaveCount(0);
    await expect(page.locator("#top .hero-proof a")).toHaveAttribute("href", "/case-studies/leadsmind");
  });

  test("the stage text is not selectable and the connectors pulse", async ({ page }) => {
    await page.goto("/");
    await playing(page);
    expect(await page.locator(".hl-stage").evaluate((el) => getComputedStyle(el).userSelect)).toBe("none");
    await expect(page.locator(".hl-link")).toHaveCount(4);
    await expect(page.locator(".hl-nd")).toHaveCount(4);
    const comets = await page.locator(".hl-cm").evaluateAll((els) => els.filter((el) => el.getAnimations().some((a) => a.playState === "running")).length);
    expect(comets).toBe(12);
  });

  test("pauses while the stage is off-screen", async ({ page }) => {
    await page.goto("/");
    await playing(page);
    await expect(scene(page)).not.toHaveAttribute("data-paused", "");
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(scene(page)).toHaveAttribute("data-paused", "");
    const state = await page.locator(".hl-scene").last().evaluate((el) => getComputedStyle(el).animationPlayState);
    expect(state).toContain("paused");
  });

  test("the h1 stays the LCP element and nothing shifts", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await page.waitForTimeout(3_000);
    const r = await page.evaluate(
      () =>
        new Promise<{ lcpInH1: boolean; tag: string; cls: number }>((resolve) => {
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
            resolve({ lcpInH1: !!el?.closest("h1"), tag: el ? el.outerHTML.slice(0, 80) : "none", cls });
          }, 200);
        }),
    );
    expect(r.lcpInH1, `LCP element: ${r.tag}`).toBe(true);
    expect(r.cls).toBe(0);
  });

  test("stage keeps its size while modes play", async ({ page }) => {
    await page.goto("/");
    await playing(page);
    const sizes = new Set<string>();
    for (const m of HERO_MODES) {
      await tab(page, m.label).click();
      await page.waitForTimeout(400);
      const b = (await scene(page).boundingBox())!;
      sizes.add(`${Math.round(b.width)}x${Math.round(b.height)}`);
    }
    expect([...sizes]).toHaveLength(1);
  });
});

// 1440x900 at 100% zoom, and ~1536x730: a 1920x1080 display at 125% OS scaling minus the browser chrome.
for (const vp of [
  { width: 1440, height: 900 },
  { width: 1536, height: 730 },
]) {
  test(`the whole text block and the scene's top 220px are above the fold at ${vp.width}x${vp.height}`, async ({ page }) => {
    await page.setViewportSize(vp);
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1_200);
    const r = await page.evaluate(() => {
      const box = (s: string) => document.querySelector(s)!.getBoundingClientRect();
      // The booking link and proof row keep 44px tap areas; measure their text.
      const text = (s: string) => {
        const rg = document.createRange();
        rg.selectNodeContents(document.querySelector(s)!);
        return rg.getBoundingClientRect();
      };
      return {
        navBottom: box("nav.nav").bottom,
        badgeTop: box("#top .badge-live").top,
        bottoms: {
          h1: box("#top h1").bottom,
          sub: box("#top .hero-sub").bottom,
          meta: box("#top .hero-meta").bottom,
          ctas: box("#top .hero-ctas").bottom,
          book: text("#top .hero-book").bottom,
          proof: text("#top .hero-proof").bottom,
          cue: box("#top .hero-cue").bottom,
        },
        sceneTop: box(".hl-stage").top,
        winTop: box(".hl-win").top,
        satBottom: box(".hl-sat-0").bottom,
      };
    });
    expect(r.badgeTop).toBeGreaterThanOrEqual(r.navBottom);
    for (const [k, b] of Object.entries(r.bottoms)) expect(b, k).toBeLessThanOrEqual(vp.height);
    expect(vp.height - r.sceneTop, "scene peek").toBeGreaterThanOrEqual(220);
    expect(r.satBottom, "upper satellites").toBeLessThanOrEqual(vp.height);
    expect(r.winTop, "top of the window").toBeLessThan(vp.height);
  });
}

test.describe("text block and header", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("the type tiers step down strictly", async ({ page }) => {
    await page.goto("/");
    const px = await page.evaluate(() => {
      const fs = (s: string) => parseFloat(getComputedStyle(document.querySelector(s)!).fontSize);
      return { h1: fs("#top h1"), sub: fs("#top .hero-sub"), btn: fs("#top .hero-cta"), meta: fs("#top .hero-meta"), proof: fs("#top .hero-proof") };
    });
    expect(px.h1).toBeGreaterThan(px.sub);
    expect(px.sub).toBeGreaterThan(px.btn);
    expect(px.btn).toBeGreaterThan(px.meta);
    expect(px.meta).toBeGreaterThan(px.proof);
    expect(px).toMatchObject({ btn: 17, meta: 14, proof: 12.5 });
  });

  test("the entrance stagger finishes within 800ms and starts the h1 at once", async ({ page }) => {
    await page.goto("/");
    const t = await page.evaluate(() => {
      const ms = (v: string) => (v.endsWith("ms") ? parseFloat(v) : parseFloat(v) * 1000);
      const els = [...document.querySelectorAll<HTMLElement>("#top .hx, #top .h1-w")];
      const ends = els.map((e) => {
        const s = getComputedStyle(e);
        return ms(s.animationDelay) + ms(s.animationDuration);
      });
      return { count: els.length, end: Math.max(...ends), h1Start: ms(getComputedStyle(document.querySelector("#top .h1-w")!).animationDelay) };
    });
    expect(t.count).toBe(14); // badge, 7 h1 words, sub-heading, meta, buttons, booking, proof, cue
    expect(t.end).toBeLessThanOrEqual(800);
    expect(t.h1Start).toBeLessThanOrEqual(65);
  });

  test("the cue scrolls to the scene, below the sticky header", async ({ page }) => {
    await page.goto("/");
    await page.locator("#top .hero-cue").click();
    await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 5_000 }).toBeGreaterThan(300);
    await page.waitForTimeout(1_000); // smooth scroll settles
    const { navBottom, sceneTop } = await page.evaluate(() => ({
      navBottom: document.querySelector("nav.nav")!.getBoundingClientRect().bottom,
      sceneTop: document.getElementById("scene")!.getBoundingClientRect().top,
    }));
    expect(sceneTop).toBeGreaterThanOrEqual(navBottom);
    expect(sceneTop - navBottom).toBeLessThan(48);
  });

  test("the sticky header is frosted and gains its edge once scrolled", async ({ page }) => {
    await page.goto("/");
    const at = () =>
      page.evaluate(() => {
        const nav = document.querySelector("nav.nav")!;
        const s = getComputedStyle(nav);
        return { bg: s.backgroundColor, blur: s.backdropFilter, z: s.zIndex, edge: getComputedStyle(nav, "::after").opacity };
      });
    const top = await at();
    expect(top.bg).toBe("rgba(10, 11, 13, 0.78)");
    expect(top.blur).toContain("blur(14px)");
    expect(top.blur).toContain("saturate(1.4)");
    expect(Number(top.z)).toBeGreaterThan(40);
    expect(Number(top.edge)).toBe(0);
    await page.mouse.wheel(0, 300);
    await expect.poll(async () => Number((await at()).edge)).toBe(1);
  });
});

test.describe("reduced motion", () => {
  test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });

  test("shows the static built state: no entrance, sequence, pulses or auto-cycle; instant swaps", async ({ page }) => {
    await page.goto("/");
    await page.waitForTimeout(9_000);
    await expect(scene(page)).not.toHaveAttribute("data-play", "");
    await expectSelected(page, 0);
    const s = await page.evaluate(() => {
      const q = (sel: string) => document.querySelector(sel)!;
      return {
        anims: document.querySelector(".hls")!.getAnimations({ subtree: true }).length,
        sketch: getComputedStyle(q(".hl-sketch")).opacity,
        ui: getComputedStyle(q(".hl-ui")).opacity,
        toast: getComputedStyle(q(".hl-toast")).opacity,
        win: getComputedStyle(q(".hl-win")).opacity,
        comet: getComputedStyle(q(".hl-cm")).strokeDashoffset,
        transform: getComputedStyle(q(".hl-glow")).transform,
      };
    });
    expect(s).toMatchObject({ anims: 0, sketch: "0", ui: "1", toast: "1", win: "1", transform: "none" });

    await tab(page, "Automate my sales").click();
    await expectSelected(page, 2);
    await expect(page.locator(".hl-scene")).toHaveCount(1);
    await expect(panel(page)).toContainText("Won");
  });
});

for (const vp of [
  { width: 390, height: 844 },
  { width: 360, height: 740 },
]) {
  test.describe(`phone ${vp.width}`, () => {
    test.use({ viewport: vp, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

    test("2 x 2 chips above the window, no connectors, 44px targets, no overflow", async ({ page }) => {
      await page.goto("/");
      await page.waitForTimeout(1_800); // entrance animations settle
      // One snapshot, so nothing moves between measurements.
      const { boxes, win } = await page.evaluate(() => {
        const box = (el: Element) => {
          const r = el.getBoundingClientRect();
          return { x: r.x, y: r.y, width: r.width, height: r.height };
        };
        return { boxes: [...document.querySelectorAll('.hls [role="tab"]')].map(box), win: box(document.getElementById("hl-panel")!) };
      });
      expect(boxes[0].y).toBe(boxes[1].y);
      expect(boxes[2].y).toBe(boxes[3].y);
      expect(boxes[2].y).toBeGreaterThan(boxes[0].y);
      for (const b of boxes) {
        expect(b.height).toBeGreaterThanOrEqual(44);
        expect(b.y + b.height).toBeLessThan(win.y);
      }
      expect(win.width).toBeLessThanOrEqual(340);
      await expect(page.locator(".hl-links")).toBeHidden();

      expect((await start(page).boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect((await page.locator("#top .hero-book").boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect((await page.locator("#top .hero-proof a").boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(vp.width);

      // Tapping a chip switches mode and stops auto-cycling; the active chip shows its dot (not color alone).
      await tab(page, "Add an AI assistant").tap();
      await expect(tab(page, "Add an AI assistant")).toHaveAttribute("aria-selected", "true");
      await expect(scene(page)).not.toHaveAttribute("data-auto", "");
      // The dot fades in over 320ms; wait for it to settle.
      await expect.poll(() => tab(page, "Add an AI assistant").locator(".hl-sat-m").evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
    });
  });
}
