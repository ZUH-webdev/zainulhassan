"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { isUnder, NAV_CHATBOT, NAV_LINKS, NAV_SERVICES } from "./links";

/**
 * Desktop (>=1024px) navigation: five plain text links with one lime line that glides to the hovered
 * item and rests on the current one. On the homepage the current item follows the section in view.
 * Services opens a product menu on hover or keyboard focus (CSS only, so every link is a real <a>).
 */
export default function DesktopLinks() {
  const path = usePathname() ?? "/";
  // Scroll-spy result, tagged with the path it was measured on so a route change never shows a stale section.
  const [spy, setSpy] = useState<{ path: string; id: string | null } | null>(null);
  const section = spy?.path === path ? spy.id : null;
  // Escape hides the services panel until focus or the pointer leaves it.
  const [dismissed, setDismissed] = useState(false);
  const list = useRef<HTMLUListElement>(null);
  const line = useRef<HTMLSpanElement>(null);

  // Homepage scroll-spy: the section with the largest share of the reading band wins.
  useEffect(() => {
    if (path !== "/" || typeof IntersectionObserver === "undefined") return;
    const ratios = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => ratios.set((e.target as HTMLElement).id, e.isIntersecting ? e.intersectionRatio : 0));
        let best: string | null = null;
        ratios.forEach((r, id) => {
          if (r > 0 && (best === null || r > (ratios.get(best) ?? 0))) best = id;
        });
        setSpy({ path, id: best });
      },
      { rootMargin: "-35% 0px -50% 0px", threshold: [0, 0.05, 0.2, 0.5, 1] },
    );
    NAV_LINKS.forEach((l) => {
      const el = l.section && document.getElementById(l.section);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [path]);

  const current = NAV_LINKS.find((l) => (path === "/" ? l.section === section : isUnder(path, l.href)))?.href ?? null;

  // The gliding line: positioned with transform + width so nothing re-lays out.
  useEffect(() => {
    const ul = list.current;
    const el = line.current;
    if (!ul || !el) return;
    let shown = false;
    const place = (target: HTMLElement | null) => {
      if (!target) {
        el.style.opacity = "0";
        shown = false;
        return;
      }
      const label = target.querySelector<HTMLElement>(".nl-label") ?? target;
      const x = target.offsetLeft + label.offsetLeft;
      if (!shown) {
        el.style.transition = "none";
        el.style.width = `${label.offsetWidth}px`;
        el.style.transform = `translateX(${x}px)`;
        void el.offsetWidth;
        el.style.transition = "";
      }
      el.style.width = `${label.offsetWidth}px`;
      el.style.transform = `translateX(${x}px)`;
      el.style.opacity = "1";
      shown = true;
    };
    const rest = () => place(ul.querySelector<HTMLElement>(":scope > li[data-current]"));
    const items = [...ul.querySelectorAll<HTMLElement>(":scope > li")];
    const enter = (e: Event) => place(e.currentTarget as HTMLElement);
    const out = (e: FocusEvent) => {
      if (!ul.contains(e.relatedTarget as Node | null)) rest();
    };
    items.forEach((li) => {
      li.addEventListener("pointerenter", enter);
      li.addEventListener("focusin", enter);
    });
    ul.addEventListener("pointerleave", rest);
    ul.addEventListener("focusout", out);
    const ro = new ResizeObserver(() => {
      shown = false;
      rest();
    });
    ro.observe(ul);
    rest();
    return () => {
      items.forEach((li) => {
        li.removeEventListener("pointerenter", enter);
        li.removeEventListener("focusin", enter);
      });
      ul.removeEventListener("pointerleave", rest);
      ul.removeEventListener("focusout", out);
      ro.disconnect();
    };
  }, [current]);

  return (
    <nav className="navlinks" aria-label="Main">
      <ul ref={list} className="nl">
        <span ref={line} className="nl-line" aria-hidden="true" />
        {NAV_LINKS.map((l) => {
          const isCurrent = current === l.href;
          const link = (
            <Link className="nl-i" href={l.href} aria-current={path === l.href ? "page" : undefined}>
              <span className="nl-label">{l.label}</span>
              {l.href === "/services" && (
                <svg className="nl-chev" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
                  <path d="M2 3.5 5 6.5 8 3.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </Link>
          );
          if (l.href !== "/services") {
            return (
              <li key={l.href} data-current={isCurrent ? "" : undefined}>
                {link}
              </li>
            );
          }
          return (
            <li
              key={l.href}
              className="nl-dd"
              data-current={isCurrent ? "" : undefined}
              data-dismissed={dismissed ? "" : undefined}
              onKeyDown={(e) => {
                if (e.key !== "Escape") return;
                e.currentTarget.querySelector<HTMLElement>(".nl-i")?.focus();
                setDismissed(true);
              }}
              onPointerLeave={() => setDismissed(false)}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) setDismissed(false);
              }}
            >
              {link}
              <div className="nmenu" aria-label="Services">
                <div className="nmenu-grid">
                  {NAV_SERVICES.map((s, i) => (
                    <a key={s.slug} className="nmenu-i" href={`/services/${s.slug}`} style={{ "--i": i } as React.CSSProperties}>
                      <span className="nmenu-n">{String(i + 1).padStart(2, "0")}</span>
                      <span className="nmenu-t">
                        <b>{s.label}</b>
                        <span>{s.blurb}</span>
                      </span>
                    </a>
                  ))}
                </div>
                <div className="nmenu-foot">
                  <a href={`/services/${NAV_CHATBOT.slug}`}>{NAV_CHATBOT.label}</a>
                  <Link href="/services">
                    All services
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </Link>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
