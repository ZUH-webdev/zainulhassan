"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useNavTheme } from "./theme";

/**
 * The header element. Sets `data-scrolled` once the page moves past the top so the CSS can move
 * from the spacious resting state to the compact, frosted one. An enhancement only: the
 * server-rendered header is complete without it.
 */
export default function NavShell({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const theme = useNavTheme();

  useEffect(() => {
    const nav = ref.current;
    if (!nav) return;
    let ticking = false;
    const update = () => {
      ticking = false;
      nav.toggleAttribute("data-scrolled", window.scrollY > 24);
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header ref={ref} className="nav" data-theme={theme}>
      {children}
    </header>
  );
}
