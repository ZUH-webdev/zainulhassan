import { parse } from "node-html-parser";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Hero from "@/components/Hero";
import { HERO_CHOICES } from "@/lib/hero-offers";
import { SITE, TRUST } from "@/lib/site";

const root = parse(renderToString(createElement(Hero)));

describe("homepage hero", () => {
  it("has one h1 in two lines with the positioning", () => {
    const h1 = root.querySelectorAll("h1");
    expect(h1).toHaveLength(1);
    expect(h1[0].querySelectorAll(".h1-l")).toHaveLength(2);
    expect(h1[0].textContent.replace(/\s+/g, " ").trim()).toBe("From idea to revenue. I engineer the entire product.");
  });

  it("offers the project form first and the free call second", () => {
    const primary = root.querySelector("a.hero-btn-p")!;
    expect(primary.textContent).toContain("Start your project");
    expect(primary.getAttribute("href")).toBe("/contact");
    expect(primary.getAttribute("aria-haspopup")).toBe("dialog");
    const book = root.querySelector("a.hero-btn-s")!;
    expect(book.textContent).toBe(SITE.bookingShortLabel);
    expect(book.getAttribute("href")).toBe(SITE.booking);
    expect(book.getAttribute("rel")).toBe("noopener noreferrer");
  });

  it("asks what the client needs, with every answer a link that works without JS, and no pictures", () => {
    expect(root.querySelectorAll('img, [role="tab"], a[href^="/case-studies"]')).toHaveLength(0);
    const answers = root.querySelectorAll(".hero-ask li a");
    expect(answers.map((a) => a.textContent)).toEqual([...HERO_CHOICES]);
    for (const a of answers) expect(a.getAttribute("href")).toBe("/contact");
    expect(root.querySelectorAll(".ha-f span").map((s) => s.textContent)).toEqual([...TRUST]);
  });
});
