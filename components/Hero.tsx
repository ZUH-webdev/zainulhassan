import type { CSSProperties } from "react";
import { BOOKING_LABEL } from "@/components/ContactActions";
import HeroFx from "@/components/HeroFx";
import HireButton from "@/components/hire/HireButton";
import { HERO_SOURCE, HERO_TABS } from "@/lib/hero-offers";
import { SITE, TRUST, external } from "@/lib/site";
import "./hero/hero.css";

/**
 * Homepage hero, on white: the h1 across the full width, then the offer and the two ways to start
 * (left) beside a card that asks what they need built; each answer opens the hire form with that choice filled in (right). Below 1100px everything stacks.
 *
 * Entrance: the h1 lines only move (no opacity), so the h1 paints on the first frame. Styles: hero/hero.css.
 */

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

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

          <div className="hero-ask hx" style={d(420)}>
            <p id="hero-ask-title" className="disp ha-t">
              What do you need built?
            </p>
            <ul aria-labelledby="hero-ask-title">
              {HERO_TABS.map((t) => (
                <li key={t.id}>
                  <HireButton
                    source={HERO_SOURCE}
                    defaultService={t.service}
                    heroChoice={t.label}
                    data-track="cta_click"
                    data-track-location={`hero_${t.id}`}
                  >
                    {t.label}
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M5 12h13M13 6l6 6-6 6" />
                    </svg>
                  </HireButton>
                </li>
              ))}
            </ul>
            <p className="ha-f">
              {TRUST.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
