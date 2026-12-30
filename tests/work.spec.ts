import { expect, test } from "@playwright/test";

const slugs = ["kova", "sentinel", "pulse", "leadsmind", "mylivetools", "velocity"];

test("every project keeps a working case study link and a real screenshot", async ({ page, request }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  const section = page.locator("#work");
  const links = section.locator(".wk-p:not([data-clone]) h3 a");
  expect(await links.evaluateAll((nodes) => nodes.map((node) => node.getAttribute("href")))).toEqual(slugs.map((s) => `/case-studies/${s}`));
  for (const slug of slugs) expect((await request.get(`/case-studies/${slug}`)).status()).toBe(200);
  await expect(section.locator(".wk-p:not([data-clone]) .wk-shot img")).toHaveCount(slugs.length);
  // The homepage never sends visitors to the products' own sites; only to the case studies.
  await expect(section.locator('a[target="_blank"]')).toHaveCount(0);
  await links.nth(1).focus();
  await page.keyboard.press("Tab");
  await expect(links.nth(2)).toBeFocused();
  expect(await links.nth(2).evaluate((node) => getComputedStyle(node, "::after").outlineStyle)).toBe("solid");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/case-studies\/pulse$/, { timeout: 15_000 });
  expect(errors).toEqual([]);
});

test("unlisted projects appear in no listing, but their pages still work", async ({ page, request }) => {
  for (const path of ["/", "/case-studies", "/services", "/case-studies/leadsmind", "/case-studies/velocity"]) {
    await page.goto(path);
    await expect(page.locator('a[href*="flutron"], a[href*="world-teachers"]')).toHaveCount(0);
  }
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const path of ["/case-studies/flutron", "/case-studies/world-teachers-academy", "/services/nextjs-developer", "/services/full-stack-developer"]) {
    expect((await request.get(path)).status()).toBe(200);
    expect(sitemap).toContain(path);
  }
});

for (const width of [320, 390, 768, 820, 1024, 1280, 1440, 1920]) {
  test(`the carousel fits and slides through every project at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const section = page.locator("#work");
    await section.locator(".wk-nav").scrollIntoViewIfNeeded();
    await expect(section.getByRole("heading", { level: 3 })).toHaveCount(slugs.length);
    await expect(section.locator("[data-clone]")).toHaveCount(slugs.length);
    const slides = () => section.locator(".wk-p").evaluateAll((nodes) =>
      nodes.map((node) => {
        const img = node.querySelector("img")!;
        const r = img.getBoundingClientRect();
        return { x: r.x, right: r.right, width: r.width, ratio: r.width / r.height, real: Number(img.getAttribute("width")) / Number(img.getAttribute("height")) };
      }),
    );
    const first = await slides();
    // First slide on the page margin and fully visible; the second one peeks in.
    expect(Math.abs(first[0].x - (await section.locator("h2").evaluate((n) => n.getBoundingClientRect().x)))).toBeLessThan(1.5);
    expect(first[0].right).toBeLessThanOrEqual(width);
    expect(first[1].x).toBeLessThan(width);
    // Never cropped from tablets up.
    if (width >= 768) first.forEach((s) => expect(Math.abs(s.ratio - s.real)).toBeLessThan(0.02));

    // Next runs through every project and comes round to the first; Previous goes back over the join.
    const margin = first[0].x;
    const atMargin = () => section.locator(".wk-p").evaluateAll((nodes, m) =>
      nodes.filter((n) => Math.abs(n.getBoundingClientRect().x - m) < 2).map((n) => n.querySelector("a")!.getAttribute("href")!.split("/").pop()), margin);
    for (const slug of [...slugs.slice(1), slugs[0]]) {
      await section.getByRole("button", { name: "Next project" }).click();
      await expect.poll(atMargin).toEqual([slug]);
    }
    await section.getByRole("button", { name: "Previous project" }).click();
    await expect.poll(atMargin).toEqual([slugs.at(-1)]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  });
}

test("the slider moves right to left by itself, loops, and can be paused", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const track = page.locator(".wk-track");
  await track.scrollIntoViewIfNeeded();
  await page.mouse.move(2, 2);
  const left = () => track.evaluate((n) => Math.round(n.scrollLeft));
  const seen: number[] = [];
  for (let n = 0; n < slugs.length + 1; n++) {
    const before = await left();
    await expect.poll(left, { timeout: 9000 }).not.toBe(before);
    // Always travels forwards; the unseen step back at the join is the only decrease.
    await page.waitForTimeout(1300);
    seen.push(await left());
  }
  const last = slugs.length - 1;
  expect(seen[0]).toBeGreaterThan(0);
  for (let n = 1; n < last; n++) expect(seen[n]).toBeGreaterThan(seen[n - 1]);
  expect(seen[last]).toBeLessThan(3);
  expect(seen[last + 1]).toBe(seen[0]);
  await page.getByRole("button", { name: "Pause the slider" }).click();
  await page.mouse.move(2, 2);
  await page.evaluate(() => (document.activeElement as HTMLElement).blur());
  const rest = await left();
  await page.waitForTimeout(4500);
  expect(await left()).toBe(rest);
});

test("dragging with the mouse slides the row without opening a project", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const track = page.locator(".wk-track");
  await track.scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  const box = (await page.locator("#work-kova .wk-shot").boundingBox())!;
  const y = Math.min(box.y + 150, 850);
  await page.mouse.move(box.x + 700, y);
  await page.mouse.down();
  await page.mouse.move(box.x + 300, y, { steps: 12 });
  await page.mouse.up();
  await page.waitForTimeout(1500);
  const x = (await page.locator("#work-sentinel .wk-shot").boundingBox())!.x;
  expect(Math.abs(x - box.x)).toBeLessThan(3);
  await expect(page).toHaveURL(/\/$/);
  // A plain click still opens the project.
  await page.mouse.click(x + 200, y);
  await expect(page).toHaveURL(/\/case-studies\/sentinel$/, { timeout: 15_000 });
});

test("clicking a screenshot opens its case study, with or without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto("/");
  const project = page.locator("#work-pulse");
  await expect(project.locator("h3")).toBeVisible();
  await project.scrollIntoViewIfNeeded();
  const box = (await project.locator(".wk-shot").boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + Math.min(box.height / 2, 200));
  await expect(page).toHaveURL(/\/case-studies\/pulse$/, { timeout: 15_000 });
  await context.close();
});
