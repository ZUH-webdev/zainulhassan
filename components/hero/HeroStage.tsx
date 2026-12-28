"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { tabKeyTarget } from "@/lib/hero-offers";

export type StageItem = {
  slug: string;
  title: string;
  kind: string;
  role: string;
  facts: string[];
  href: string;
  anchor: string;
  src: string;
  alt: string;
  focus: string;
};

/**
 * Real products, one at a time: tabs, the screenshot, and what was engineered.
 *
 * It plays through the set once. The line under the active tab is the timer: when its CSS animation ends, the
 * next product wipes in. So anything that pauses the animation (hover, focus, hero off-screen, reduced motion;
 * see hero.css) pauses the sequence too. Choosing a tab stops it for good.
 */
export default function HeroStage({ items }: { items: StageItem[] }) {
  const [{ active, prev }, setView] = useState<{ active: number; prev: number | null }>({ active: 0, prev: null });
  const [playing, setPlaying] = useState(true);
  // Only the first screenshot is in the initial HTML; the rest load once the page has settled.
  const [ready, setReady] = useState(false);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 2000);
    return () => clearTimeout(t);
  }, []);

  // Phones: keep the active tab in view by scrolling the tab row only, never the page.
  useEffect(() => {
    const row = list.current;
    const tab = row?.children[active] as HTMLElement | undefined;
    if (row && tab) row.scrollTo({ left: tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2 });
  }, [active]);

  const show = (i: number) => {
    setReady(true);
    setView((v) => (v.active === i ? v : { active: i, prev: v.active }));
  };
  const choose = (i: number) => {
    setPlaying(false);
    show(i);
  };
  const advance = () => {
    if (active === items.length - 1) setPlaying(false);
    show((active + 1) % items.length);
  };
  const onKey = (e: KeyboardEvent) => {
    const next = tabKeyTarget(e.key, active, items.length);
    if (next === null) return;
    e.preventDefault();
    choose(next);
    (list.current?.children[next] as HTMLElement).focus({ preventScroll: true });
  };

  return (
    <div className="hs" data-playing={playing ? "" : undefined}>
      <div ref={list} className="hs-tabs" role="tablist" aria-label="Products I have built" onKeyDown={onKey}>
        {items.map((it, i) => (
          <button
            key={it.slug}
            type="button"
            role="tab"
            id={`hs-t-${it.slug}`}
            className="hs-tab"
            aria-selected={i === active}
            aria-controls={`hs-p-${it.slug}`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => choose(i)}
          >
            {it.title}
            {i === active && <span className="hs-time" onAnimationEnd={advance} />}
          </button>
        ))}
      </div>
      <div className="hs-panels">
        {items.map((it, i) => (
          <div
            key={it.slug}
            role="tabpanel"
            id={`hs-p-${it.slug}`}
            aria-labelledby={`hs-t-${it.slug}`}
            className="hs-panel"
            data-state={i === active ? (prev === null ? "first" : "in") : i === prev ? "out" : "off"}
          >
            <div className="hs-frame">
              {(i === 0 || ready) && (
                <Image
                  src={it.src}
                  alt={it.alt}
                  fill
                  sizes="(min-width: 1200px) 640px, (min-width: 1100px) 56vw, 100vw"
                  style={{ objectFit: "cover", objectPosition: it.focus }}
                  {...(i === 0 ? { preload: true, fetchPriority: "high" as const } : { loading: "eager" as const })}
                />
              )}
            </div>
            <div className="hs-cap">
              <p className="hs-role">
                {it.kind}. {it.role}
              </p>
              <ul className="hs-facts">
                {it.facts.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <Link className="hs-link" href={it.href} aria-label={`Read the ${it.anchor}`} data-track="cta_click" data-track-location="hero-work">
                Read the case study
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
