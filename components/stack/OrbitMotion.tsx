"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** Holds the orbits (pure CSS animation): opens them on first sight, rests them off screen, and adds a pause button. */
export default function OrbitMotion({ title, children }: { title: ReactNode; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const el = ref.current!;
    let first = true;
    const io = new IntersectionObserver(
      ([e]) => {
        el.toggleAttribute("data-off", !e.isIntersecting);
        if (e.isIntersecting) el.removeAttribute("data-wait");
        else if (first) el.setAttribute("data-wait", "");
        first = false;
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <>
      <div className="wrap sk-head">
        {title}
        <button type="button" className="sk-stop" aria-label={paused ? "Start the orbits" : "Pause the orbits"} onClick={() => setPaused(!paused)}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            {paused ? <path d="M4.5 2.6v10.8a.6.6 0 0 0 .9.5l8.6-5.4a.6.6 0 0 0 0-1L5.4 2.1a.6.6 0 0 0-.9.5z" /> : <path d="M3.5 2h3v12h-3zM9.5 2h3v12h-3z" />}
          </svg>
        </button>
      </div>
      <div className="sk-fit">
        <div ref={ref} className="sk-sys" data-paused={paused ? "" : undefined} aria-hidden="true">
          {children}
        </div>
      </div>
    </>
  );
}
