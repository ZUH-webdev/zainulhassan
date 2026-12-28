"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import "./proof/proof.css";

/**
 * Facts only. Years and Job Success are in the hero, so they are not repeated here.
 * The Leadsmind figures come from content/work/leadsmind.ts.
 */
const stats = [
  { n: 10, suffix: "+", label: "projects delivered end to end" },
  { n: 157, label: "API routes audited and secured on Leadsmind" },
  { n: 11, label: "product modules built solo for Leadsmind" },
  { n: 3, label: "regions served: Africa, the US and MENA" },
];

/**
 * Each figure counts up as its rule draws in, once, when the row scrolls into view. Without JS or with reduced
 * motion the final values simply show. Screen readers get the plain number.
 */
export default function Stats() {
  const ref = useRef<HTMLUListElement>(null);

  // Toggled on the element directly: nothing else depends on it, so no re-render is needed.
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.dataset.count = "wait";
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.dataset.count = "run";
        io.disconnect();
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      delete el.dataset.count;
    };
  }, []);

  return (
    <section className="pn" aria-label="Work in numbers">
      <ul ref={ref} className="wrap pn-in">
        {stats.map((s, i) => (
          <li key={s.label} className="pn-i" style={{ "--d": `${i * 120}ms` } as CSSProperties}>
            <span className="disp pn-n">
              <span className="sr-only">{`${s.n}${s.suffix ?? ""}`}</span>
              {/* --n is registered as non-inheriting (globals.css), so it is set right here */}
              <span className="pn-c" style={{ "--n": s.n } as CSSProperties} aria-hidden="true">
                {s.suffix}
              </span>
            </span>
            <span className="pn-l">{s.label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
