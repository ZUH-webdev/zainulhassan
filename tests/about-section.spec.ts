import { expect, test } from "@playwright/test";
import { PHOTO, SITE } from "../lib/site";

test("About preserves the real portrait, identity and destinations", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/#about");
  const section = page.locator("#about");
  await expect(section.getByRole("heading", { level: 2 })).toHaveText("Behind every product, there's a builder.");
  const portrait = section.getByRole("img", { name: /Zain Ul Hassan/ });
  await expect(portrait).toHaveAttribute("src", new RegExp(encodeURIComponent(PHOTO.src)));
  await portrait.evaluate((img: HTMLImageElement) => img.decode());
  expect(await portrait.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  await expect(section).toContainText("BS in Software Engineering");
  await expect(section).toContainText("Senior Full Stack Developer");
  await expect(section).toContainText("AI SaaS Engineer");
  await expect(section.locator(".abx-progression li")).toHaveCount(3);
  await expect(section.locator(".abx-progression")).toContainText("Rising Talent");
  await expect(section.locator(".abx-progression")).toContainText("Top Rated");
  await expect(section.locator(".abx-progression")).toContainText("100% Job Success");
  const linkedIn = section.getByRole("link", { name: /LinkedIn/ });
  await expect(linkedIn).toHaveAttribute("href", SITE.linkedin);
  await expect(linkedIn).toHaveAttribute("data-track-location", "about");
  await expect(linkedIn).toHaveAttribute("target", "_blank");
  await expect(linkedIn).toHaveAttribute("rel", "noopener noreferrer");
  await expect(section.getByRole("link", { name: /Upwork/ })).toHaveAttribute("href", SITE.upwork);
  await linkedIn.focus();
  await expect(linkedIn).toBeFocused();
  expect(await linkedIn.evaluate(node => getComputedStyle(node).outlineStyle)).toBe("solid");
  await section.getByRole("link", { name: "Velocity", exact: true }).click();
  await expect(page).toHaveURL(/\/case-studies\/velocity$/);
  expect(errors).toEqual([]);
});

for (const width of [320, 390, 600, 768, 820, 1024, 1440]) {
  test(`About reads naturally without overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/#about");
    const section = page.locator("#about");
    const geometry = await section.evaluate(node => {
      const portrait = node.querySelector("figure")!.getBoundingClientRect();
      const identity = node.querySelector(".abx-identity")!.getBoundingClientRect();
      const story = node.querySelector(".abx-story")!.getBoundingClientRect();
      return {
        // The progression's decorative arrows sit in its internal column gaps.
        overflow: [...node.querySelectorAll("h2,h3,p,a,dl,.abx-progression,figure")].some(el => {
          const box = el.getBoundingClientRect();
          return box.left < 0 || box.right > innerWidth + 1 || el.scrollWidth > el.clientWidth + 1;
        }),
        portraitBottom: portrait.bottom, portraitLeft: portrait.left,
        identityTop: identity.top, identityLeft: identity.left, storyTop: story.top,
        linksFit: [...node.querySelectorAll(".abx-link")].every(link => link.getBoundingClientRect().height >= 44),
      };
    });
    expect(geometry.overflow).toBe(false);
    expect(geometry.linksFit).toBe(true);
    expect(geometry.storyTop).toBeGreaterThanOrEqual(geometry.portraitBottom);
    if (width < 768) expect(geometry.identityTop).toBeGreaterThanOrEqual(geometry.portraitBottom);
    else expect(geometry.portraitLeft).toBeGreaterThan(geometry.identityLeft);
    await section.locator("figure").hover();
    expect(await section.locator("img").evaluate(img => getComputedStyle(img).transform)).toBe("none");
    await expect(page.locator(".nav")).toBeAttached();
    await expect(page.locator(".bk-fab")).toBeAttached();
    await expect(page.locator("#track-record")).toBeAttached();
    await expect(page.locator("#latest-articles")).toBeAttached();
  });
}

test("About respects changed motion preferences", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/#about");
  const portrait = page.locator(".abx-portrait");
  await portrait.scrollIntoViewIfNeeded();
  await expect(portrait).toHaveAttribute("data-entered", "true");
  expect(await portrait.locator(".abx-image-frame").evaluate(node => getComputedStyle(node).animationName)).toBe("abx-portrait");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(() => portrait.locator(".abx-image-frame").evaluate(node => getComputedStyle(node).animationName)).toBe("none");
});

test("About remains usable without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/#about");
  await expect(page.locator("#about h2")).toBeVisible();
  await expect(page.locator("#about .abx-progression li")).toHaveCount(3);
  await page.locator('#about a[href="/case-studies/leadsmind"]').click();
  await expect(page).toHaveURL(/\/case-studies\/leadsmind$/);
  await context.close();
});
