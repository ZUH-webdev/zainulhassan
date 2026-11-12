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

const Icon = ({ children, size = 14, sw = 2 }: { children: ReactNode; size?: number; sw?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);

const Arrow = () => (
  <svg className="hero-cta-ar" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h13M13 6l6 6-6 6" />
  </svg>
);

/** h1 words: line 1, then "that" and "earn." on line 2. Delays step 40ms from 40ms. */
const LINE1 = ["I", "build", "AI", "SaaS", "products"];
const word = (i: number) => v({ "--d": `${40 + i * 40}ms` });

/** Floating outcome card (decorative). `p` = when its ping starts in the shared 8s cycle. */
function Card({ n, depth, p, f, children }: { n: number; depth: number; p: number; f: number; children: ReactNode }) {
  return (
    <div className={`hf-c hf-${n}`} data-depth={depth}>
      <div className="hf-e" style={v({ "--d": `${700 + n * 110}ms` })}>
        <div className="hf-in" style={v({ "--p": `${p}s`, "--f": `${f}s` })}>
          {children}
        </div>
      </div>
    </div>
  );
}

const Toast = ({ icon, title, sub, tag }: { icon: ReactNode; title: string; sub: string; tag?: string }) => (
  <>
    <span className="hf-ic">
      <Icon size={15}>{icon}</Icon>
      <i className="hf-ring" />
    </span>
    <span className="hf-t">
      <b>{title}</b>
      <span>{sub}</span>
    </span>
    {tag && <span className="hf-tag">{tag}</span>}
  </>
);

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
            <Card n={1} depth={16} p={0.4} f={6.4}>
              <span className="hf-head">
                <span className="hf-t">
                  <b>Sign-ups</b>
                  <span>Your product</span>
                </span>
                <span className="hf-up">
                  <Icon size={13} sw={2.6}>
                    <path d="M7 17L17 7M9 7h8v8" />
                  </Icon>
                </span>
              </span>
              <svg className="hf-sp" viewBox="0 0 160 40" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="hf-sg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#D4FF3F" stopOpacity=".28" />
                    <stop offset="1" stopColor="#D4FF3F" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path className="hf-sp-a" d="M2 34L22 30L40 32L58 24L78 26L98 16L118 18L138 9L158 4L158 40L2 40Z" fill="url(#hf-sg)" />
                <path className="hf-sp-l" d="M2 34L22 30L40 32L58 24L78 26L98 16L118 18L138 9L158 4" pathLength={1} />
              </svg>
              <i className="hf-dot" />
            </Card>
            <Card n={2} depth={-12} p={4.4} f={7.2}>
              <Toast
                icon={
                  <>
                    <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
                    <path d="M3 10h18M7 14.5h3" />
                  </>
                }
                title="Payment received"
                sub="Pro plan · Monthly"
                tag="Paid"
              />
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
