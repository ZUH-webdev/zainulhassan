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

/** The services menu, each entry pointing at its service page. Seven, so that "All services" completes the grid. */
export const NAV_SERVICES = [
  { slug: "saas-mvp-development", label: "SaaS MVP development", blurb: "Accounts, billing and a dashboard" },
  { slug: "ai-developer", label: "AI features", blurb: "OpenAI and Claude wired into your product" },
  { slug: "full-stack-developer", label: "Technical co-founder", blurb: "Architecture, roadmap and hands-on building" },
  { slug: "ai-chatbot-development", label: "AI chatbots", blurb: "Answers drawn from your own documents" },
  { slug: "nextjs-developer", label: "Polished front ends", blurb: "Figma to fast, accessible React and Next.js" },
  { slug: "supabase-developer", label: "Security audits", blurb: "Row Level Security and API route reviews" },
  { slug: "payments-integration", label: "Payments and billing", blurb: "Stripe and Paystack subscriptions" },
] as const;

/** True when `path` is `href` or a page beneath it. */
export const isUnder = (path: string, href: string) => path === href || path.startsWith(`${href}/`);
