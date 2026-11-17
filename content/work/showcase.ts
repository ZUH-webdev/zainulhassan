import { caseStudyBySlug } from "@/content/case-studies";
import { flutron } from "./flutron";
import { leadsmind } from "./leadsmind";
import { pulse } from "./pulse";
import { sentinel } from "./sentinel";

/**
 * Homepage "Selected work" gallery.
 *
 * Every project here already has a case study under /case-studies/<slug>; this file only
 * decides how it is presented on the homepage and which screenshot represents it.
 * Roles and build highlights come from case-study data; gallery summaries are editorial.
 */

/** Who the work was for. Drives the ownership label; the distinction matters for credibility. */
export type Ownership = "client" | "own" | "concept";

export type ProjectImage = {
  /** Path under /public. Change the filename here and nowhere else. */
  src: string;
  width: number;
  height: number;
  alt: string;
};

export type ShowcaseProject = {
  slug: string;
  title: string;
  /** Mono category line, e.g. "CLIENT PROJECT · MULTI-TENANT SAAS PLATFORM". */
  category: string;
  ownership: Ownership;
  role: string;
  description: string;
  tags: string[];
  image: ProjectImage;
  /**
   * Every project shares one composition: the screenshot sits in a uniform 16:10 frame inside
   * its orbit rings. `accent` tints the rings, glow and markers; `focus` is the CSS
   * object-position that keeps the important part of the screenshot inside the frame
   * (the full image is always one click away in the viewer).
   */
  accent: string;
  focus: string;
  /** Case study (always internal, always exists). */
  href: string;
  /** The product's own site, when it is public. */
  live?: { label: string; href: string };
  /** Short facts shown as a mono detail strip; taken from the case-study data. */
  facts: string[];
  /** Accessible name for the case-study link. */
  anchor: string;
};

const labels: Record<Ownership, string> = { client: "Client work", own: "Own product", concept: "Concept project" };
export const ownershipLabel = (o: Ownership) => labels[o];

/**
 * Actual supplied screenshots, with intrinsic dimensions to reserve their layout space.
 */
export const projectImages = {
  leadsmind: { src: "/projects/leadsmind.webp", width: 1672, height: 941, alt: "LeadsMind course platform and CRM dashboard presented on a laptop and tablet" },
  velocity: { src: "/projects/velocity.webp", width: 1448, height: 1086, alt: "Velocity missed-call recovery website and laptop product presentation" },
  sentinel: { src: "/projects/sentinel.webp", width: 1536, height: 1024, alt: "Sentinel security scan report with severity-ranked findings" },
  flutron: { src: "/projects/flutron.webp", width: 1672, height: 941, alt: "Flutron drone light show website homepage" },
  pulse: { src: "/projects/pulse.webp", width: 1536, height: 1024, alt: "Pulse customer feedback widget shown on desktop and mobile storefront interfaces" },
  "world-teachers-academy": {
    src: "/projects/world-teachers-academy.webp",
    width: 1448,
    height: 1086,
    alt: "World Teachers Academy website with the teacher job portal",
  },
} satisfies Record<string, ProjectImage>;

const velocity = caseStudyBySlug("velocity")!;
const wta = caseStudyBySlug("world-teachers-academy")!;

export const showcase: ShowcaseProject[] = [
  {
    slug: leadsmind.slug,
    title: "Leadsmind",
    category: `${leadsmind.badge} · ${leadsmind.type}`.toUpperCase(),
    ownership: "client",
    role: leadsmind.role,
    description:
      "An all-in-one business platform bringing CRM, LMS, marketing automation and AI-powered workflows into one intelligent workspace.",
    tags: ["Next.js", "Supabase", "PostgreSQL", "Paystack", "pgvector"],
    image: projectImages.leadsmind,
    accent: "#9b7bff",
    focus: "88% 50%",
    href: `/case-studies/${leadsmind.slug}`,
    live: leadsmind.officialSite,
    facts: ["Multi-tenant architecture", "LENA AI assistant", "Stripe to Paystack migration"],
    anchor: "LeadsMind CRM and LMS case study",
  },
  {
    slug: velocity.slug,
    title: "Velocity",
    category: "OWN PRODUCT · AI CALL RECOVERY",
    ownership: "own",
    role: "Co-founder · Full-stack engineering",
    description:
      "An AI-powered missed-call recovery and appointment-booking platform designed to help businesses turn missed opportunities into booked appointments.",
    tags: ["Next.js", "Node.js", "Twilio", "Resend"],
    image: projectImages.velocity,
    accent: "#4fe3c1",
    focus: "50% 50%",
    href: `/case-studies/${velocity.slug}`,
    live: { label: new URL(velocity.link!.href).host, href: velocity.link!.href },
    facts: ["Co-founder", "Missed call → AI follow-up → booked", "Live product"],
    anchor: "Velocity case study",
  },
  {
    slug: sentinel.slug,
    title: sentinel.title,
    category: "SECURITY · SAAS CONCEPT",
    ownership: "concept",
    role: sentinel.role,
    description: "A security auditing experience designed to identify exposed data, weak access policies and vulnerable endpoints in Supabase and PostgreSQL applications.",
    tags: ["Next.js", "Supabase", "Edge Functions", "OpenAI"],
    image: projectImages.sentinel,
    accent: "#ff6a2b",
    focus: "50% 0%",
    href: `/case-studies/${sentinel.slug}`,
    facts: sentinel.features.slice(0, 3).map((f) => f.title),
    anchor: "Sentinel case study",
  },
  {
    slug: pulse.slug,
    title: pulse.title,
    category: "AI PRODUCT · SAAS CONCEPT",
    ownership: "concept",
    role: pulse.role,
    description: "An AI-powered feedback intelligence platform that transforms scattered customer feedback into prioritized product decisions.",
    tags: ["Next.js", "Supabase", "pgvector", "OpenAI"],
    image: projectImages.pulse,
    accent: "#f5c451",
    focus: "50% 0%",
    href: `/case-studies/${pulse.slug}`,
    facts: pulse.features.slice(0, 3).map((f) => f.title),
    anchor: "Pulse case study",
  },
  {
    slug: wta.slug,
    title: wta.name,
    category: "CLIENT PROJECT · EDTECH / JOB PORTAL",
    ownership: "client",
    role: "Full-stack development",
    description:
      "A Next.js and Supabase-powered platform connecting teacher certification, recruitment, and job applications through an integrated digital experience.",
    tags: ["Next.js", "Supabase", "Vercel", "Resend"],
    image: projectImages["world-teachers-academy"],
    accent: "#ff3b4e",
    focus: "50% 60%",
    href: `/case-studies/${wta.slug}`,
    facts: ["Nightly job ingestion from Adzuna and Reed", "Lead capture inside the apply flow", "Database-backed blog"],
    anchor: "World Teachers Academy case study",
  },
  {
    slug: flutron.slug,
    title: flutron.client,
    category: "CLIENT PROJECT · INTERNATIONAL WEBSITE",
    ownership: "client",
    role: flutron.role,
    description: "A multilingual booking experience for a drone light show company, transforming a complex, high-ticket service into an accessible customer journey.",
    tags: ["Multilingual", "Booking flow", "Pricing pages"],
    image: projectImages.flutron,
    accent: "#3fb8ff",
    focus: "55% 50%",
    href: `/case-studies/${flutron.slug}`,
    live: { label: new URL(flutron.siteUrl).host, href: flutron.siteUrl },
    facts: flutron.cardBullets,
    anchor: "Flutron case study",
  },
];
