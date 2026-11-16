import type { ReactNode } from "react";
import { SITE, external } from "@/lib/site";
import ProofReveal from "./ProofReveal";
import "./track-record.css";

function Arrow() {
  return (
    <svg className="pr-arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M5 19 19 5M5 5h14v14" />
    </svg>
  );
}

function EvidenceLink({ children, label, primary = false }: { children: ReactNode; label: string; primary?: boolean }) {
  return (
    <a
      className={`pr-link${primary ? " pr-link-primary" : ""}`}
      href={SITE.upwork}
      {...external}
      data-track="upwork_click"
      data-track-location="track-record"
      aria-label={`${label} on Upwork (opens in a new tab)`}
    >
      <span>{children}</span><Arrow />
    </a>
  );
}

function ReviewStars() {
  return (
    <div className="pr-stars" aria-hidden="true">
      {Array.from({ length: 5 }, (_, index) => (
        <svg key={index} width="31" height="31" viewBox="0 0 32 32" fill="currentColor">
          <path d="m16 2 4.1 8.8 9.6 1.2-7.1 6.6 1.9 9.5-8.5-4.7-8.5 4.7 1.9-9.5L2.3 12l9.6-1.2Z" />
        </svg>
      ))}
    </div>
  );
}

export default function TrackRecord() {
  return (
    <ProofReveal>
      <div className="wrap">
        <header className="pr-header pr-reveal">
          <div>
            <div className="pr-eyebrow">05 / Track record</div>
            <h2 id="track-record-heading">A track record<br />you can <span>check.</span></h2>
          </div>
          <p className="pr-intro">The work matters.<br /><span>So does how it&apos;s delivered.</span></p>
        </header>

        <div className="pr-composition">
          <article className="pr-recognition pr-reveal" aria-labelledby="pr-rated-heading">
            <div className="pr-contours" aria-hidden="true"><i /><i /><i /></div>
            <div className="pr-recognition-top">
              <span className="pr-upwork">Upwork<span> / </span></span>
              <span className="pr-meta">Freelance track record</span>
            </div>
            <h3 id="pr-rated-heading" className="pr-rated-title">Top<br />Rated<span>.</span><span className="sr-only"> on Upwork</span></h3>
            <div className="pr-recognition-copy">
              <p>I earned Top Rated status on Upwork through freelance contracts with clients in Africa, the US and the MENA region.</p>
              <div className="pr-regions" aria-hidden="true"><span>Africa</span><i /><span>US</span><i /><span>MENA</span></div>
            </div>
            <EvidenceLink primary label="View my profile and reviews">View profile &amp; reviews</EvidenceLink>
          </article>

          <div className="pr-evidence">
            <article className="pr-success pr-reveal" aria-labelledby="pr-success-heading">
              <div className="pr-evidence-top"><span className="pr-meta">Client satisfaction</span><span className="pr-source">Upwork</span></div>
              <h3 id="pr-success-heading">
                <span className="pr-score" aria-hidden="true">
                  <span className="pr-digit"><span>1</span></span><span className="pr-digit"><span>0</span></span><span className="pr-digit"><span>0</span></span><span className="pr-percent">%</span>
                </span>
                <span className="sr-only">100% </span><span className="pr-score-label">Job Success Score</span>
              </h3>
              <p>My Job Success Score on Upwork is 100%. I protect it by agreeing on scope in writing before I build.</p>
              <EvidenceLink label="Check my Job Success Score">Check the score</EvidenceLink>
            </article>

            <article className="pr-review pr-reveal" aria-labelledby="pr-review-heading">
              <div className="pr-review-top"><ReviewStars /><span className="pr-source">LeadsMind</span></div>
              <h3 id="pr-review-heading">5-star client review</h3>
              <p>The LeadsMind contract, delivered in milestones with PDF progress reports, closed with a 5-star review.</p>
              <EvidenceLink label="Read my LeadsMind client review">Read the review</EvidenceLink>
            </article>
          </div>
        </div>

        <article className="pr-experience pr-reveal" aria-labelledby="pr-experience-heading">
          <div className="pr-years" aria-hidden="true">4<span>+</span></div>
          <div className="pr-experience-title">
            <div className="pr-meta">The engineering behind the work</div>
            <h3 id="pr-experience-heading"><span className="sr-only">4+ </span>Years building<br />AI-powered SaaS.</h3>
          </div>
          <div className="pr-experience-detail">
            <p>I have spent more than four years building SaaS products with Next.js, Supabase and the OpenAI and Claude APIs.</p>
            <EvidenceLink label="Explore my freelance experience">Explore my work history</EvidenceLink>
          </div>
          <div className="pr-engineering-line" aria-hidden="true">
            <span>Next.js</span><i /><span>Supabase</span><i /><span>OpenAI</span><i /><span>Claude</span>
          </div>
        </article>
        <div className="pr-footnote"><span className="pr-footnote-mark" aria-hidden="true" />Real contracts. Clear communication. Work you can look into.</div>
      </div>
    </ProofReveal>
  );
}
