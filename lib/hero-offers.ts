import type { SERVICES } from "@/lib/contact-schema";

/**
 * Copy and form mapping for the homepage hero's "What do you want to build?" card
 * (components/HeroValueCard.tsx). Plain data so the API schema and tests can share it.
 * Keep the copy factual: no numbers, prices, counts or testimonials here.
 */

export type HeroTab = {
  id: string;
  /** Pill label; also sent with the lead as "Chose in hero". */
  label: string;
  /** Contact form service pre-selected by "Plan my project". */
  service: (typeof SERVICES)[number];
  /** Decorative notifications in the mock app window (aria-hidden). */
  notes: readonly [string, string, string];
  /** "What you get" outcomes (real text for screen readers and crawlers). */
  outcomes: readonly [string, string, string];
};

export const HERO_TABS = [
  {
    id: "saas",
    label: "Launch a SaaS",
    service: "SaaS MVP",
    notes: ["New sign-up · Pro plan", "Subscription renewed", "Customer upgraded"],
    outcomes: [
      "A real product people can sign up for and pay for",
      "Billing and subscriptions built in",
      "Each customer's data kept private and secure",
    ],
  },
  {
    id: "ai",
    label: "Add an AI assistant",
    service: "AI features",
    notes: ["Customer question answered", "Issue diagnosed automatically", "Handed off to your team"],
    outcomes: [
      "Answers customer questions inside your product, any hour",
      "Takes repetitive support work off your team",
      "Passes the tricky ones to a human",
    ],
  },
  {
    id: "sales",
    label: "Automate my sales",
    // The form has no CRM/automation or full stack option; "Chose in hero" carries the detail.
    service: "Something else",
    notes: ["New lead captured", "Follow-up sent on WhatsApp", "Deal moved to Won"],
    outcomes: ["Every lead captured in one place", "Follow-ups that go out without you", "A clear view of your pipeline"],
  },
  {
    id: "payments",
    label: "Get paid online",
    service: "Payments and billing",
    notes: ["Payment received", "Invoice paid", "Subscription started"],
    outcomes: [
      "Accept cards and local payment methods",
      "Subscriptions and invoices handled automatically",
      "Works for customers in Africa, the US and the Middle East",
    ],
  },
] as const satisfies readonly HeroTab[];

export const HERO_CHOICES = HERO_TABS.map((t) => t.label) as [
  (typeof HERO_TABS)[number]["label"],
  ...(typeof HERO_TABS)[number]["label"][],
];

/** `source` sent with leads from the card (matches metaSchema's /^[a-z0-9-]*$/). */
export const HERO_SOURCE = "hero-selector";

/** Auto-advance interval; matches the notification loop in globals.css (.hv-note). */
export const HERO_ROTATE_MS = 7000;

/** Roving focus for the horizontal tablist: arrows wrap, Home/End jump. Null for other keys. */
export function tabKeyTarget(key: string, current: number, count: number): number | null {
  switch (key) {
    case "ArrowRight":
      return (current + 1) % count;
    case "ArrowLeft":
      return (current - 1 + count) % count;
    case "Home":
      return 0;
    case "End":
      return count - 1;
    default:
      return null;
  }
}
