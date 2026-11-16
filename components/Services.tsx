import Link from "next/link";
import { serviceBySlug, services } from "@/content/services";
import CapabilitiesReveal from "./services/CapabilitiesReveal";
import { Dashboard, AiPipeline, Billing, Security, Frontend, Blueprint, Conversation } from "./services/ServiceVisuals";
import "./services/services.css";

const capabilities = [
  { slug: "ai-developer", title: "AI features that work", category: "Intelligence, integrated", body: "OpenAI and Claude integrations, RAG over your own content with pgvector, content generation and recommendation tools wired into your product.", kind: "ai", Visual: AiPipeline },
  { slug: "payments-integration", title: "Payments and billing", category: "Built for business", body: "Stripe and Paystack subscriptions, webhooks and plan gating, including billing migrations on live products.", kind: "billing", Visual: Billing },
  { slug: "supabase-developer", title: "Security audits", category: "Trust by design", body: "Row Level Security reviews, API route audits and remediation, so your customers' data stays theirs.", kind: "security", Visual: Security },
  { slug: "nextjs-developer", title: "Polished front ends", category: "Every detail, considered", body: "Figma to code with React, Tailwind and shadcn/ui. Fast, accessible and consistent from the landing page to the dashboard.", kind: "frontend", Visual: Frontend },
  { slug: "full-stack-developer", title: "Technical co-founder", category: "A partner in the product", body: "Architecture decisions, roadmap planning and hands-on building for founders who need a senior technical partner. I made the same calls as co-founder of Velocity.", kind: "partner", Visual: Blueprint },
];

export function ServiceArrow() {
  return <svg className="ec-arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14" /></svg>;
}

function Explore({ title }: { title: string }) {
  return <span className="ec-explore"><span>Explore service<span className="sr-only">: {title}</span></span><ServiceArrow /></span>;
}

export default function Services() {
  const chatbot = serviceBySlug("ai-chatbot-development")!;
  return (
    <CapabilitiesReveal>
      <div className="wrap">
        <header className="ec-intro ec-reveal">
          <div><div className="ec-kicker">01 / Capabilities</div><h2 id="capabilities-title">Engineering ideas<br />into <span>products.</span></h2></div>
          <div className="ec-intro-aside"><div className="ec-status"><i /> From architecture to launch</div><p>From the first architecture decision to the final production deployment, I help turn ambitious ideas into scalable digital products.</p></div>
        </header>
        <div className="ec-system-line"><span>One engineering partner. <strong>The complete product.</strong></span><span className="ec-system-index">07 connected capabilities <i /></span></div>
        <Link href="/services/saas-mvp-development" className="ec-feature ec-reveal ec-service" aria-labelledby="ec-saas-title" aria-describedby="ec-saas-body">
          <div className="ec-feature-copy"><div className="ec-meta"><span>01</span> THE FOUNDATION</div><h3 id="ec-saas-title">SaaS MVPs<br />that <em>launch.</em></h3><p id="ec-saas-body">Authentication, multi-tenant architecture, billing and dashboards. A production-ready first version, not a demo.</p><div className="ec-tags"><span>Authentication</span><span>Multi-tenancy</span><span>Billing</span><span>Dashboards</span></div><Explore title="SaaS MVPs that launch" /></div>
          <div className="ec-feature-visual"><div className="ec-visual-caption"><span>PRODUCT WORKSPACE</span><span>ILLUSTRATIVE UI / SAMPLE DATA</span></div><Dashboard /><div className="ec-deploy"><span><i /> All systems connected</span><span>Ready for what&apos;s next <ServiceArrow /></span></div></div>
        </Link>
        <div className="ec-grid">
          {capabilities.map(({ slug, title, category, body, kind, Visual }, index) => (
            <Link key={slug} href={`/services/${slug}`} className={`ec-service ec-card ec-${kind} ec-reveal`} aria-labelledby={`ec-title-${slug}`} aria-describedby={`ec-desc-${slug}`}>
              <div className="ec-meta"><span>{String(index + 2).padStart(2, "0")}</span>{category}</div>
              <div className="ec-illustration" aria-hidden="true"><Visual /></div>
              <div className="ec-card-copy"><h3 id={`ec-title-${slug}`}>{title}</h3><p id={`ec-desc-${slug}`}>{body}</p></div><Explore title={title} />
            </Link>
          ))}
        </div>
        <Link href={`/services/${chatbot.slug}`} className="ec-chat ec-service ec-reveal" aria-labelledby="ec-chat-title" aria-describedby="ec-chat-desc">
          <div className="ec-chat-copy"><div className="ec-meta"><span>07</span> A CONVERSATION WITH YOUR KNOWLEDGE</div><h3 id="ec-chat-title">AI chatbot<br /><em>development.</em></h3><p id="ec-chat-desc">{chatbot.summary}</p><Explore title={chatbot.name} /></div>
          <div className="ec-chat-visual" aria-hidden="true"><Conversation /></div>
        </Link>
        <footer className="ec-outro ec-reveal"><div><h3>Have something ambitious in mind?</h3><p>Let&apos;s turn your next idea into something real.</p></div><Link className="ec-contact" href="/contact">Start a conversation <ServiceArrow /></Link></footer>
        <div className="ec-section-foot"><span>IDEA → SYSTEM → PRODUCT</span><Link href="/services">View all {services.length} services <ServiceArrow /></Link></div>
      </div>
    </CapabilitiesReveal>
  );
}
