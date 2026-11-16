import Link from "next/link";
import type { CSSProperties } from "react";
import { BOOKING_LABEL } from "@/components/ContactActions";
import HeroConsole from "@/components/HeroConsole";
import HeroFx from "@/components/HeroFx";
import HireButton from "@/components/hire/HireButton";
import { CalendarIcon } from "@/components/icons";
import { SITE, external } from "@/lib/site";

/**
 * Homepage hero: editorial split. Left, the pitch (status, h1, sub-heading), the action (two buttons and the
 * booking link) and a credibility strip. Right, the product console (HeroConsole). DOM order = reading order;
 * below 1100px the two stack.
 *
 * Atmosphere (aria-hidden, static): a fine architectural grid, one radial light behind the console, and grain.
 * Entrance: the copy rises in one stagger set by `--d` (done by ~900ms). The h1 lines only move (no opacity),
 * so the h1 paints on the first frame and stays the LCP element. Styles: globals.css "hero".
 */

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

const Arrow = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h13M13 6l6 6-6 6" />
  </svg>
);

/** Same facts as TRUST in lib/site.ts, set as value + caption. */
const PROOF = [
  { v: "Top Rated", k: "on Upwork" },
  { v: "100%", k: "Job Success" },
  { v: "4+ years", k: "shipping products" },
];

export default function Hero() {
  return (
    <header id="top" className="hero">
      <div className="hero-atmo" aria-hidden="true">
        <i className="hero-grid" />
        <i className="hero-light" />
        <i className="hero-grain" />
      </div>
      <HeroFx />

      <div className="wrap hero-in">
        <div className="hero-copy">
          <p className="hero-status mono hx" style={d(0)}>
            <span className="live-dot" />
            Open for select projects
          </p>

          <h1 className="h1 hero-h1">
            <span className="h1-l h1-a">
              <span className="h1-w" style={d(60)}>
                From idea
              </span>{" "}
              <span className="h1-w" style={d(120)}>
                to <em>revenue.</em>
              </span>
            </span>{" "}
            <span className="h1-l h1-b">
              <span className="h1-w" style={d(200)}>
                I engineer the <strong>entire product.</strong>
              </span>
            </span>
          </h1>

          <p className="hero-sub hx" style={d(300)}>
            I design, develop and launch AI-powered SaaS products and scalable applications, turning ambitious ideas
            into digital products built for real business growth.
          </p>

          <div className="hero-ctas hx" style={d(380)}>
            {/* .mag wrappers take the magnetic pull (HeroFx) so the buttons keep their own hover transforms */}
            <span className="mag" data-magnetic="">
              <HireButton
                source="hero"
                className="shine hero-btn hero-btn-p"
                href="/contact"
                data-track="cta_click"
                data-track-location="hero"
              >
                Let&apos;s build something
                <span className="hero-btn-ic">
                  <Arrow />
                </span>
              </HireButton>
            </span>
            <span className="mag" data-magnetic="">
              <Link className="hero-btn hero-btn-s" href="/case-studies" data-track="cta_click" data-track-location="hero-work">
                Explore my work
              </Link>
            </span>
          </div>

          <a
            className="hero-book hx"
            style={d(440)}
            href={SITE.booking}
            {...external}
            aria-label={BOOKING_LABEL}
            data-track="hero_book_click"
            data-track-location="hero"
          >
            <CalendarIcon size={15} />
            <span>Or {SITE.bookingLabel.charAt(0).toLowerCase() + SITE.bookingLabel.slice(1)}</span>
            <Arrow />
          </a>

          <ul className="hero-proof hx" style={d(520)} aria-label="Track record">
            {PROOF.map((p) => (
              <li key={p.v}>
                <b>{p.v}</b>
                <span>{p.k}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="hero-visual">
          <HeroConsole />
        </div>
      </div>
    </header>
  );
}
