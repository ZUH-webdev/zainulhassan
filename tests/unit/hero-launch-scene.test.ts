import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "node-html-parser";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Hero from "@/components/Hero";
import HeroLaunchScene from "@/components/HeroLaunchScene";
import { SERVICES } from "@/lib/contact-schema";
import { HERO_CHOICES } from "@/lib/hero-offers";
import { BEAT_STARTS, BEATS, HERO_MODES, SCENE_MS, SCENE_SOURCE, tabKeyTarget } from "@/lib/hero-modes";
import { SITE } from "@/lib/site";

const root = parse(renderToString(createElement(HeroLaunchScene)));
const tabs = root.querySelectorAll('[role="tab"]');
const panel = root.querySelector('[role="tabpanel"]');
const hero = parse(renderToString(createElement(Hero)));
const css = readFileSync(join(process.cwd(), "app/globals.css"), "utf8");
const sceneCss = css.slice(css.indexOf("Hero launch scene (components"), css.indexOf("/* end hero launch scene */"));

describe("hero modes", () => {
  it("keeps the previous card's labels and service mapping", () => {
    expect(Object.fromEntries(HERO_MODES.map((m) => [m.label, m.service]))).toEqual({
      "Launch a SaaS": "SaaS MVP",
      "Add an AI assistant": "AI features",
      "Automate my sales": "Something else",
      "Get paid online": "Payments and billing",
    });
    for (const m of HERO_MODES) {
      expect(SERVICES).toContain(m.service);
      expect(HERO_CHOICES).toContain(m.label);
    }
    expect(SCENE_SOURCE).toMatch(/^[a-z0-9-]{1,40}$/);
  });

  it("uses the four beats inside one 8s sequence", () => {
    expect(BEATS).toEqual(["Idea", "Build", "Launch", "Customers"]);
    expect(BEAT_STARTS).toEqual([0, 1800, 3600, 5600]);
    expect(SCENE_MS).toBe(8000);
  });

  it("moves focus with arrows (wrapping) and Home/End", () => {
    expect(tabKeyTarget("ArrowRight", 3, 4)).toBe(0);
    expect(tabKeyTarget("ArrowLeft", 0, 4)).toBe(3);
    expect(tabKeyTarget("Home", 2, 4)).toBe(0);
    expect(tabKeyTarget("End", 0, 4)).toBe(3);
    expect(tabKeyTarget("Tab", 0, 4)).toBeNull();
  });
});

describe("hero scene server HTML", () => {
  it("renders the satellites as a labelled tablist of buttons, first selected", () => {
    expect(root.querySelector('[role="tablist"]')?.getAttribute("aria-label")).toBe("What do you want to build?");
    expect(tabs.map((t) => t.tagName)).toEqual(Array(4).fill("BUTTON"));
    expect(tabs.map((t) => t.text.trim())).toEqual(HERO_MODES.map((m) => m.label));
    expect(tabs.map((t) => t.getAttribute("aria-selected"))).toEqual(["true", "false", "false", "false"]);
    expect(tabs.map((t) => t.getAttribute("tabindex"))).toEqual(["0", "-1", "-1", "-1"]);
    for (const t of tabs) expect(t.getAttribute("aria-controls")).toBe(panel?.id);
  });

  it("makes the center window the tabpanel, labelled by the active tab, with decorative content", () => {
    expect(panel?.getAttribute("aria-labelledby")).toBe(tabs[0].id);
    expect(panel?.getAttribute("aria-describedby")).toBe("hl-out-saas");
    expect(panel?.querySelector(".hl-chrome")?.getAttribute("aria-hidden")).toBe("true");
    expect(root.querySelector(".hl-track")?.getAttribute("aria-hidden")).toBe("true");
  });

  it("renders all four outcomes as real text, only the active one shown", () => {
    const outs = root.querySelectorAll(".hl-out");
    expect(outs.map((o) => o.text)).toEqual([
      "A real product people can sign up for and pay for.",
      "Answers customer questions inside your product, any hour.",
      "Every lead captured and followed up, automatically.",
      "Cards and local payment methods, with subscriptions on autopilot.",
    ]);
    expect(outs.map((o) => o.hasAttribute("data-on"))).toEqual([true, false, false, false]);
    for (const o of outs) expect(o.closest("[aria-hidden]")).toBeNull();
    expect(root.text).toContain("Illustrative preview of what I build");
  });

  it("server-renders the static built state with real interface text (animations start after hydration)", () => {
    expect(root.querySelector(".hls")?.hasAttribute("data-play")).toBe(false);
    expect(panel?.querySelector(".hl-scene")?.hasAttribute("data-run")).toBe(false);
    for (const s of ["Your product", "Overview", "Sign-ups", "Active plans", "Renewals", "Pro plan", "New sign-up · Pro plan"])
      expect(panel?.text).toContain(s);
    expect(root.querySelectorAll(".hl-track li").map((li) => li.querySelector(".hl-lab span")?.text)).toEqual([...BEATS]);
  });

  it("has a single understated CTA that opens the hire modal", () => {
    const start = root.querySelectorAll(".hl-start");
    expect(start).toHaveLength(1);
    expect(start[0].text).toBe("Start with this →");
    expect(start[0].getAttribute("href")).toBe("/contact");
    expect(start[0].getAttribute("aria-haspopup")).toBe("dialog");
    expect(root.querySelectorAll(".hl-b1, .hl-b2, .hl-proof")).toHaveLength(0);
    expect(root.querySelector(`a[href="${SITE.booking}"]`)).toBeNull();
  });

  it("invents no figures, brands or prices", () => {
    expect(root.text).not.toMatch(/\d/);
    expect(root.text).not.toMatch(/[$€£]/);
    expect(root.querySelectorAll("img, video, canvas, picture")).toHaveLength(0);
  });
});

