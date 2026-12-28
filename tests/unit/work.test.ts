import { existsSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { allCaseStudies } from "@/content/case-studies";
import { projectImages, showcase } from "@/content/work/showcase";

describe("homepage selected work", () => {
  it("shows every case study exactly once, each with its own accent and a valid focal point", () => {
    expect(showcase.map((p) => p.slug).sort()).toEqual(allCaseStudies.map((c) => c.slug).sort());
    expect(new Set(showcase.map((p) => p.accent.toLowerCase())).size).toBe(showcase.length);
    for (const p of showcase) {
      expect(p.accent).toMatch(/^#[0-9a-f]{6}$/i);
      expect(p.focus).toMatch(/^\d{1,3}% \d{1,3}%$/);
      expect(p.tags.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("links every project to an existing case study and labels its ownership", () => {
    for (const p of showcase) {
      expect(p.href).toBe(`/case-studies/${p.slug}`);
      expect(["client", "own", "concept"]).toContain(p.ownership);
      expect(p.category.toLowerCase()).toContain(p.ownership === "concept" ? "concept" : p.ownership === "own" ? "own" : "client");
    }
  });

  it("maps each screenshot to a file in /public with its real dimensions", async () => {
    for (const [slug, image] of Object.entries(projectImages)) {
      expect(image.src).toBe(`/projects/${slug}.webp`);
      expect(existsSync(join(process.cwd(), "public", image.src)), `${image.src} is missing`).toBe(true);
      const metadata = await sharp(join(process.cwd(), "public", image.src)).metadata();
      expect([image.width, image.height]).toEqual([metadata.width, metadata.height]);
      expect(image.width).toBeGreaterThan(image.height);
      expect(image.alt.length).toBeGreaterThan(10);
    }
  });
});
