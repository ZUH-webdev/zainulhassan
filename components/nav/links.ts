/**
 * Navigation content shared by the desktop links and the mobile menu.
 * Destinations are the site's existing routes; `section` is the homepage section
 * that marks the item as current while it is in view.
 */
export type NavLink = { href: string; label: string; section?: string };

export const NAV_LINKS: NavLink[] = [
  { href: "/services", label: "Services", section: "services" },
  { href: "/case-studies", label: "Work", section: "work" },
  { href: "/about", label: "About", section: "about" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact", section: "contact" },
];

/** The services menu: the six core offers, each pointing at its existing service page. */
export const NAV_SERVICES = [
  { slug: "saas-mvp-development", label: "SaaS MVP development", blurb: "Auth, multi-tenancy, billing and dashboards" },
  { slug: "ai-developer", label: "AI integration & development", blurb: "OpenAI, Claude and RAG wired into your product" },
  { slug: "payments-integration", label: "Payments & billing", blurb: "Stripe and Paystack subscriptions and webhooks" },
  { slug: "supabase-developer", label: "Security audits", blurb: "Row Level Security and API route reviews" },
  { slug: "nextjs-developer", label: "Polished frontends", blurb: "Figma to fast, accessible React and Next.js" },
  { slug: "full-stack-developer", label: "Technical co-founder", blurb: "Architecture, roadmap and hands-on building" },
] as const;

/** The seventh service page, kept reachable from the menu footer. */
export const NAV_CHATBOT = { slug: "ai-chatbot-development", label: "AI chatbot development" } as const;

/** True when `path` is `href` or a page beneath it. */
export const isUnder = (path: string, href: string) => path === href || path.startsWith(`${href}/`);