describe("hero text block", () => {
  it("keeps DOM order: badge, h1, sub-heading, meta line, buttons, booking link, proof row, cue, scene", () => {
    const order = [".badge-live", "h1", ".hero-sub", ".hero-meta", ".hero-ctas", ".hero-book", ".hero-proof", ".hero-cue", ".hls"];
    const all = hero.querySelectorAll("*");
    const idx = order.map((sel) => all.indexOf(hero.querySelector(sel)!));
    expect(idx.every((i) => i >= 0), order.filter((_, k) => idx[k] < 0).join(", ")).toBe(true);
    expect([...idx].sort((a, b) => a - b)).toEqual(idx);
  });

  it("renders the h1 as static text in two lines, with earn. highlighted", () => {
    const h1 = hero.querySelectorAll("h1");
    expect(h1).toHaveLength(1);
    expect(h1[0].text.replace(/\s+/g, " ").trim()).toBe("I build AI SaaS products that earn.");
    expect(h1[0].querySelectorAll(".h1-l").map((l) => l.text.trim())).toEqual(["I build AI SaaS products", "that earn."]);
    expect(h1[0].querySelector("em")?.text).toBe("earn.");
  });

  it("joins the support copy into one meta line with a middle dot", () => {
    expect(hero.querySelector(".hero-meta")?.text.trim()).toBe(
      "Senior full stack developer for founders and agencies · Clients across Africa, the US and the Middle East",
    );
    expect(hero.querySelectorAll(".hero-sup")).toHaveLength(0);
    expect(hero.querySelector(".hero-sub")?.querySelectorAll("strong").map((s) => s.text)).toEqual(["payments", "customers"]);
  });

  it("keeps the floating outcome cards decorative, factual and free of figures", () => {
    const hf = hero.querySelector(".hf");
    expect(hf?.getAttribute("aria-hidden")).toBe("true");
    expect(hf?.querySelectorAll("a, button, [tabindex]")).toHaveLength(0);
    expect(hf?.querySelectorAll(".hf-t b").map((b) => b.text)).toEqual(["Sign-ups", "Payment received", "Question answered", "Lead captured"]);
    expect(hf?.text).not.toMatch(/\d|[$€£]/);
  });

  it("has a scene cue that links to the scene", () => {
    const cue = hero.querySelector(".hero-cue");
    expect(cue?.tagName).toBe("A");
    expect(cue?.text.trim()).toBe("See an idea become a product");
    expect(cue?.getAttribute("href")).toBe("#scene");
    expect(hero.querySelector("#scene")?.querySelector(".hls")).toBeTruthy();
  });

  it("keeps one primary CTA and adds a quiet booking link to SITE.booking", () => {
    const book = hero.querySelector(".hero-book");
    expect(book?.getAttribute("href")).toBe(SITE.booking);
    expect(book?.getAttribute("target")).toBe("_blank");
    expect(book?.getAttribute("rel")).toBe("noopener noreferrer");
    expect(book?.text.trim()).toBe(SITE.bookingLabel);
    expect(hero.querySelectorAll(".shine").map((a) => a.text.trim())).toContain("Start a project");
  });

  it("shows the proof line once, with the LeadsMind case study linked", () => {
    const proof = hero.querySelector(".hero-proof");
    expect(proof?.childNodes.filter((n) => n.nodeType === 1).map((n) => n.text.trim())).toEqual([
      "Top Rated on Upwork",
      "100% Job Success",
      "4+ years",
      "Built the LeadsMind CRM + LMS platform",
    ]);
    expect(proof?.querySelector("a")?.getAttribute("href")).toBe("/case-studies/leadsmind");
    expect(hero.querySelectorAll(".hero-proof")).toHaveLength(1);
  });
});

describe("hero scene CSS guardrails", () => {
  it("defines the easing and timing tokens", () => {
    for (const t of ["--ease-out:cubic-bezier(.16,1,.3,1)", "--ease-spring:cubic-bezier(.34,1.56,.64,1)", "--t-180:180ms", "--t-320:320ms", "--t-600:600ms", "--t-900:900ms"])
      expect(css).toContain(t);
  });

  it("keeps every real text size in the scene at 12px or more", () => {
    const px = [...sceneCss.matchAll(/font-size:(\d+(?:\.\d+)?)px/g)].map((m) => Number(m[1]));
    expect(px.length).toBeGreaterThan(0);
    expect(Math.min(...px)).toBeGreaterThanOrEqual(12);
  });

  it("makes the stage unselectable and its decorative layers ignore the pointer", () => {
    expect(sceneCss).toMatch(/\.hl-stage\{[^}]*user-select:none/);
    for (const sel of [".hl-glow{", ".hl-links{", ".hl-chrome{"]) expect(sceneCss.slice(sceneCss.indexOf(sel)).split("}")[0]).toContain("pointer-events:none");
  });

  it("uses periwinkle only inside the mock window", () => {
    const rules = sceneCss.split("}").filter((r) => /8AA4FF|138,164,255/i.test(r));
    for (const r of rules) expect(r).toMatch(/\.hl-(bars|colh|ti|tsp|spa)|stop/);
  });
});
