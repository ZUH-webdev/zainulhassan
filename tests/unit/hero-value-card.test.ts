import { parse } from "node-html-parser";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import HeroValueCard from "@/components/HeroValueCard";
import { inquiryHtml, inquiryText } from "@/lib/contact-email";
import { metaSchema, SERVICES } from "@/lib/contact-schema";
import { HERO_SOURCE, HERO_TABS, tabKeyTarget } from "@/lib/hero-offers";
import { SITE } from "@/lib/site";

const html = renderToString(createElement(HeroValueCard));
const root = parse(html);
const tabs = root.querySelectorAll('[role="tab"]');
const panels = root.querySelectorAll('[role="tabpanel"]');

describe("hero card data", () => {
  it("maps every tab to an existing form service", () => {
    expect(Object.fromEntries(HERO_TABS.map((t) => [t.label, t.service]))).toEqual({
      "Launch a SaaS": "SaaS MVP",
      "Add an AI assistant": "AI features",
      "Automate my sales": "Something else",
      "Get paid online": "Payments and billing",
    });
    for (const t of HERO_TABS) expect(SERVICES).toContain(t.service);
  });

  it("uses a source the API accepts", () => {
    expect(HERO_SOURCE).toMatch(/^[a-z0-9-]{1,40}$/);
  });
});

describe("tab keyboard navigation", () => {
  it("moves with arrows (wrapping) and jumps with Home/End", () => {
    expect(tabKeyTarget("ArrowRight", 0, 4)).toBe(1);
    expect(tabKeyTarget("ArrowRight", 3, 4)).toBe(0);
    expect(tabKeyTarget("ArrowLeft", 0, 4)).toBe(3);
    expect(tabKeyTarget("ArrowLeft", 2, 4)).toBe(1);
    expect(tabKeyTarget("Home", 2, 4)).toBe(0);
    expect(tabKeyTarget("End", 1, 4)).toBe(3);
    expect(tabKeyTarget("Enter", 1, 4)).toBeNull();
    expect(tabKeyTarget("a", 1, 4)).toBeNull();
  });
});

describe("hero card server HTML", () => {
  it("renders a labelled tablist with four tabs, the first selected", () => {
    const list = root.querySelector('[role="tablist"]');
    expect(list?.getAttribute("aria-labelledby")).toBe("hv-q");
    expect(root.getElementById("hv-q")?.text).toBe("What do you want to build?");
    expect(tabs.map((t) => t.text)).toEqual(["Launch a SaaS", "Add an AI assistant", "Automate my sales", "Get paid online"]);
    expect(tabs.map((t) => t.getAttribute("aria-selected"))).toEqual(["true", "false", "false", "false"]);
    expect(tabs.map((t) => t.getAttribute("tabindex"))).toEqual(["0", "-1", "-1", "-1"]);
    for (const t of tabs) expect(t.tagName).toBe("BUTTON");
  });

  it("wires each tab to its panel both ways", () => {
    expect(panels).toHaveLength(4);
    tabs.forEach((t, i) => {
      const panel = root.getElementById(t.getAttribute("aria-controls")!);
      expect(panel).toBe(panels[i]);
      expect(panel?.getAttribute("aria-labelledby")).toBe(t.id);
    });
  });

  it("renders all four panels' text, inactive ones with the hidden attribute", () => {
    expect(panels.map((p) => p.hasAttribute("hidden"))).toEqual([false, true, true, true]);
    HERO_TABS.forEach((t, i) => {
      const text = panels[i].text;
      for (const s of [...t.notes, ...t.outcomes]) expect(text).toContain(s);
      expect(text).toContain("Example of what your product could do");
      expect(text).toContain("What you get");
    });
  });

  it("hides the decorative notifications from assistive tech but keeps the outcomes as a list", () => {
    for (const p of panels) {
      expect(p.querySelector(".hv-win")?.getAttribute("aria-hidden")).toBe("true");
      const items = p.querySelectorAll(".hv-get li");
      expect(items).toHaveLength(3);
      expect(p.querySelector(".hv-get")?.closest("[aria-hidden]")).toBeNull();
    }
  });

  it("links the booking button to SITE.booking in a new tab", () => {
    const links = root.querySelectorAll(".hv-b2");
    expect(links).toHaveLength(4);
    for (const a of links) {
      expect(a.getAttribute("href")).toBe(SITE.booking);
      expect(a.getAttribute("target")).toBe("_blank");
      expect(a.getAttribute("rel")).toBe("noopener noreferrer");
      expect(a.text).toBe(SITE.bookingLabel);
    }
  });

  it("renders Plan my project as a hire link with a no-JS fallback", () => {
    const plans = root.querySelectorAll(".hv-b1");
    expect(plans.map((a) => a.text)).toEqual(Array(4).fill("Plan my project"));
    for (const a of plans) {
      expect(a.getAttribute("href")).toBe("/contact");
      expect(a.getAttribute("aria-haspopup")).toBe("dialog");
    }
  });

  it("shows only the real proof points, linking the LeadsMind case study", () => {
    const proof = root.querySelector(".hv-proof");
    expect(proof?.querySelectorAll("li").map((li) => li.text.trim())).toEqual([
      "Top Rated on Upwork",
      "100% Job Success",
      "Built the LeadsMind CRM + LMS platform",
    ]);
    expect(proof?.querySelector("a")?.getAttribute("href")).toBe("/case-studies/leadsmind");
  });

  it("invents no figures: the only numbers are 100% and the 30-minute call", () => {
    const text = root.text.replace("100% Job Success", "").replaceAll(SITE.bookingLabel, "");
    expect(text).not.toMatch(/\d/);
    expect(text).not.toMatch(/\$/);
  });
});

describe("hero choice on leads", () => {
  const base = { elapsedMs: 5000 };
  const data = {
    name: "Ada",
    email: "ada@example.com",
    service: "Something else",
    message: "We need our sales follow-ups automated.",
    budget: "",
    timeline: "",
    company: "",
  } as const;
  const meta = { source: HERO_SOURCE, page: "/", receivedAt: new Date(0) };

  it("accepts a known tab label and rejects anything else", () => {
    expect(metaSchema.safeParse({ ...base, heroChoice: "Automate my sales" }).success).toBe(true);
    expect(metaSchema.safeParse(base).success).toBe(true);
    expect(metaSchema.safeParse({ ...base, heroChoice: "<script>" }).success).toBe(false);
  });

  it('adds a "Chose in hero" line to the notification email only when present', () => {
    expect(inquiryText(data, { ...meta, heroChoice: "Automate my sales" })).toContain("Chose in hero: Automate my sales");
    expect(inquiryHtml(data, { ...meta, heroChoice: "Automate my sales" })).toContain("Chose in hero");
    expect(inquiryText(data, meta)).not.toContain("Chose in hero");
    expect(inquiryHtml(data, meta)).not.toContain("Chose in hero");
  });
});
