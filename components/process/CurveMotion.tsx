"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { curveX } from "./curve";

/**
 * Ties the process line to scrolling: its tip follows a point 62% down the screen, and a step gets data-on once the
 * tip reaches its node (and loses it when scrolling back up). Without JS or with reduced motion, everything is shown.
 */
export default function CurveMotion({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current!;
    const steps = [...el.querySelectorAll<HTMLElement>(".pc-step")];
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let at = -1;

    const frame = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const goal = Math.min(1, Math.max(0, (innerHeight * 0.62 - r.top) / r.height));
      const gap = goal - at;
      at = at < 0 || Math.abs(gap) < 0.0005 ? goal : at + gap * 0.16;
      const y = at * steps.length;
      el.style.setProperty("--p", at.toFixed(4));
      el.style.setProperty("--x", curveX(y).toFixed(4));
      steps.forEach((s, i) => s.toggleAttribute("data-on", y >= i + 0.48));
      if (at !== goal) raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      if (!calm.matches) raf ||= requestAnimationFrame(frame);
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
    <div ref={ref} className="pc-stage">
      {children}
    </div>
  );
}
