"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";

export type NavService = { slug: string; name: string; summary: string };

const LINKS = [
  { href: "/case-studies", label: "Case studies" },
  { href: "/blog", label: "Blog" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

const I = ({ children }: { children: ReactNode }) => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);

/** One line icon per service page (decorative). */
const ICONS: Record<string, ReactNode> = {
  "ai-developer": <path d="M12 3.5l1.8 4.2 4.2 1.8-4.2 1.8L12 15.5l-1.8-4.2L6 9.5l4.2-1.8zM18.5 15l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8z" />,
  "ai-chatbot-development": (
    <>
      <path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4 4v-4A2 2 0 0 1 4 14z" />
      <path d="M9 10h.01M12 10h.01M15 10h.01" />
    </>
  ),
  "saas-mvp-development": (
    <>
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <path d="M3 9h18M8 9v11" />
    </>
  ),
  "nextjs-developer": <path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14" />,
  "supabase-developer": (
    <>
      <ellipse cx="12" cy="6" rx="7" ry="2.8" />
      <path d="M5 6v6c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V6M5 12v6c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8v-6" />
    </>
  ),
  "full-stack-developer": <path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5" />,
  "payments-integration": (
    <>
      <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
      <path d="M3 10h18M7 14.5h3" />
    </>
  ),
};

const on = (path: string, href: string) => path === href || path.startsWith(`${href}/`);

/**
 * Desktop (>=1024px) link rail: a glass capsule whose lime-tinted pill glides to the hovered or focused item and
 * rests on the current section. Services opens a mega-menu (CSS :hover / :focus-within, as before).
 * The pill moves with transform; its width follows the item.
 */
export default function NavRail({ services }: { services: NavService[] }) {
  const path = usePathname() ?? "/";
  const rail = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const r = rail.current;
    const p = pill.current;
    if (!r || !p) return;
    const items = [...r.querySelectorAll<HTMLElement>(":scope > .nr-i")];
    let shown = false;

    const place = (el: HTMLElement | null) => {
      if (!el) {
        p.style.opacity = "0";
        shown = false;
        return;
      }
      if (!shown) {
        // appear in place instead of sliding in from wherever it was hidden
        p.style.transition = "none";
        p.style.width = `${el.offsetWidth}px`;
        p.style.transform = `translateX(${el.offsetLeft}px)`;
        void p.offsetWidth;
        p.style.transition = "";
      }
      p.style.width = `${el.offsetWidth}px`;
      p.style.transform = `translateX(${el.offsetLeft}px)`;
      p.style.opacity = "1";
      shown = true;
    };
    const home = () => place(r.querySelector<HTMLElement>(":scope > .nr-i[data-active]"));

    const enter = (e: Event) => place(e.currentTarget as HTMLElement);
    const out = (e: FocusEvent) => {
      if (!r.contains(e.relatedTarget as Node | null)) home();
    };
    for (const el of items) {
      el.addEventListener("pointerenter", enter);
      el.addEventListener("focusin", enter);
    }
    r.addEventListener("pointerleave", home);
    r.addEventListener("focusout", out);
    const ro = new ResizeObserver(() => {
      shown = false;
      home();
    });
    ro.observe(r);
    home();
    return () => {
      for (const el of items) {
        el.removeEventListener("pointerenter", enter);
        el.removeEventListener("focusin", enter);
      }
      r.removeEventListener("pointerleave", home);
      r.removeEventListener("focusout", out);
      ro.disconnect();
    };
  }, [path]);

  return (
    <div className="navlinks">
      <div ref={rail} className="nr">
        <span ref={pill} className="nr-pill" aria-hidden="true" />
        <div className="navdd nr-i" data-active={on(path, "/services") ? "" : undefined}>
          <Link className="lnk" href="/services" aria-current={path === "/services" ? "page" : undefined}>
            Services
            <svg className="navdd-c" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
              <path d="M2 3.5 5 6.5 8 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
          <div className="navdd-menu">
            <div className="ndm-main">
              <div className="ndm-grid">
                {services.map((s, i) => (
                  <a key={s.slug} className="ndm-item" href={`/services/${s.slug}`} style={{ "--i": i } as React.CSSProperties}>
                    <span className="ndm-ic">
                      <I>{ICONS[s.slug] ?? <circle cx="12" cy="12" r="7" />}</I>
                    </span>
                    <span className="ndm-t">
                      <b>{s.name}</b>
                      <span>{s.summary}</span>
                    </span>
                  </a>
                ))}
              </div>
              <Link className="navdd-all" href="/services">
                All services →
              </Link>
            </div>
          </div>
        </div>
        {LINKS.map((l) => (
          <a
            key={l.href}
            className="lnk nr-i"
            href={l.href}
            data-active={on(path, l.href) ? "" : undefined}
            aria-current={path === l.href ? "page" : undefined}
          >
            {l.label}
          </a>
        ))}
      </div>
    </div>
  );
}
