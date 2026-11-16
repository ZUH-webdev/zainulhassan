"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Static content and a reserved portrait area work without JavaScript or motion. */
export default function AboutReveal({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const section = ref.current;
    if (!section || typeof IntersectionObserver === "undefined") return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    if (preference.matches) return;
    const items = Array.from(section.querySelectorAll<HTMLElement>(".abx-reveal"));
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        (entry.target as HTMLElement).dataset.entered = "true";
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.12 });
    items.forEach(item => observer.observe(item));
    const stop = () => {
      if (!preference.matches) return;
      observer.disconnect();
      items.forEach(item => delete item.dataset.entered);
    };
    preference.addEventListener("change", stop);
    return () => { observer.disconnect(); preference.removeEventListener("change", stop); };
  }, []);
  return <section id="about" ref={ref} className="about-feature" aria-labelledby="about-heading">{children}</section>;
}
