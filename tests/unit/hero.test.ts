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

  it("shows shipped products only, each linked to its case study", () => {
    const tabs = root.querySelectorAll('[role="tab"]');
    const panels = root.querySelectorAll('[role="tabpanel"]');
    expect(tabs).toHaveLength(2);
    expect(panels).toHaveLength(2);
    expect(tabs.filter((t) => t.getAttribute("aria-selected") === "true")).toHaveLength(1);
    panels.forEach((p) => {
      expect(p.textContent).not.toMatch(/concept/i);
      expect(p.querySelector("a.hs-link")!.getAttribute("href")).toMatch(/^\/case-studies\/[a-z-]+$/);
    });
  });
});
