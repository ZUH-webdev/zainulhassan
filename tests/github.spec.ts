import { expect, test } from "@playwright/test";

for (const width of [320, 390, 768, 1024, 1440, 1920]) {
  test(`github: the skyline and day map line up and fit at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const section = page.locator("#github");
    const visit = section.getByRole("link", { name: "Visit GitHub" });
    await expect(visit).toHaveAttribute("href", "https://github.com/ZUH-webdev");
    await expect(visit).toHaveAttribute("target", "_blank");
    test.skip((await section.locator(".gh-act").count()) === 0, "no GitHub data in this environment");
    await section.locator(".gh-scroll").scrollIntoViewIfNeeded();
    const r = await section.evaluate((el) => {
      const box = (n: Element) => n.getBoundingClientRect();
      const bars = [...el.querySelectorAll(".gh-sky i")];
      const cells = [...el.querySelectorAll<HTMLElement>(".gh-grid .gh-c")];
      const totals = [...el.querySelectorAll("tbody tr")].map((t) => Number(t.children[1].textContent));
      const peak = Math.max(...totals);
      const sky = box(el.querySelector(".gh-sky")!).height;
      return {
        bars: bars.length === totals.length,
        heights: bars.every((b, i) => Math.abs(box(b).height - Math.max(3, (totals[i] / peak) * sky)) < 1.5),
        // Every day sits right under its own week's bar.
        aligned: cells.every((c) => Math.abs(box(c).x - box(bars[Number(c.style.gridColumnStart) - 1]).x) < 1),
        square: cells.every((c) => Math.abs(box(c).width - box(c).height) < 0.6 && box(c).width >= 11),
        small: [...el.querySelectorAll("button, a")].filter((b) => box(b).height < 44).length,
        outside: [...el.querySelectorAll(".gh-head > *, .gh-top > *, .gh-pills button, .gh-foot > *, .gh-more > *, .gh-figs > *")].filter((n) => box(n).right > innerWidth || box(n).left < 0 || n.scrollWidth > n.clientWidth + 1).map((n) => n.className || n.textContent),
        total: totals.reduce((a, b) => a + b, 0),
        shown: el.querySelector(".gh-total strong")!.textContent,
      };
    });
    expect(r).toMatchObject({ bars: true, heights: true, aligned: true, square: true, small: 0, outside: [] });
    expect(r.shown).toBe(r.total.toLocaleString("en-US"));
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  });
}

test("github: hover, arrow keys and year buttons all work", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const section = page.locator("#github");
  test.skip((await section.locator(".gh-act").count()) === 0, "no GitHub data in this environment");
  await section.locator(".gh-grid").scrollIntoViewIfNeeded();
  await expect(section.locator(".gh-act")).toHaveClass(/gh-on/);
  await page.waitForTimeout(2600);
  await section.locator(".gh-grid .gh-c").nth(180).hover();
  await expect(section.locator(".gh-tip")).toContainText(/contributions? on /);
  await section.locator(".gh-sky span").nth(20).hover();
  await expect(section.locator(".gh-tip")).toContainText(/ in the week of /);
  await page.mouse.move(2, 2);
  await expect(section.locator(".gh-tip")).toHaveCount(0);
  await section.locator(".gh-scroll").focus();
  await page.keyboard.press("ArrowLeft");
  await expect(section.locator(".gh-tip")).toContainText(/contributions? on /);
  const year = section.locator(".gh-pills button").nth(2);
  const name = (await year.textContent())!;
  await year.click();
  await expect(year).toHaveAttribute("aria-pressed", "true", { timeout: 20_000 });
  await expect(section.locator(".gh-total")).toContainText(`contributions in ${name}`);
});
