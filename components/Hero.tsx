import Link from "next/link";
import { Fragment, type CSSProperties, type ReactNode } from "react";
import { BOOKING_LABEL } from "@/components/ContactActions";
import HeroFx from "@/components/HeroFx";
import HeroLaunchScene from "@/components/HeroLaunchScene";
import HireButton from "@/components/hire/HireButton";
import { CalendarIcon } from "@/components/icons";
import { SITE, external } from "@/lib/site";

/**
 * Homepage hero: one centered column in two groups, then the launch scene. DOM order = visual order.
 * 1. pitch: badge, h1, sub-heading. 2. action: buttons, booking button. Then the scene cue.
 * Space inside a group is tight, space between groups is generous.
 *
 * Atmosphere (all decorative, aria-hidden, CSS transform/opacity only; globals.css "hero"):
 * - a slow lime aurora and a cursor spotlight behind the text,
 * - a light beam running around the status badge,
 * - two floating "outcome" cards flanking the headline on wide screens (>=1240px), with the scene's copy (no
 *   numbers); they float, ping in turn and drift with the cursor (HeroFx).
 * Entrance: everything in the text block rises in one stagger set by `--d` (all done by 800ms). The h1 words
 * only move (no opacity, no mask), so the whole h1 paints on the first frame and stays the LCP element.
 */

const v = (o: Record<string, string | number>) => o as CSSProperties;
const d = (ms: number) => v({ "--d": `${ms}ms` });


const Arrow = () => (
  <svg className="hero-cta-ar" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h13M13 6l6 6-6 6" />
  </svg>
);

/** h1 words: line 1, then "that" and "earn." on line 2. Delays step 40ms from 40ms. */
const LINE1 = ["I", "build", "AI", "SaaS", "products"];
const word = (i: number) => v({ "--d": `${40 + i * 40}ms` });

/** Floating outcome card (decorative): parallax layer, entrance layer, float layer (`f` = float period, s). */
function Card({ n, depth, f, children }: { n: number; depth: number; f: number; children: ReactNode }) {
  return (
    <div className={`hf-c hf-${n}`} data-depth={depth}>
      <div className="hf-e" style={v({ "--d": `${700 + n * 110}ms` })}>
        <div className="hf-in" style={v({ "--f": `${f}s` })}>
          {children}
        </div>
      </div>
    </div>
  );
}

/** Sign-ups chart line (viewBox 160 x 40). The scanner's keyframes (globals.css hfScan) visit these points. */
const SPARK = "M2 34L22 30L40 32L58 24L78 26L98 16L118 18L138 9L158 4";

