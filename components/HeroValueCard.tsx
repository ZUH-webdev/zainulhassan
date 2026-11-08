"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { BOOKING_LABEL } from "@/components/ContactActions";
import HireButton from "@/components/hire/HireButton";
import { HERO_ROTATE_MS, HERO_SOURCE, HERO_TABS, tabKeyTarget } from "@/lib/hero-offers";
import { SITE, external } from "@/lib/site";
import { track } from "@/lib/track";

/**
 * Hero "What do you want to build?" card: a tablist of buyer goals, each with a decorative
 * mock app window, plain-language outcomes and CTAs that pre-fill the hire form.
 *
 * - All four panels are server-rendered; inactive ones carry `hidden` (globals.css stacks them
 *   in one grid cell with visibility:hidden, so the card is always as tall as its tallest panel: no layout shift).
 * - Auto-advances every HERO_ROTATE_MS until the visitor interacts with the card (then never again),
 *   waits while the browser tab is hidden, and never runs with prefers-reduced-motion.
 * - Notification animations are CSS only and restart whenever a panel is shown.
 */

const Check = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

const Star = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 17l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z" />
  </svg>
);

const Badge = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <path d="M8 12.3l2.7 2.7L16 9.7" />
  </svg>
);

const Build = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
    <path d="M3.5 9h17M8 13.5h5M8 16h3" />
  </svg>
);

const tabId = (id: string) => `hv-tab-${id}`;
const panelId = (id: string) => `hv-panel-${id}`;

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function HeroValueCard() {
  const [active, setActive] = useState(0);
  /** True until the visitor interacts with the card; after that the card never auto-advances again. */
  const [auto, setAuto] = useState(true);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const list = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const stop = () => setAuto(false);

  // Auto-advance. Rescheduled on every tab change. The notification loop starts at first paint,
  // before hydration, so the timer waits for the end of the loop's current cycle rather than a fresh 7s.
  useEffect(() => {
    if (!auto || reducedMotion()) return;
    let t: ReturnType<typeof setTimeout> | undefined;
    const schedule = () => {
      clearTimeout(t);
      if (document.hidden) return;
      const anim = root.current?.querySelector(".hv-panel:not([hidden]) .hv-note")?.getAnimations?.()[0];
      const elapsed = typeof anim?.currentTime === "number" ? anim.currentTime % HERO_ROTATE_MS : 0;
      t = setTimeout(() => {
        if (!reducedMotion()) setActive((i) => (i + 1) % HERO_TABS.length);
      }, HERO_ROTATE_MS - elapsed);
    };
    schedule();
    document.addEventListener("visibilitychange", schedule);
    return () => {
      clearTimeout(t);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [auto, active]);

  // Phones: keep the selected pill visible in the horizontally scrolling row (without scrolling the page).
  useEffect(() => {
    const row = list.current;
    const tab = tabs.current[active];
    if (!row || !tab || row.scrollWidth <= row.clientWidth) return;
    row.scrollTo({
      left: tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2,
      behavior: reducedMotion() ? "auto" : "smooth",
    });
  }, [active]);

  const select = (i: number, focus = false) => {
    stop();
    if (focus) tabs.current[i]?.focus();
    if (i === active) return;
    setActive(i);
    track("hero_tab_select", { tab: HERO_TABS[i].label });
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const next = tabKeyTarget(e.key, i, HERO_TABS.length);
    if (next === null) return;
    e.preventDefault();
    select(next, true);
  };

  return (
    <div
      ref={root}
      className="hv"
      onPointerEnter={stop}
      onPointerDown={stop}
      onFocus={stop}
      onKeyDown={stop}
      data-auto={auto ? "" : undefined}
    >
      <p className="hv-q mono" id="hv-q">
        What do you want to build?
      </p>
      <div ref={list} className="hv-tabs" role="tablist" aria-labelledby="hv-q">
        {HERO_TABS.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={tabId(t.id)}
            className="hv-tab"
            aria-selected={i === active}
            aria-controls={panelId(t.id)}
            tabIndex={i === active ? 0 : -1}
            onClick={() => select(i)}
            onKeyDown={(e) => onKeyDown(e, i)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="hv-panels">
        {HERO_TABS.map((t, i) => (
          <div key={t.id} role="tabpanel" id={panelId(t.id)} aria-labelledby={tabId(t.id)} className="hv-panel" hidden={i !== active}>
            <div className="hv-win" aria-hidden="true">
              <div className="hv-bar">
                <i></i>
                <i></i>
                <i></i>
                <span className="mono">Your product</span>
              </div>
              <ul className="hv-notes">
                {t.notes.map((n) => (
                  <li key={n} className="hv-note">
                    <span className="hv-ni">
                      <Check size={13} />
                    </span>
                    {n}
                  </li>
                ))}
              </ul>
            </div>
            <p className="hv-wcap mono">Example of what your product could do</p>

            <p className="hv-gt mono" id={`hv-gt-${t.id}`}>
              What you get
            </p>
            <ul className="hv-get" aria-labelledby={`hv-gt-${t.id}`}>
              {t.outcomes.map((o) => (
                <li key={o}>
                  <Check />
                  <span>{o}</span>
                </li>
              ))}
            </ul>

            <div className="hv-btns">
              <HireButton
                source={HERO_SOURCE}
                defaultService={t.service}
                heroChoice={t.label}
                className="shine hv-b1"
                onClick={() => track("hero_plan_click", { tab: t.label })}
              >
                Plan my project
              </HireButton>
              <a
                href={SITE.booking}
                {...external}
                className="hv-b2"
                aria-label={BOOKING_LABEL}
                onClick={() => track("hero_book_click", { tab: t.label })}
              >
                {SITE.bookingLabel}
              </a>
            </div>
          </div>
        ))}
      </div>

      <ul className="hv-proof mono">
        <li>
          <Star />
          Top Rated on Upwork
        </li>
        <li>
          <Badge />
          100% Job Success
        </li>
        <li>
          <Link href="/case-studies/leadsmind">
            <Build />
            Built the LeadsMind CRM + LMS platform
          </Link>
        </li>
      </ul>
    </div>
  );
}
