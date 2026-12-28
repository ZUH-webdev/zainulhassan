"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Darkens each review word by word as it scrolls up the screen; a review is fully black once its last line passes
 * 65% of the screen height. Without JS or with reduced motion the text is simply black.
 */
export default function QuoteMotion({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const quotes = [...el.querySelectorAll<HTMLElement>(".tm-q p")].map((p) => ({ p, words: [...p.children] }));
    let raf = 0;
    const paint = () => {
      raf = 0;
      for (const { p, words } of quotes) {
        const r = p.getBoundingClientRect();
        const read = (innerHeight * 0.88 - r.top) / (r.height + innerHeight * 0.23);
        words.forEach((w, i) => w.toggleAttribute("data-read", read >= (i + 1) / words.length));
      }
    };
    const wake = () => {
      if (!calm.matches) raf ||= requestAnimationFrame(paint);
    };
    const mode = () => {
      el.toggleAttribute("data-live", !calm.matches);
      wake();
    };
    mode();
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", wake);
    calm.addEventListener("change", mode);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", wake);
      removeEventListener("resize", wake);
      calm.removeEventListener("change", mode);
    };
  }, []);

  return (
    <div ref={ref} className="tm-quotes">
      {children}
    </div>
  );
}
