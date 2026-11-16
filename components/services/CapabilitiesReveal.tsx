"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Server-rendered content stays visible without JavaScript. Motion is an enhancement. */
export default function CapabilitiesReveal({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const section = ref.current;
    if (!section || typeof IntersectionObserver === "undefined") return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    if (preference.matches) return;
    const items = Array.from(section.querySelectorAll<HTMLElement>(".ec-reveal"));
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        (entry.target as HTMLElement).dataset.entered = "true";
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08 });
    items.forEach((item) => observer.observe(item));
    const stop = () => {
      if (!preference.matches) return;
      observer.disconnect();
      items.forEach((item) => delete item.dataset.entered);
    };
    preference.addEventListener("change", stop);
    return () => { observer.disconnect(); preference.removeEventListener("change", stop); };
  }, []);
  return <section ref={ref} id="services" className="ec" aria-labelledby="capabilities-title">{children}</section>;
}
