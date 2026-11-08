import { HERO_TABS } from "@/lib/hero-offers";

/**
 * Modes for the homepage hero scene (components/HeroLaunchScene.tsx).
 * Labels and form services come from the previous hero card's mapping (lib/hero-offers.ts),
 * so leads keep the same `heroChoice` values. Copy is factual: no numbers, prices or names.
 */

type ModeId = (typeof HERO_TABS)[number]["id"];

const COPY: Record<ModeId, { outcome: string; toast: string }> = {
  saas: { outcome: "A real product people can sign up for and pay for.", toast: "New sign-up · Pro plan" },
  ai: { outcome: "Answers customer questions inside your product, any hour.", toast: "Customer question answered" },
  sales: { outcome: "Every lead captured and followed up, automatically.", toast: "New lead captured, follow-up sent" },
  payments: { outcome: "Cards and local payment methods, with subscriptions on autopilot.", toast: "Payment received" },
};

export const HERO_MODES = HERO_TABS.map((t) => ({ id: t.id, label: t.label, service: t.service, ...COPY[t.id] }));

export type HeroMode = (typeof HERO_MODES)[number];

/** `source` sent with leads from the scene (matches metaSchema's /^[a-z0-9-]*$/). */
export const SCENE_SOURCE = "hero-scene";

/** One build sequence; must match the 8s animations in globals.css (.hl-scene, .hl-chip). */
export const SCENE_MS = 8000;

export const BEATS = ["Idea", "Build", "Launch", "Customers"] as const;

/** Beat start times in ms (Idea 0, Build 1.8s, Launch 3.6s, Customers 5.6s). */
export const BEAT_STARTS = [0, 1800, 3600, 5600] as const;

export { tabKeyTarget } from "@/lib/hero-offers";
