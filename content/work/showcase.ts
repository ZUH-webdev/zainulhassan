import { caseStudyBySlug } from "@/content/case-studies";
import { kova } from "./kova";
import { leadsmind } from "./leadsmind";
import { mylivetools } from "./mylivetools";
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
   * `accent` identifies the project; `focus` is the CSS object-position used where the screenshot is cropped
   * (the slider on phones). From 768px up the slider shows every screenshot uncropped.
   */
  accent: string;
  focus: string;
  /** Case study (always internal, always exists). */
  href: string;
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
  kova: { src: "/projects/kova.webp", width: 1600, height: 1213, alt: "Kova CRM dashboard with open pipeline, monthly revenue, outstanding invoices and suggestions from the Ivy assistant" },
  leadsmind: { src: "/projects/leadsmind.webp", width: 1672, height: 941, alt: "LeadsMind course platform and CRM dashboard presented on a laptop and tablet" },
  mylivetools: { src: "/projects/mylivetools.webp", width: 2880, height: 2160, alt: "MyLiveTools homepage with tool search, the headline Any small task. Done live. and cards for popular tools" },
  velocity: { src: "/projects/velocity.webp", width: 1918, height: 1023, alt: "Velocity homepage with the headline Every missed call costs you. and a live feed following a dropped call to a booked appointment" },
  sentinel: { src: "/projects/sentinel.webp", width: 1536, height: 1024, alt: "Sentinel security scan report with severity-ranked findings" },
  pulse: { src: "/projects/pulse.webp", width: 1536, height: 1024, alt: "Pulse customer feedback widget shown on desktop and mobile storefront interfaces" },
} satisfies Record<string, ProjectImage>;

/** Screenshots for case studies that stay online but are left out of every listing. */
export const unlistedImages = {
  flutron: { src: "/projects/flutron.webp", width: 1672, height: 941, alt: "Flutron drone light show artwork: an eagle drawn in lights above a city skyline at night" },
  "world-teachers-academy": {
    src: "/projects/world-teachers-academy.webp",
    width: 1448,
    height: 1086,
    alt: "World Teachers Academy website and job portal shown on laptops and a phone",
  },
} satisfies Record<string, ProjectImage>;

const velocity = caseStudyBySlug("velocity")!;

export const showcase: ShowcaseProject[] = [
  {
    slug: kova.slug,
    title: kova.name,
    category: "OWN PRODUCT · MULTI-TENANT CRM SAAS",
    ownership: "own",
    role: "Full-stack developer",
    description:
      "The calm CRM for small teams: clients, deals, quotes, invoices, projects and client communication in one place, with a built-in AI assistant.",
    tags: ["Next.js", "Supabase", "Inngest", "OpenAI", "Stripe"],
    image: projectImages.kova,
    accent: "#16a34a",
    focus: "50% 0%",
    href: `/case-studies/${kova.slug}`,
    facts: ["Public beta", "Passwordless client portal", "Ivy AI assistant"],
    anchor: "Kova CRM case study",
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
    slug: leadsmind.slug,
    title: "LeadsMind",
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
    facts: ["Multi-tenant architecture", "LENA AI assistant", "Stripe to Paystack migration"],
    anchor: "LeadsMind CRM and LMS case study",
  },
  {
    slug: mylivetools.slug,
    title: mylivetools.name,
    category: "OWN PRODUCT · BROWSER-BASED TOOLS",
    ownership: "own",
    role: "Product, design, development and content (solo)",
    description:
      "Every small task, done live: 80 free online tools that run in the browser, including a full PDF editor, with no sign-up.",
    tags: ["Next.js", "TypeScript", "Tailwind CSS", "pdf.js", "pdf-lib"],
    image: projectImages.mylivetools,
    accent: "#c6f432",
    focus: "50% 0%",
    href: `/case-studies/${mylivetools.slug}`,
    facts: ["80 tools in 8 categories", "Browser-based PDF editor", "76 tools run fully locally"],
    anchor: "MyLiveTools case study",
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
    focus: "0% 50%",
    href: `/case-studies/${velocity.slug}`,
    facts: ["Co-founder", "Missed call → AI follow-up → booked", "Live product"],
    anchor: "Velocity case study",
  },
];

/** The project after this one, in the order above. Case studies outside the list lead back to its start. */
export const nextProject = (slug: string) => showcase[(showcase.findIndex((p) => p.slug === slug) + 1) % showcase.length];
