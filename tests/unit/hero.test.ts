import { parse } from "node-html-parser";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Hero from "@/components/Hero";
import { SITE } from "@/lib/site";

const root = parse(renderToString(createElement(Hero)));

describe("homepage hero", () => {
  it("has one h1 in two lines with the positioning", () => {
    const h1 = root.querySelectorAll("h1");
    expect(h1).toHaveLength(1);
    expect(h1[0].querySelectorAll(".h1-l")).toHaveLength(2);
    expect(h1[0].textContent.replace(/\s+/g, " ").trim()).toBe("From idea to revenue. I engineer the entire product.");
  });

  it("links the two calls to action and the booking page", () => {
    const primary = root.querySelector("a.hero-btn-p")!;
    expect(primary.textContent).toContain("Let's build something");
    expect(primary.getAttribute("href")).toBe("/contact");
    expect(primary.getAttribute("aria-haspopup")).toBe("dialog");
    const work = root.querySelector("a.hero-btn-s")!;
    expect(work.textContent).toBe("Explore my work");
    expect(work.getAttribute("href")).toBe("/case-studies");
    const book = root.querySelector("a.hero-book")!;
    expect(book.getAttribute("href")).toBe(SITE.booking);
    expect(book.getAttribute("rel")).toBe("noopener noreferrer");
  });

  it("keeps the product console decorative and free of links or figures", () => {
    const hc = root.querySelector(".hc")!;
    expect(hc.getAttribute("aria-hidden")).toBe("true");
    expect(hc.querySelectorAll("a, button")).toHaveLength(0);
    // sample content only: no currency amounts or percentages in the mock UI
    expect(hc.textContent).not.toMatch(/[$€£]\s?\d|\d\s?%/);
  });
});
