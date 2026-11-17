"use client";

import type { PointerEvent, ReactNode } from "react";

/**
 * Wraps the process steps and feeds the pointer position into the hovered card's
 * spotlight (`.pglow`) as --mx / --my, so the glow and border light follow the cursor.
 */
export default function ProcessSteps({ children }: { children: ReactNode }) {
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const glow = (e.target as HTMLElement).closest(".pstep")?.querySelector<HTMLElement>(".pglow");
    if (!glow) return;
    const r = glow.getBoundingClientRect();
    glow.style.setProperty("--mx", `${e.clientX - r.left}px`);
    glow.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  return (
    <div className="psteps" onPointerMove={onMove}>
      {children}
    </div>
  );
}
