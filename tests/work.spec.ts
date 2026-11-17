import { expect, test } from "@playwright/test";

const slugs = ["leadsmind", "velocity", "sentinel", "pulse", "world-teachers-academy", "flutron"];

test("every project keeps a working case study link and a real screenshot", async ({ page, request }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  const section = page.locator("#work");
  await expect(section.locator(".sw-project")).toHaveCount(6);
  const ctas = section.locator(".sw-cta");
  expect(await ctas.evaluateAll((nodes) => nodes.map((node) => node.getAttribute("href")))).toEqual(slugs.map((s) => `/case-studies/${s}`));
  for (const slug of slugs) expect((await request.get(`/case-studies/${slug}`)).status()).toBe(200);
  // No placeholder frames: every screenshot in content/work/showcase.ts exists in /public.
  await expect(section.locator(".sw-missing")).toHaveCount(0);
  await expect(section.locator(".sw-img img")).toHaveCount(6);
  // Live links open in a new tab safely.
  const live = section.locator(".sw-live");
  expect(await live.evaluateAll((nodes) => nodes.map((n) => [n.getAttribute("target"), n.getAttribute("rel")]))).toEqual(
    Array.from({ length: await live.count() }, () => ["_blank", "noopener noreferrer"]),
  );
  await ctas.first().focus();
  await expect(ctas.first()).toBeFocused();
  expect(await ctas.first().evaluate((node) => getComputedStyle(node).outlineStyle)).toBe("solid");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/case-studies\/leadsmind$/);
  expect(errors).toEqual([]);
});

for (const width of [320, 390, 768, 820, 1024, 1280, 1440]) {
  test(`the gallery fits without overflow and keeps its screenshots legible at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const section = page.locator("#work");
    await expect(section.getByRole("heading", { level: 3 })).toHaveCount(7);
    const boxes = await section.locator(".sw-shot").evaluateAll((nodes) =>
      nodes.map((node) => {
        const { x, width, height } = node.getBoundingClientRect();
        return { x, width, height };
      }),
    );
    boxes.forEach((box) => {
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width + 1);
      // Screenshots stay large enough to read: never narrower than two thirds of a phone, 40% of a desktop.
      expect(box.width).toBeGreaterThanOrEqual(width < 768 ? width * 0.66 : width * 0.4);
    });
    // One uniform 16:10 frame for every project, and screenshots are cropped to fit, never stretched.
    const frames = await section.locator(".sw-img img").evaluateAll((nodes) =>
      nodes.map((node) => {
        const img = node as HTMLImageElement;
        return { ratio: img.clientWidth / img.clientHeight, fit: getComputedStyle(img).objectFit };
      }),
    );
    frames.forEach((f) => {
      expect(Math.abs(f.ratio - 1.6)).toBeLessThan(0.02);
      expect(f.fit).toBe("cover");
    });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  });
}

for (const width of [390, 1440]) {
  test(`project images open at full size with keyboard and touch-friendly controls at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const trigger = page.getByRole("button", { name: "Enlarge Leadsmind project image" });
    await trigger.focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Close project image" })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(dialog.getByRole("region")).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(dialog.getByRole("button", { name: "Close project image" })).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(dialog.getByRole("button", { name: "Actual size" })).toBeFocused();
    const image = dialog.locator("img");
    await image.evaluate((img: HTMLImageElement) => img.decode());
    expect(await image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(1672);
    expect(await image.evaluate(img => img.clientWidth)).toBeLessThan(width);
    await dialog.getByRole("button", { name: "Actual size" }).click();
    await expect(dialog.getByRole("button", { name: "Fit to screen" })).toHaveAttribute("aria-pressed", "true");
    expect(await image.evaluate(img => img.clientWidth)).toBe(1672);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.keyboard.press("Escape");
    await expect(dialog).not.toBeVisible();
    await expect(trigger).toBeFocused();
    await trigger.click();
    await expect(page.getByRole("dialog").getByRole("button", { name: "Actual size" })).toHaveAttribute("aria-pressed", "false");
    await page.getByRole("button", { name: "Close project image" }).click();
    await expect(trigger).toBeFocused();
  });
}

test("all images, project content and case-study links remain available without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto("/");
  const section = page.locator("#work");
  await expect(section.locator(".sw-project")).toHaveCount(6);
  for (const slug of slugs) {
    const project = section.locator(`#work-${slug}`);
    await expect(project.locator("h3")).toBeVisible();
    await project.locator(".sw-img").scrollIntoViewIfNeeded();
    await expect(project.locator(".sw-img img")).toBeVisible();
    await expect(project.locator(".sw-cta")).toHaveAttribute("href", `/case-studies/${slug}`);
  }
  await context.close();
});

test("entrance motion runs once and switches off when reduced motion is requested", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const heading = page.locator("#work-leadsmind .sw-project-head");
  await heading.scrollIntoViewIfNeeded();
  await expect(heading).toHaveAttribute("data-entered", "true");
  expect(await heading.evaluate(node => getComputedStyle(node).animationName)).toBe("sw-enter");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(heading).not.toHaveAttribute("data-entered", "true");
  expect(await heading.evaluate(node => getComputedStyle(node).animationName)).toBe("none");
});
