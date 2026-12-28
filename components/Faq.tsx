import type { Faq as FaqItem } from "@/content/services";
import "./page/faq.css";

/** Questions that open, using native <details>. FAQPage JSON-LD is added in the page @graph. */
export default function Faq({ items, title }: { items: readonly FaqItem[]; title: string }) {
  return (
    <section className="wrap pg-faq" aria-labelledby="faq-title">
      <h2 id="faq-title" className="disp">
        {title}
      </h2>
      <div>
        {items.map((f) => (
          <details key={f.q}>
            <summary>
              <h3>{f.q}</h3>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <path d="M5 12h14" />
                <path d="M12 5v14" />
              </svg>
            </summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
