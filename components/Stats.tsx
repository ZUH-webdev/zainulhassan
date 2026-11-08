"use client";

import { useEffect, useRef, useState } from "react";

const stats = [
  { cls: "c4", label: "years building AI-powered SaaS" },
  { cls: "c10", label: "projects delivered end to end" },
  { cls: "c100", label: "Upwork Job Success Score" },
  { cls: "c3", label: "regions served: Africa, US, MENA" },
];

type Phase = "idle" | "armed" | "in";

export default function Stats() {
  const ref = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>("idle");

  // Without JS, IntersectionObserver or with reduced motion, the counters keep their
  // default behaviour (CSS animation on load, or final values under reduced motion).
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setPhase("armed");
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setPhase("in");
        io.disconnect();
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const cls = phase === "armed" ? " stats-armed" : phase === "in" ? " stats-in" : "";

  return (
    <div ref={ref} className={`wrap stats${cls}`}>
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