export default function Hero() {
  return (
    <header id="top" className="hero">
      <div className="hero-bg" aria-hidden="true">
        <i className="ha ha-1" />
        <i className="ha ha-2" />
        <i className="ha ha-3" />
        <i className="hero-spot" />
      </div>
      <div className="grid"></div>
      <HeroFx />
      <div className="wrap herowrap">
        <div className="herotext">
          <div className="badge-live mono hx" style={d(0)}>
            <i className="badge-beam" aria-hidden="true" />
            <span className="live-dot"></span>
            Open for new projects
          </div>
          <h1 className="h1">
            <span className="h1-l">
              {LINE1.map((w, i) => (
                <Fragment key={w}>
                  {i > 0 && " "}
                  <span className="h1-w" style={word(i)}>
                    {w}
                  </span>
                </Fragment>
              ))}
            </span>{" "}
            <span className="h1-l">
              <span className="h1-w" style={word(5)}>
                that
              </span>{" "}
              <em className="h1-w h1-earn" style={word(6)}>
                earn.
                <svg className="h1-swoosh" viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M4 14C46 6 112 3 196 9" pathLength={1} />
                </svg>
              </em>
            </span>
          </h1>
          <p className="hero-sub hx" style={d(240)}>
            I turn your idea into a working product that takes <strong>payments</strong> and brings in{" "}
            <strong>customers</strong>, from first sketch to launch.
          </p>
          {/* Group 2, the action: buttons right under the promise, the booking button as a quiet third option. */}
          <div className="hero-ctas hx" style={d(300)}>
            {/* .mag wrappers take the magnetic pull (HeroFx) so the buttons keep their own hover transforms */}
            <span className="mag" data-magnetic="">
              <HireButton
                source="hero"
                className="shine hero-cta hero-cta-p"
                href="/contact"
                data-track="cta_click"
                data-track-location="hero"
                style={{ background: "var(--ac)", color: "#0A0B0D" }}
              >
                Start a project
                <Arrow />
              </HireButton>
            </span>
            <span className="mag" data-magnetic="">
              <Link className="ghost-btn hero-cta hero-cta-s" href="/case-studies">
                See selected work
                <Arrow />
              </Link>
            </span>
          </div>
          <a
            className="hero-book hx"
            style={d(360)}
            href={SITE.booking}
            {...external}
            aria-label={BOOKING_LABEL}
            data-track="hero_book_click"
            data-track-location="hero"
          >
            <span className="hero-book-ic">
              <CalendarIcon size={15} />
            </span>
            <span>{SITE.bookingLabel}</span>
            <svg className="hero-book-ar" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h13M13 6l6 6-6 6" />
            </svg>
          </a>
          {/* Smooth scroll comes from html{scroll-behavior:smooth}; reduced motion turns it off (instant jump). */}
          <a className="hero-cue hx mono" style={d(420)} href="#scene">
            See an idea become a product
            <i aria-hidden="true" />
          </a>

          {/* Floating outcome cards (>=1240px), flanking the headline. Same copy as the scene; no numbers. */}
          <div className="hf" aria-hidden="true">
            {/* Sign-ups: a live chart. A scanner rides the line to the newest point, then a new member joins. */}
            <Card n={1} depth={16} f={6.4}>
              <span className="hf-head">
                <span className="hf-t">
                  <b>Sign-ups</b>
                  <span>Your product</span>
                </span>
                <span className="hf-live">
                  <i />
                  Live
                </span>
              </span>
              <span className="hf-plot">
                <svg className="hf-sp" viewBox="0 0 160 40" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="hf-sg" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor="#D4FF3F" stopOpacity=".3" />
                      <stop offset="1" stopColor="#D4FF3F" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path className="hf-grid" d="M0 10H160M0 20H160M0 30H160" />
                  <path className="hf-sp-a" d={`${SPARK}L158 40L2 40Z`} fill="url(#hf-sg)" />
                  <path className="hf-sp-l" d={SPARK} pathLength={1} />
                </svg>
                <span className="hf-scan-x">
                  <i />
                </span>
                <span className="hf-scan">
                  <i />
                </span>
              </span>
              <span className="hf-foot">
                <span className="hf-avs">
                  <i>A</i>
                  <i>M</i>
                  <i>J</i>
                  <i className="hf-av-new">K</i>
                </span>
                <span className="hf-join">just joined</span>
              </span>
            </Card>
            {/* Payment received: a card taps, contactless waves pulse, the check draws and Paid springs in. */}
            <Card n={2} depth={-12} f={7.2}>
              <span className="hf-cc">
                <span className="hf-cc-card">
                  <i className="hf-cc-chip" />
                  <span className="hf-cc-num">•••• ••••</span>
                  <span className="hf-nfc">
                    <i />
                    <i />
                    <i />
                  </span>
                  <i className="hf-cc-shine" />
                </span>
                <span className="hf-ck">
                  <svg viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="9.5" pathLength={1} />
                    <path d="M7.6 12.4l3 3 5.8-6.2" pathLength={1} />
                  </svg>
                </span>
              </span>
              <span className="hf-t">
                <b>Payment received</b>
                <span>Pro plan · Monthly</span>
              </span>
              <span className="hf-tag">Paid</span>
            </Card>
          </div>
        </div>

        <div className="cardwrap" id="scene">
          <HeroLaunchScene />
        </div>
      </div>
    </header>
  );
}
