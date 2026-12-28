"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import HireButton from "@/components/hire/HireButton";
import { isUnder, NAV_CHATBOT, NAV_LINKS, NAV_SERVICES } from "@/components/nav/links";
import { useNavTheme } from "@/components/nav/theme";
import { socialLinks } from "@/components/social";
import { external, mailto, SITE } from "@/lib/site";

const FOCUSABLE = 'a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])';
const DESKTOP = "(min-width: 1024px)";

const noopSubscribe = () => () => {};
const useIsClient = () => useSyncExternalStore(noopSubscribe, () => true, () => false);

/**
 * Menu trigger + full-screen overlay for viewports below 1024px. The overlay is portaled to <body>,
 * locks page scroll, makes the page behind it inert, traps focus and closes on Escape, backdrop tap,
 * link selection, route change, or when the viewport grows to desktop size.
 */
export default function MobileNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const theme = useNavTheme();
  const [lastPath, setLastPath] = useState(pathname);
  const isClient = useIsClient();
  const btnRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Close on route change (state adjusted during render, as React recommends).
  if (pathname !== lastPath) {
    setLastPath(pathname);
    if (open) setOpen(false);
  }

  // Scroll lock, inert background, focus in/out.
  useEffect(() => {
    const html = document.documentElement;
    const behind = document.querySelectorAll<HTMLElement>("main, footer");
    if (open) {
      html.style.setProperty("--sbw", `${window.innerWidth - html.clientWidth}px`);
      html.classList.add("menu-open");
      behind.forEach((el) => (el.inert = true));
      panelRef.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus({ preventScroll: true });
    } else {
      const wasOpen = html.classList.contains("menu-open");
      html.classList.remove("menu-open");
      html.style.removeProperty("--sbw");
      behind.forEach((el) => (el.inert = false));
      if (wasOpen && panelRef.current?.contains(document.activeElement)) btnRef.current?.focus({ preventScroll: true });
    }
  }, [open]);

  // Escape, focus trap, and closing when the viewport becomes desktop-sized.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
        btnRef.current?.focus({ preventScroll: true });
        return;
      }
      if (e.key !== "Tab" || !panelRef.current || !btnRef.current) return;
      const nodes = [btnRef.current, ...panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
      const idx = nodes.indexOf(document.activeElement as HTMLElement);
      const next = e.shiftKey ? (idx <= 0 ? nodes.length - 1 : idx - 1) : idx === nodes.length - 1 || idx === -1 ? 0 : idx + 1;
      e.preventDefault();
      nodes[next].focus({ preventScroll: true });
    };
    const mq = window.matchMedia(DESKTOP);
    const onMq = () => mq.matches && setOpen(false);
    document.addEventListener("keydown", onKey);
    mq.addEventListener("change", onMq);
    return () => {
      document.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
    };
  }, [open]);

  const onLink = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    const hash = href.startsWith("/#") ? href.slice(2) : null;
    if (hash && window.location.pathname === "/") {
      // Same-page anchor: close first (releases the scroll lock), then smooth-scroll.
      e.preventDefault();
      setOpen(false);
      const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          document.getElementById(hash)?.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
          history.pushState(null, "", `#${hash}`);
        }),
      );
      return;
    }
    setOpen(false);
  };

  const tab = open ? undefined : -1;

  const panel = (
    <div
      id="mobile-menu"
      ref={panelRef}
      className={`mm${open ? " open" : ""}`}
      data-theme={theme}
      aria-hidden={!open}
      onClick={(e) => e.target === e.currentTarget && setOpen(false)}
    >
      <div className="minner">
        <nav aria-label="Mobile">
          <ol className="mlinks">
            {NAV_LINKS.map((it, i) => {
              const active = isUnder(pathname, it.href);
              return (
                <li key={it.href} style={{ "--i": i } as CSSProperties}>
                  <Link href={it.href} className="mlink" aria-current={pathname === it.href ? "page" : undefined} tabIndex={tab} onClick={(e) => onLink(e, it.href)}>
                    <span className="midx mono" aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="mlabel">{it.label}</span>
                    {active && <span className="mdot" aria-hidden="true"></span>}
                  </Link>
                </li>
              );
            })}
          </ol>
          <div className="mserv" style={{ "--i": NAV_LINKS.length } as CSSProperties}>
            <div className="mserv-h mono">Services</div>
            <ul className="mserv-l">
              {[...NAV_SERVICES, NAV_CHATBOT].map((s) => (
                <li key={s.slug}>
                  <a href={`/services/${s.slug}`} tabIndex={tab} onClick={() => setOpen(false)}>
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>
        <div className="mfoot" style={{ "--i": NAV_LINKS.length + 1 } as CSSProperties}>
          <HireButton
            source="mobile-menu"
            href="/hire"
            returnFocusTo="button.burger"
            className="mcta"
            tabIndex={tab}
            data-track="cta_click"
            data-track-location="mobile-menu"
            onClick={() => setOpen(false)}
          >
            <span>Hire me</span>
            <span className="mcta-ar" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h13M13 6l6 6-6 6" />
              </svg>
            </span>
          </HireButton>
          <div className="mmeta">
            <a href={mailto} className="memail mono" tabIndex={tab} data-track="email_click" data-track-location="mobile-menu">
              {SITE.email}
            </a>
            <div className="msoc">
              {socialLinks.map(({ label, href, aria, external: ext, track, Icon }) => (
                <a key={label} href={href} aria-label={aria} className="msocl" tabIndex={tab} data-track={track} data-track-location="mobile-menu" {...(ext ? external : {})}>
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        className={`burger${open ? " open" : ""}`}
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="burger-t" aria-hidden="true">
          <span>Menu</span>
          <span>Close</span>
        </span>
        <span className="burger-i" aria-hidden="true">
          <i></i>
          <i></i>
        </span>
      </button>
      {isClient && createPortal(panel, document.body)}
    </>
  );
}
