import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { BOOKING_LABEL } from "@/components/ContactActions";
import { privacyFacts } from "@/lib/privacy";
import { graph } from "@/lib/schema";
import { PRIVACY_UPDATED, SITE, WHATSAPP_MESSAGE, whatsappLink } from "@/lib/site";

const ROOT = process.cwd();

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? sources(p) : /\.(tsx?|mts|css)$/.test(f) ? [p] : [];
  });
}

const files = ["app", "components", "lib", "content", "scripts"].flatMap((d) => sources(join(ROOT, d)));
const rel = (p: string) => relative(ROOT, p).split(sep).join("/");
const read = (p: string) => readFileSync(join(ROOT, p), "utf8");

describe("contact constants", () => {
  it("builds the WhatsApp link with the greeting URL-encoded", () => {
    expect(SITE.whatsappUrl).toBe(
      "https://wa.me/923038270383?text=Hi%20Zain%2C%20I%20found%20you%20through%20zainulhassan.site%20and%20I'd%20like%20to%20discuss%20a%20project.",
    );
    const url = new URL(SITE.whatsappUrl);
    expect(url.pathname).toBe(`/${SITE.whatsappNumber}`);
    expect(url.searchParams.get("text")).toBe(WHATSAPP_MESSAGE);
    expect(whatsappLink("1", "a&b=c d")).toBe("https://wa.me/1?text=a%26b%3Dc%20d");
  });

  it("keeps the number in E.164 digits", () => {
    expect(SITE.whatsappNumber).toMatch(/^[1-9]\d{7,14}$/);
    expect(SITE.whatsappDisplay.replace(/\D/g, "")).toBe(SITE.whatsappNumber);
  });

  it("hardcodes the booking URL and the number only in lib/site.ts", () => {
    const needles = [
      SITE.booking,
      "calendar.app.google",
      "wa.me/",
      SITE.whatsappNumber,
      SITE.whatsappDisplay,
      SITE.whatsappNumber.slice(2), // national format without the country code
      "303 8270383",
    ];
    const offenders = files
      .filter((f) => rel(f) !== "lib/site.ts")
      .flatMap((f) => {
        const text = readFileSync(f, "utf8");
        return needles.filter((n) => text.includes(n)).map((n) => `${rel(f)}: ${n}`);
      });
    expect(offenders).toEqual([]);
  });

  it("labels the booking buttons as a free 30-minute call", () => {
    expect(SITE.bookingLabel).toBe("Book a free 30-minute call");
    expect(SITE.bookingShortLabel).toBe("Book a free call");
    expect(BOOKING_LABEL).toBe("Book a free 30-minute call with Zain Ul Hassan, opens Google Calendar");
    // No leftover generic wording in the site's own UI (content/ describes clients' products).
    const stale = files
      .filter((f) => /^(app|components|lib)\//.test(rel(f)))
      .filter((f) => /\bBook a call\b/i.test(readFileSync(f, "utf8")))
      .map(rel);
    expect(stale).toEqual([]);
  });

  it("shows the booking note on /contact and /hire", () => {
    expect(read("app/contact/page.tsx")).toContain("SITE.bookingNote");
    expect(read("components/hire/ContactForm.tsx")).toMatch(/variant === "page" && <p className="ca-note">\{SITE\.bookingNote\}/);
    expect(read("app/hire/page.tsx")).toMatch(/<ContactForm variant="page"[^>]*talkFirst/);
  });

  it("shows the formatted number only on /contact", () => {
    const users = files.filter((f) => readFileSync(f, "utf8").includes("whatsappDisplay")).map(rel);
    expect(users.sort()).toEqual(["app/contact/page.tsx", "lib/site.ts"]);
  });

  it("never puts the number in JSON-LD or the sitemap", () => {
    const ld = JSON.stringify(graph());
    const map = JSON.stringify(sitemap());
    for (const s of [ld, map]) {
      expect(s).not.toContain(SITE.whatsappNumber);
      expect(s).not.toMatch(/telephone/i);
    }
  });
});

describe("privacy policy", () => {
  it("is in the sitemap with its last-updated date", () => {
    const entry = sitemap().find((e) => new URL(e.url).pathname === "/privacy-policy");
    expect(entry?.lastModified).toBe(PRIVACY_UPDATED);
  });

  it("is linked from the footer (Contact column and copyright row) and under each form", () => {
    const footer = read("components/Footer.tsx");
    expect(footer).toContain('{ href: "/privacy-policy", label: "Privacy Policy" }');
    expect(footer).toMatch(/className="ft-copyr">[\s\S]*?href="\/privacy-policy"[\s\S]*?<\/p>/);
    const form = read("components/hire/ContactForm.tsx");
    expect(form).toMatch(/By sending this you agree to the[\s\S]*?href="\/privacy-policy"/);
  });

  it("lists only the providers the deployment uses", () => {
    const names = (env: Record<string, string>) => privacyFacts(env).processors.map((p) => p.name);
    const base = names({});
    expect(base).toEqual(["Vercel", "Resend", "Google", "WhatsApp (Meta)"]);
    expect(privacyFacts({}).analytics).toBeNull();

    // Turnstile needs both keys, exactly like lib/contact-server.ts.
    expect(names({ TURNSTILE_SECRET_KEY: "x" })).not.toContain("Cloudflare");
    expect(names({ TURNSTILE_SECRET_KEY: "x", NEXT_PUBLIC_TURNSTILE_SITE_KEY: "y" })).toContain("Cloudflare");
    expect(names({ SUPABASE_URL: "x", SUPABASE_SERVICE_ROLE_KEY: "y" })).toContain("Supabase");
    expect(names({ UPSTASH_REDIS_REST_URL: "x", UPSTASH_REDIS_REST_TOKEN: "y" })).toContain("Upstash");
    expect(names({ NEXT_PUBLIC_PLAUSIBLE_DOMAIN: "x" })).toContain("Plausible");
    expect(privacyFacts({ NEXT_PUBLIC_GA_ID: "G-1", NEXT_PUBLIC_PLAUSIBLE_DOMAIN: "x" }).analytics).toBe("ga4");
    for (const p of privacyFacts({}).processors) expect(p.policy).toMatch(/^https:\/\//);
  });
});
