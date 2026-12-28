import Image from "next/image";
import type { CSSProperties } from "react";
import { BOOKING_LABEL } from "@/components/ContactActions";
import HeroFx from "@/components/HeroFx";
import HeroStage, { type StageItem } from "@/components/hero/HeroStage";
import HireButton from "@/components/hire/HireButton";
import { ownershipLabel, showcase } from "@/content/work/showcase";
import { PHOTO, SITE, external } from "@/lib/site";
import "./hero/hero.css";

/**
 * Homepage hero, on white. The h1 runs the full width of the page; below it, the offer and the two ways to
 * start (left) sit beside real shipped products and what was engineered in each (HeroStage, right).
 * DOM order = reading order; below 1100px everything stacks.
 *
 * Entrance: the h1 lines only move (no opacity), so the h1 paints on the first frame. Styles: hero/hero.css.
 */

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/** Shipped products only: concept projects stay in the work gallery. Order = running order. */
const STAGE = ["leadsmind", "velocity", "world-teachers-academy", "flutron"];

const items: StageItem[] = STAGE.map((slug) => {
  const p = showcase.find((s) => s.slug === slug)!;
  return {
    slug,
    title: p.title,
    kind: ownershipLabel(p.ownership),
    role: p.role,
    facts: p.facts,
    href: p.href,
    anchor: p.anchor,
    src: p.image.src,
    alt: p.image.alt,
    focus: p.focus,
  };
});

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

          <div className="hero-who hx" style={d(420)}>
            <Image src={PHOTO.src} alt="Zain Ul Hassan" width={128} height={128} sizes="64px" />
            <div>
              <p className="hero-status">
                <span className="live-dot" aria-hidden="true" />
                Open for select projects
              </p>
              <ul className="hero-proof" aria-label="Track record">
                <li>Top Rated on Upwork</li>
                <li>100% Job Success</li>
                <li>4+ years shipping products</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="hero-visual hx" style={d(260)}>
          <HeroStage items={items} />
        </div>
      </div>
    </header>
  );
}
