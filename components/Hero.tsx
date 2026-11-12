import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { BOOKING_LABEL } from "@/components/ContactActions";
import HeroLaunchScene from "@/components/HeroLaunchScene";
import HireButton from "@/components/hire/HireButton";
import { CalendarIcon } from "@/components/icons";
import { SITE, external } from "@/lib/site";

/**
 * Homepage hero: one centered column. Text block on top (badge, h1, promise, support line, CTAs, booking
 * link, proof row), the launch scene below it. DOM order = visual order.
 * Entrance: `.hx` items rise in a 65ms stagger set by `--s` (globals.css, "hero"); the two h1 lines slide up
 * out of a mask (transform only, no opacity) so the h1 paints early and stays the LCP element.
 */

const s = (i: number) => ({ "--s": i }) as CSSProperties;

const ProofIcon = ({ children }: { children: ReactNode }) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);

export default function Hero() {
  return (
    <header id="top" className="hero">
      <div className="grid"></div>
      <div className="wrap herowrap">
        <div className="herotext">
          <div
            className="badge-live mono hx"
            style={{
              ...s(0),
              display: "inline-flex",
              alignItems: "center",
              gap: 12,
              border: "1px solid #23262D",
              background: "#0E1013",
              borderRadius: 999,
              padding: "8px 18px 8px 14px",
              fontSize: 13,
              color: "#9A9DA6",
            }}
          >
            <span className="live-dot"></span>
            Open for new projects
          </div>
          <h1 className="h1">
            <span className="h1-l" style={s(1)}>
              <span>I build AI SaaS products</span>
            </span>{" "}
            <span className="h1-l" style={s(2)}>
              <span>
                that <em>earn.</em>
              </span>
            </span>
          </h1>
          <p className="hero-sub hx" style={s(3)}>
            I turn your idea into a working product that takes <strong>payments</strong> and brings in{" "}
            <strong>customers</strong>, from first sketch to launch.
          </p>
          <p className="hero-sup hx" style={s(4)}>
            Senior full stack developer for founders and agencies. Clients across Africa, the US and the Middle East.
          </p>
          <div className="hero-ctas hx" style={s(5)}>
            <HireButton
              source="hero"
              className="shine hero-cta"
              href="/contact"
              data-track="cta_click"
              data-track-location="hero"
              style={{ background: "var(--ac)", color: "#0A0B0D", fontWeight: 600 }}
            >
              Start a project
            </HireButton>
            <Link className="ghost-btn hero-cta" href="/case-studies" style={{ border: "1px solid #2E323B", fontWeight: 500 }}>
              See selected work
            </Link>
          </div>
          <a
            className="hero-book hx"
            style={s(6)}
            href={SITE.booking}
            {...external}
            aria-label={BOOKING_LABEL}
            data-track="hero_book_click"
            data-track-location="hero"
          >
            <CalendarIcon size={16} />
            <span>{SITE.bookingLabel}</span>
          </a>
          <div className="hero-proof hx mono" style={s(7)}>
            <span>
              <ProofIcon>
                <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" />
              </ProofIcon>
              Top Rated on Upwork
            </span>
            <span>
              <ProofIcon>
                <circle cx="12" cy="12" r="8.5" />
                <path d="M8.5 12.2l2.4 2.4 4.6-4.8" />
              </ProofIcon>
              100% Job Success
            </span>
            <span>
              <ProofIcon>
                <circle cx="12" cy="12" r="8.5" />
                <path d="M12 7.5V12l3 2" />
              </ProofIcon>
              4+ years
            </span>
            <Link href="/case-studies/leadsmind">
              <ProofIcon>
                <rect x="4" y="4" width="16" height="16" rx="3" />
                <path d="M4 9.5h16M9.5 9.5V20" />
              </ProofIcon>
              Built the LeadsMind CRM + LMS platform
            </Link>
          </div>
        </div>

        <div className="cardwrap">
          <HeroLaunchScene />
        </div>
      </div>
    </header>
  );
}
