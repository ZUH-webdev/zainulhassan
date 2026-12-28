import { testimonials, upworkReviews } from "@/content/testimonials";
import { external, SHOW_TESTIMONIALS, SHOW_UPWORK_REVIEWS, SITE } from "@/lib/site";
import QuoteMotion from "./testimonials/QuoteMotion";
import "./testimonials/testimonials.css";

type Quote = { text: string; by: string; project?: { label: string; href: string } };

const quotes: Quote[] = [
  ...(SHOW_TESTIMONIALS ? testimonials.map((t) => ({ text: t.quote, by: `${t.name}, ${t.role}, ${t.company}`, project: t.project })) : []),
  ...(SHOW_UPWORK_REVIEWS ? upworkReviews.map((text) => ({ text, by: "Client review on Upwork" })) : []),
];

/** Every figure here can be checked on the public Upwork profile. */
const FACTS = [
  { value: "Top Rated", label: "on Upwork, earned through contracts with clients in Africa, the US and the MENA region" },
  { value: "100%", label: "Job Success Score, protected by agreeing the scope in writing before I build" },
  { value: "5 stars", label: "from the LeadsMind client, for a contract delivered in milestones with PDF progress reports" },
  { value: "4+ years", label: "building SaaS products with Next.js, Supabase and the OpenAI and Claude APIs" },
];

/** Homepage testimonials: client reviews whose words darken as they are read, then the facts behind them. */
export default function Testimonials() {
  return (
    <section id="testimonials" className="tm" aria-labelledby="testimonials-title">
      <div className="wrap">
        <div className="tm-head">
          <h2 id="testimonials-title" className="disp">
            {quotes.length > 0 ? "What clients say." : "A track record you can check."}
          </h2>
          <a className="tm-link" href={SITE.upwork} {...external} data-track="upwork_click" data-track-location="testimonials">
            See my Upwork profile
            <span className="sr-only"> (opens in a new tab)</span>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M7 17L17 7M8 7h9v9" />
            </svg>
          </a>
        </div>
        {quotes.length > 0 && (
          <QuoteMotion>
            {quotes.map((q) => (
              <figure key={q.text} className="tm-q">
                <blockquote>
                  <p className="disp">
                    {q.text.split(" ").map((w, i) => (
                      <span key={i}>{w} </span>
                    ))}
                  </p>
                </blockquote>
                <figcaption>
                  {q.by}
                  {q.project && (
                    <>
                      {". "}
                      <a href={q.project.href} {...(/^https?:/.test(q.project.href) ? external : {})}>
                        {q.project.label}
                      </a>
                    </>
                  )}
                </figcaption>
              </figure>
            ))}
          </QuoteMotion>
        )}
        <ul className="tm-facts">
          {FACTS.map((f) => (
            <li key={f.value}>
              <strong className="disp">{f.value}</strong> <span>{f.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
