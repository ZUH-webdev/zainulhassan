"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Marks `.sw-reveal` children as entered when they scroll into view, so the CSS can stage
 * their entrance. Server-rendered content stays visible without JavaScript, and with
 * prefers-reduced-motion the observer never runs.
 */
export default function ShowcaseReveal({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const section = ref.current;
    if (!section || typeof IntersectionObserver === "undefined") return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    if (preference.matches) return;
    const items = Array.from(section.querySelectorAll<HTMLElement>(".sw-reveal"));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          (entry.target as HTMLElement).dataset.entered = "true";
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    items.forEach((item) => observer.observe(item));
    const stop = () => {
      if (!preference.matches) return;
      observer.disconnect();
      items.forEach((item) => delete item.dataset.entered);
    };
    preference.addEventListener("change", stop);
    return () => {
      observer.disconnect();
      preference.removeEventListener("change", stop);
    };
  }, []);
  return (
    <section ref={ref} id="work" className="sw" aria-labelledby="work-title">
      {children}
    </section>
  );
}
