/**
 * Single source of truth for contact details and links.
 * Never hardcode a URL or the email inside a component; import from here.
 */
/**
 * Absolute base URL, resolved at build time (no domain is hardcoded):
 * 1. NEXT_PUBLIC_SITE_URL (set this to your production domain)
 * 2. Vercel's production domain (set automatically on Vercel)
 * 3. http://localhost:3000 for local builds
 */
const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")
).replace(/\/+$/, "");

/** Index only production. Vercel preview/development deployments are noindex. */
export const isIndexable = !process.env.VERCEL_ENV || process.env.VERCEL_ENV === "production";

const WHATSAPP_NUMBER = "923038270383";
export const WHATSAPP_MESSAGE = "Hi Zain, I found you through zainulhassan.site and I'd like to discuss a project.";
export const whatsappLink = (number: string, text: string) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;

export const SITE = {
  name: "Zain Ul Hassan",
  jobTitle: "Senior Full Stack Developer",
  url: siteUrl,
  email: "zainulhassan5857@gmail.com",
  upwork: "https://www.upwork.com/freelancers/~01143c0f702d75da0d",
  github: "https://github.com/ZUH-webdev",
  linkedin: "https://www.linkedin.com/in/zain-ul-hassan-dev/",
  youtube: "", // not provided yet: YouTube links render only when this is set
  mailSubject: "Project inquiry from your portfolio",
  /** Google Calendar appointment booking page. */
  booking: "https://calendar.app.google/yZzZQmwLexuLGgbq5",
  /** Main booking buttons. The intro call is free and lasts 30 minutes. */
  bookingLabel: "Book a free 30-minute call",
  /** Where space is tight: footer, mobile layouts, compact rows. */
  bookingShortLabel: "Book a free call",
  /** One line under the booking button on /contact and /hire. */
  bookingNote: "30 minutes, no cost, no obligation. We'll talk about your project and whether I'm the right fit.",
  /** E.164 digits only (no "+"), as wa.me expects. Never print this outside /contact; never put it in JSON-LD. */
  whatsappNumber: WHATSAPP_NUMBER,
  /** Human-readable number, shown as text on /contact only. */
  whatsappDisplay: "+92 303 8270383",
  /** Click-to-chat link with the greeting prefilled. */
  whatsappUrl: whatsappLink(WHATSAPP_NUMBER, WHATSAPP_MESSAGE),
  location: "Bahawalpur, Pakistan",
} as const;

export const mailto = `mailto:${SITE.email}?subject=${encodeURIComponent(SITE.mailSubject)}`;

/** Spread on every external link: opens in a new tab safely. */
export const external = { target: "_blank", rel: "noopener noreferrer" } as const;

/** Same one-sentence bio everywhere (site, Upwork, LinkedIn, GitHub) for a consistent entity. */
export const BIO =
  "Zain Ul Hassan is a Senior Full Stack Developer building AI-powered SaaS applications with Next.js, Supabase and the OpenAI and Claude APIs, Top Rated on Upwork with a 100% Job Success Score.";

export const TRUST = ["Top Rated on Upwork", "100% Job Success", "4+ years"] as const;

/** Date the site content was last substantively updated (used for sitemap lastModified). */
export const SITE_UPDATED = "2026-10-17";

/** Privacy policy dates (ISO). Bump PRIVACY_UPDATED whenever app/privacy-policy changes. */
export const PRIVACY_EFFECTIVE = "2026-11-05";
export const PRIVACY_UPDATED = "2026-12-28";

/** Profiles for JSON-LD sameAs (YouTube only once it is set). */
export const sameAs: string[] = [SITE.upwork, SITE.github, SITE.linkedin, ...(SITE.youtube ? [SITE.youtube] : [])];

/** Portrait used in the hire modal and as the Person schema image. */
export const PHOTO = { src: "/ZUH.png", width: 1254, height: 1254 } as const;

/** The same portrait with a transparent background, shown in the homepage About section. */
export const HEADSHOT = { src: "/zain-headshot.webp", width: 1055, height: 1156 } as const;

/**
 * Show real client testimonials (content/testimonials.ts) on the homepage and on case studies.
 * Keep false until every entry there is real and published with the client's permission.
 */
export const SHOW_TESTIMONIALS = false;

/**
 * Show the unnamed Upwork reviews (content/testimonials.ts) on the homepage. Local preview only for now: set to true
 * to publish them. Without any reviews the section shows the Upwork track record alone.
 */
export const SHOW_UPWORK_REVIEWS = process.env.NODE_ENV === "development";
