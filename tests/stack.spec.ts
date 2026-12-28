import { expect, test } from "@playwright/test";

for (const width of [320, 390, 768, 1024, 1200, 1280, 1440, 1920]) {
  test(`the tools orbit without touching each other at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const sys = page.locator("#stack .sk-sys");
    await sys.scrollIntoViewIfNeeded();
    await expect(sys).not.toHaveAttribute("data-wait");
    await page.waitForTimeout(1800);
    // Step the real animations through many moments and measure every pill at each one.
    const bad = await sys.evaluate((el) => {
      const anims = el.getAnimations({ subtree: true }).filter((a) => (a as CSSAnimation).animationName === "skTurn");
      const pills = [...el.querySelectorAll(".sk-pill")];
      const names = pills.map((p) => p.textContent);
      const round = getComputedStyle(pills[0].querySelector("b")!).display === "none";
      const out = new Set<string>();
      if (anims.length !== 3 + pills.length) out.add(`animations: ${anims.length}`);
      for (let t = 0; t < 400; t += 1.7) {
        anims.forEach((a) => (a.currentTime = t * 1000));
        const box = pills.map((p) => p.getBoundingClientRect());
        const sun = el.querySelector(".sk-sun")!.getBoundingClientRect();
        const hit = (a: DOMRect, b: DOMRect) => {
          if (round) return Math.hypot(a.x + a.width / 2 - b.x - b.width / 2, a.y + a.height / 2 - b.y - b.height / 2) < (a.width + b.width) / 2;
          return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
        };
        box.forEach((a, i) => {
          if (a.left < 0 || a.right > innerWidth) out.add(`${names[i]} leaves the screen`);
          if (Math.abs(a.height - (pills[i] as HTMLElement).offsetHeight) > 0.6) out.add(`${names[i]} is tilted`);
          // Distance from the sphere's middle to the nearest point of the pill.
          const cx = sun.x + sun.width / 2;
          const cy = sun.y + sun.height / 2;
          const near = round
            ? Math.hypot(a.x + a.width / 2 - cx, a.y + a.height / 2 - cy) - a.width / 2
            : Math.hypot(Math.max(a.left - cx, 0, cx - a.right), Math.max(a.top - cy, 0, cy - a.bottom));
          if (near < sun.width / 2) out.add(`${names[i]} covers the centre`);
          for (let j = 0; j < i; j++) if (hit(a, box[j])) out.add(`${names[i]} touches ${names[j]}`);
        });
      }
      return [...out];
    });
    expect(bad).toEqual([]);
    await expect(page.locator("#stack .sk-sun svg")).toBeVisible();
    const names = page.locator("#stack .sk-list dd");
    await expect(names).toHaveCount(26);
    if (width < 1200) await expect(names.first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  });
}

test("the orbits turn, can be paused, and stay still with reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.locator("#stack .sk-sys").scrollIntoViewIfNeeded();
  await page.waitForTimeout(1800);
  const at = () => page.locator("#stack .sk-pill").last().evaluate((n) => { const r = n.getBoundingClientRect(); return `${(r.x - n.closest(".sk-sys")!.getBoundingClientRect().x).toFixed(1)}`; });
  const a = await at();
  await expect.poll(at).not.toBe(a);
  await page.getByRole("button", { name: "Pause the orbits" }).click();
  const b = await at();
  await page.waitForTimeout(800);
  expect(await at()).toBe(b);
  await page.getByRole("button", { name: "Start the orbits" }).click();
  await expect.poll(at).not.toBe(b);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const c = await at();
  await page.waitForTimeout(800);
  expect(await at()).toBe(c);
});
