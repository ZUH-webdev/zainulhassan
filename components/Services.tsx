import Link from "next/link";
import HireButton from "@/components/hire/HireButton";
import "./services/services.css";

const items = [
  { slug: "saas-mvp-development", title: "SaaS MVPs that launch", body: "Accounts, team workspaces, billing and a dashboard, live on your own domain and ready for paying customers." },
  { slug: "ai-developer", title: "AI features that work", body: "OpenAI and Claude wired into your product, using your own data and respecting who is allowed to see it." },
  { slug: "payments-integration", title: "Payments and billing", body: "Stripe and Paystack subscriptions, webhooks and plan limits, including moving a live product between providers." },
  { slug: "supabase-developer", title: "Security audits", body: "Database access rules and API routes reviewed line by line, then fixed, so customer data stays private." },
  { slug: "nextjs-developer", title: "Polished front ends", body: "Figma designs turned into fast, accessible React and Next.js, from the landing page to the dashboard." },
  { slug: "full-stack-developer", title: "Technical co-founder", body: "Architecture, roadmap and hands-on building, on the MERN stack or Next.js, for founders without a tech lead." },
  { slug: "ai-chatbot-development", title: "AI chatbots", body: "Answers drawn from your own documents, with the source shown and a clear handover when it doesn't know." },
];

/** Homepage services: seven full-width horizontal cards, each one a link to its service page. */
export default function Services() {
  return (
    <section id="services" className="sv" aria-labelledby="services-title">
      <div className="wrap">
        <header className="sv-head">
          <h2 id="services-title" className="disp">
            Everything your product needs, from one engineer.
          </h2>
          <p>Hire me for one part or for the whole build. Either way, the same person designs it, writes it and ships it.</p>
        </header>
        <ul className="sv-list">
          {items.map((it) => (
            <li key={it.slug}>
              <Link href={`/services/${it.slug}`} className="sv-card" aria-labelledby={`sv-t-${it.slug}`} aria-describedby={`sv-d-${it.slug}`}>
                <h3 id={`sv-t-${it.slug}`} className="disp">
                  {it.title}
                </h3>
                <p id={`sv-d-${it.slug}`}>{it.body}</p>
                <span className="sv-arrow" aria-hidden="true">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h13M13 6l6 6-6 6" />
                  </svg>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <footer className="sv-foot">
          <p>
            <strong>Not sure which one you need?</strong> Tell me about the idea and I&apos;ll help you work it out.
          </p>
          <div className="sv-actions">
            <HireButton source="services" className="sv-btn" href="/contact" data-track="cta_click" data-track-location="services">
              Tell me about it
            </HireButton>
            <Link className="sv-all" href="/services">
              See all services
            </Link>
          </div>
        </footer>
      </div>
    </section>
  );
}
