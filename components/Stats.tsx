"use client";

import { useEffect, useRef } from "react";

const stats = [
  { cls: "c4", label: "years building AI-powered SaaS" },
  { cls: "c10", label: "projects delivered end to end" },
  { cls: "c100", label: "Upwork Job Success Score" },
  { cls: "c3", label: "regions served: Africa, US, MENA" },
];

export default function Stats() {
  const ref = useRef<HTMLDivElement>(null);

  // Without JS, IntersectionObserver or with reduced motion, the counters keep their
  // default behaviour (CSS animation on load, or final values under reduced motion).
  // The classes are toggled on the element directly: nothing else depends on them, so no re-render is needed.
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.classList.add("stats-armed");
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.classList.replace("stats-armed", "stats-in");
        io.disconnect();
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      el.classList.remove("stats-armed", "stats-in");
    };
  }, []);

  return (
    <div ref={ref} className="wrap stats">
      {stats.map((s, i) => {
        const delay = { animationDelay: `${i * 140}ms` };
        return (
          <div key={s.cls} className="stat">
            <div className="draw" style={delay}></div>
            <div className={`disp cnt statn ${s.cls}`} style={delay}></div>
            <div style={{ color: "#9A9DA6", fontSize: 15, marginTop: 10 }}>{s.label}</div>
          </div>
        );
      })}
    </div>
  );
}
