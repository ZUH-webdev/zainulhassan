"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** The facts are rendered on the server. Motion never gates access to evidence. */
export default function ProofReveal({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = ref.current;
    if (!section || typeof IntersectionObserver === "undefined") return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    if (preference.matches) return;
    const items = Array.from(section.querySelectorAll<HTMLElement>(".pr-reveal"));
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        (entry.target as HTMLElement).dataset.entered = "true";
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.16 });
    items.forEach((item) => observer.observe(item));
    const stop = () => {
      if (!preference.matches) return;
      observer.disconnect();
      items.forEach((item) => delete item.dataset.entered);
    };
    preference.addEventListener("change", stop);
    return () => { observer.disconnect(); preference.removeEventListener("change", stop); };
  }, []);

  return <section ref={ref} id="track-record" className="proof-room" aria-labelledby="track-record-heading">{children}</section>;
}
