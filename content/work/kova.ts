import type { CaseStudy } from "@/content/case-studies";

/** Copy for /case-studies/kova, rendered by app/case-studies/[slug]. */
export const kova: CaseStudy = {
  slug: "kova",
  name: "Kova",
  kicker: "Own product · Multi-tenant CRM SaaS",
  metaTitle: "Kova: Multi-Tenant CRM SaaS Case Study",
  description:
    "How I built Kova, a calm CRM for small teams with quotes, invoices, a client portal and an AI assistant, on Next.js and Supabase.",
  h1: "Kova: The Calm CRM for Small Teams",
  intro:
    "Kova is a multi-tenant CRM SaaS that gives small businesses one place for clients, deals, quotes, invoices, projects and client communication, with a built-in AI assistant called Ivy. I built it as the full stack developer, and it is in public beta at getkova.work.",
  summary: "A calm, multi-tenant CRM for small teams, with quotes, invoices, a client portal and an AI assistant.",
  headlineFact: "Public beta, live at getkova.work",
  stack: [
    "Next.js",
    "React",
    "TypeScript",
    "Tailwind CSS",
    "Supabase (PostgreSQL)",
    "Inngest",
    "OpenAI",
    "Stripe",
    "Resend",
    "Google Maps Platform",
    "Vercel",
  ],
  services: ["saas-mvp-development", "supabase-developer", "ai-developer"],
  link: { label: "Visit getkova.work", href: "https://getkova.work" },
  datePublished: "2026-12-30",
  dateModified: "2026-12-30",
  sections: [
    {
      id: "problem",
      title: "The problem",
      blocks: [
        {
          p: "Small agencies and service businesses usually run on WhatsApp chats, spreadsheets and memory. Leads come in from different places and get lost. Quotes are typed up in Word, invoices are chased by hand, and clients keep asking \"what's the status?\" because they can't see progress themselves.",
        },
        {
          p: "The CRMs built for this problem are made for large sales teams and Western markets. They're expensive, complicated, priced in dollars, and blind to how businesses in markets like Pakistan actually work: Rs amounts, +92 phone numbers, Urdu, and clients who expect quick, personal communication.",
        },
        {
          p: "Kova set out to be the opposite: a calm, focused CRM that a five-person team can set up in an afternoon and use every day.",
        },
      ],
    },
    {
      id: "features",
      title: "Key features",
      blocks: [
        {
          ul: [
            "**Contacts and pipelines.** Every lead and client in one place, with deals moving through custom stages.",
            "**Quotes and invoices.** Branded PDF quotes and invoices, online acceptance, and card payments.",
            "**Client portal.** Each business gets a branded portal where its clients sign in without a password, follow project progress, accept quotes, pay invoices, download files and send messages.",
            "**Shared inbox.** A Gmail-style inbox where the team reads and replies to client emails together, with assignment, notes, and the client's details beside every conversation.",
            "**Smart forms.** Ready-made, branded form templates whose responses flow straight into contacts and deals.",
            "**Lead Finder and territory map.** Search for businesses by category and area on a live map, then save them as leads in one click.",
            "**Projects and tasks.** Milestones, tasks and files for won work, also visible to the client in the portal.",
            "**Ivy, the AI assistant.** Drafts follow-ups, summarises a client's history, and points out overdue invoices and stalled deals.",
            "**Local-first settings.** Currency, phone format, date format, time zone and language are set per workspace, with Pakistan as the default.",
          ],
        },
      ],
    },
    {
      id: "architecture",
      title: "Architecture",
      blocks: [
        { p: "Kova is a single Next.js application deployed on Vercel, backed by Supabase." },
        {
          ul: [
            "**Frontend:** Next.js App Router with React Server Components, TypeScript and Tailwind CSS. Pages render on the server and stream in, so the shell appears immediately.",
            "**Data layer:** Supabase PostgreSQL. Every tenant-owned table carries a `workspace_id`, and Row Level Security policies enforce tenant isolation inside the database itself, not only in application code.",
            "**Auth:** Supabase Auth for team members. The client portal has its own separate, passwordless identity: a 6-digit email code or a magic link, with its own session cookie.",
            "**Background jobs:** Inngest runs reminders, scheduled emails, invoice follow-ups and other work that shouldn't block a request.",
            "**Email:** Resend sends transactional email. Inbound email for the shared inbox reaches Kova through forwarding to a receiving domain, is parsed, matched to a contact and threaded into conversations.",
            "**Payments and billing:** Stripe handles Kova's own subscriptions (Starter free, Growth $10, Scale $30), and Stripe Connect handles payments businesses collect from their clients.",
            "**AI:** OpenAI powers Ivy. Calls are made server-side only, with monthly usage limits per plan.",
            "**Maps:** Google Places and Geocoding power Lead Finder, and a browser key restricted to the site renders the map.",
          ],
        },
        { h3: "How a request flows" },
        {
          ol: [
            "The browser calls the Next.js server, which checks the session and loads the workspace context.",
            "The server queries Supabase with the user's token, so RLS applies.",
            "The response streams back to the browser.",
            "Slow or external work is handed to Inngest.",
          ],
        },
      ],
    },
    {
      id: "decisions",
      title: "Technical decisions",
      blocks: [
        { h3: "Row Level Security over application-only checks" },
        {
          p: "Tenant isolation is the one thing a multi-tenant CRM can't get wrong. Putting it in PostgreSQL policies means a missed check in a route can't leak another business's data. The trade-off is more careful policy design and query tuning.",
        },
        { h3: "Supabase instead of a custom backend" },
        {
          p: "Managed Postgres, auth, storage and RLS in one service let a small team ship real features instead of infrastructure. Plain SQL migrations keep the schema versioned and portable.",
        },
        { h3: "A separate identity for the client portal" },
        {
          p: "Clients are not workspace users. Giving them their own passwordless sign-in and session keeps the two worlds apart: a client can never land in the team's app, and they never have to remember another password.",
        },
        { h3: "Email forwarding for the inbox, not Gmail or Outlook OAuth" },
        {
          p: "Forwarding works with any email provider, needs no sensitive Google or Microsoft API permissions, and ships much faster. OAuth sync can be added later as an upgrade.",
        },
        { h3: "Background jobs with Inngest" },
        {
          p: "Reminders, follow-ups and email sending run as retryable, scheduled functions instead of inside web requests. This keeps pages fast and stops a failure from losing work.",
        },
        { h3: "Locale as a workspace setting, not hard-coded" },
        {
          p: "Pakistan is the default market, but currency, phone format, dates and language are stored per workspace. Phone numbers are stored in international E.164 format and displayed locally, so Kova can expand to other countries without a rewrite.",
        },
        { h3: "Agent-assisted development with strict guardrails" },
        { p: "Much of the build used Claude Code agents under fixed rules:" },
        {
          ul: [
            "They work only on a staging branch.",
            "They make a read-only audit and get approval before changing anything.",
            "They never query the remote database. All SQL is written as migrations and reviewed.",
            "They never expose secrets.",
          ],
        },
        { p: "The result was fast iteration without losing control of the codebase." },
      ],
    },
    {
      id: "challenges",
      title: "Challenges and solutions",
      blocks: [
        { h3: "Keeping tenants fully isolated" },
        {
          p: "Every table, view, storage bucket and background job had to respect workspace boundaries. The solution was RLS on every table, membership checks through a single security-definer helper, and private storage buckets with signed URLs.",
        },
        { h3: "A slow dashboard" },
        {
          p: "Pages felt sluggish even with little data. Profiling showed that the server functions and the database were running in different regions, so every query crossed the world, and that pages made many sequential round trips. To fix it, I:",
        },
        {
          ul: [
            "Moved the server functions into the same region as the database.",
            "Cached the per-request context (user, workspace, plan) so it's fetched once per request.",
            "Ran independent queries in parallel.",
            "Streamed slower sections in behind skeleton placeholders.",
          ],
        },
        { h3: "Building a real inbox" },
        { p: "Email is messy: forwarded headers, HTML from many clients, spoofing and threading. The inbox handles it with a few firm rules:" },
        {
          ul: [
            "Incoming emails are verified.",
            "The HTML is sanitised and shown in a sandboxed frame.",
            "Conversations are threaded by message headers.",
            "An email is only treated as spam when authentication actually fails, never just because the sender is a known contact.",
          ],
        },
        { h3: "A client portal clients actually use" },
        {
          p: "Portals fail when clients have to create accounts. Kova uses passwordless sign-in, plus a one-time personal link inside every invoice and quote email that signs the client in directly.",
        },
        { h3: "Designing for a local market" },
        {
          p: "Western defaults (USD, US phone formats, MM/DD dates) confused users. A workspace-level \"Country & region\" setting now has presets, Rs formatting, +92 phone input stored as E.164, DD/MM/YYYY dates, and right-to-left Urdu support.",
        },
      ],
    },
    {
      id: "roadmap",
      title: "What comes next",
      blocks: [
        {
          ul: [
            "**WhatsApp in the inbox:** WhatsApp Business conversations next to email, plus reminders sent on WhatsApp.",
            "**Local payments:** bank transfer with proof upload, Raast QR, JazzCash and Easypaisa.",
            "**Meetings:** branded booking pages, calendar sync, deposits and automatic reminders, all linked to contacts and deals.",
            "**Recurring invoices** for retainer clients.",
            "**Ivy daily briefing:** a short morning summary of who to follow up with and what's at risk.",
            "**A better mobile experience** for owners who run their business from their phone.",
          ],
        },
      ],
    },
  ],
};
