"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/*
 * A Saturn-style stage: the screenshot is the planet, a tilted ring passes behind its top
 * edge and in front of its bottom edge, and the project's tech tags orbit on that ring.
 *
 * Geometry lives in one SVG user space (1600 × 1040, the stage's aspect ratio). Moons are
 * positioned in container-query units of the stage width, so the same numbers line up with
 * the SVG at every size. The ring is drawn twice: the back half below the screenshot and the
 * front half above it, so it really appears to wrap around.
 */
const W = 1600;
const H = 1040;
const CX = 800;
const CY = 528;
const RX = 840;
const RY = 215;
const TILT = 8;
/** One revolution, in milliseconds. */
const PERIOD = 36000;

type Props = { id: string; tags: string[]; flip: boolean; numeral: string; children: ReactNode };

function moon(t: number, flip: boolean): CSSProperties {
  const a = ((flip ? TILT : -TILT) * Math.PI) / 180;
  const lx = RX * Math.cos(t);
  const ly = RY * Math.sin(t);
  const x = ((CX + lx * Math.cos(a) - ly * Math.sin(a)) / W) * 100;
  const y = ((CY + lx * Math.sin(a) + ly * Math.cos(a)) / W) * 100;
  // depth: -1 at the far side of the ring, +1 nearest the viewer.
  const depth = Math.sin(t);
  const near = (depth + 1) / 2;
  return {
    transform: `translate(${x.toFixed(3)}cqw, ${y.toFixed(3)}cqw) translate(-50%, -50%) scale(${(0.8 + near * 0.2).toFixed(3)})`,
    opacity: Number((0.4 + near * 0.6).toFixed(3)),
    zIndex: depth > 0 ? 5 : 2,
  };
}

const start = (i: number, n: number) => 0.55 + (i * Math.PI * 2) / n;

function Ring({ id, flip, half }: { id: string; flip: boolean; half: "back" | "front" }) {
  const clip = `${id}-${half}`;
  return (
    <svg className={`sw-ring sw-ring-${half}`} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={clip}>
          {half === "back" ? <rect x={-600} y={-600} width={W + 1200} height={CY + 600} /> : <rect x={-600} y={CY} width={W + 1200} height={H + 600} />}
        </clipPath>
      </defs>
      <g transform={`rotate(${flip ? TILT : -TILT} ${CX} ${CY})`} clipPath={`url(#${clip})`}>
        <ellipse className="sw-ring-band" cx={CX} cy={CY} rx={RX + 34} ry={RY + 14} />
        <ellipse className="sw-ring-outer" cx={CX} cy={CY} rx={RX + 92} ry={RY + 40} vectorEffect="non-scaling-stroke" />
        <ellipse className="sw-ring-main" cx={CX} cy={CY} rx={RX} ry={RY} pathLength={100} vectorEffect="non-scaling-stroke" />
        <ellipse className="sw-ring-inner" cx={CX} cy={CY} rx={RX - 46} ry={RY - 16} vectorEffect="non-scaling-stroke" />
        <ellipse className="sw-comet" cx={CX} cy={CY} rx={RX} ry={RY} pathLength={100} vectorEffect="non-scaling-stroke" />
        <ellipse className="sw-comet sw-comet-2" cx={CX} cy={CY} rx={RX + 92} ry={RY + 40} pathLength={100} vectorEffect="non-scaling-stroke" />
      </g>
    </svg>
  );
}

export default function OrbitStage({ id, tags, flip, numeral, children }: Props) {
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const moons = Array.from(el.querySelectorAll<HTMLElement>(".sw-moon"));
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const fine = matchMedia("(hover: hover) and (pointer: fine)");
    const direction = flip ? -1 : 1;
    let offset = 0;
    let frame = 0;
    let last = 0;
    let visible = false;

    const paint = () => {
      moons.forEach((m, i) => {
        const s = moon(start(i, moons.length) + offset, flip);
        m.style.transform = s.transform as string;
        m.style.opacity = String(s.opacity);
        m.style.zIndex = String(s.zIndex);
      });
    };
    const tick = (now: number) => {
      if (last) offset += (direction * (now - last) * Math.PI * 2) / PERIOD;
      last = now;
      paint();
      frame = requestAnimationFrame(tick);
    };
    const run = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (visible && !motion.matches) frame = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; run(); }, { rootMargin: "120px 0px" });
    observer.observe(el);
    motion.addEventListener("change", run);

    // Pointer parallax: the planet tilts toward the cursor and the rings drift the other way.
    let pending = 0;
    const move = (event: PointerEvent) => {
      if (!fine.matches || motion.matches || event.pointerType !== "mouse") return;
      const box = el.getBoundingClientRect();
      const tx = ((event.clientX - box.left) / box.width) * 2 - 1;
      const ty = ((event.clientY - box.top) / box.height) * 2 - 1;
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(() => {
        el.style.setProperty("--tx", tx.toFixed(3));
        el.style.setProperty("--ty", ty.toFixed(3));
      });
    };
    const leave = () => {
      cancelAnimationFrame(pending);
      el.style.setProperty("--tx", "0");
      el.style.setProperty("--ty", "0");
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);

    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(pending);
      observer.disconnect();
      motion.removeEventListener("change", run);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [flip]);

  return (
    <div ref={stage} className="sw-stage" data-flip={flip || undefined}>
      <span className="sw-numeral" aria-hidden="true">{numeral}</span>
      <span className="sw-glow" aria-hidden="true" />
      <Ring id={id} flip={flip} half="back" />
      {tags.map((tag, i) => (
        <span key={tag} className="sw-moon" style={moon(start(i, tags.length), flip)} aria-hidden="true">
          <i />{tag}
        </span>
      ))}
      {children}
      <Ring id={id} flip={flip} half="front" />
    </div>
  );
}
