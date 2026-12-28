import type { CSSProperties } from "react";
import { BOOKING_LABEL } from "@/components/ContactActions";
import HeroFx from "@/components/HeroFx";
import HireButton from "@/components/hire/HireButton";
import { SITE, external } from "@/lib/site";
import "./hero/hero.css";

/**
 * Homepage hero, on white: the h1 across the full width, then the offer and the two ways to start
 * (left) beside the track record (right). Below 1100px everything stacks.
 *
 * Entrance: the h1 lines only move (no opacity), so the h1 paints on the first frame. Styles: hero/hero.css.
 */

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

const PROOF = ["Top Rated on Upwork", "100% Job Success", "4+ years shipping products"];

export default function Hero() {
  return (
    <header id="top" className="hero">
      <HeroFx />
      <div className="wrap hero-in">
        <h1 className="h1 hero-h1">
          <span className="h1-l h1-a">
            <span className="h1-w" style={d(0)}>
              From idea
            </span>{" "}
            <span className="h1-w" style={d(70)}>
              to revenue.
            </span>
          </span>{" "}
          <span className="h1-l h1-b">
            <span className="h1-w" style={d(140)}>
              I engineer the <strong>entire product.</strong>
            </span>
          </span>
        </h1>

        <div className="hero-copy">
          <div>
            <p className="hero-sub hx" style={d(220)}>
              One senior developer for your whole SaaS: interface, database, payments, AI and launch. You talk to the
              person writing the code, from the first call to the live product.
            </p>

            <div className="hero-ctas hx" style={d(300)}>
              <HireButton
                source="hero"
                className="hero-btn hero-btn-p"
                href="/contact"
                data-track="cta_click"
                data-track-location="hero"
              >
                Start your project
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12h13M13 6l6 6-6 6" />
                </svg>
              </HireButton>
              <a
                className="hero-btn hero-btn-s"
                href={SITE.booking}
                {...external}
                aria-label={BOOKING_LABEL}
                data-track="hero_book_click"
                data-track-location="hero"
              >
                {SITE.bookingShortLabel}
              </a>
            </div>
            <p className="hero-note hx" style={d(340)}>
              The call is 30 minutes, with no cost and no obligation.
            </p>
          </div>

          <ul className="hero-proof hx" aria-label="Track record" style={d(420)}>
            {PROOF.map((p) => (
              <li key={p}>
                <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="12" r="12" fill="currentColor" />
                  <path d="M7.2 12.4l3.2 3.2 6.4-6.8" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {p}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </header>
  );
}
