"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import ProjectSlide, { type Slide } from "./ProjectSlide";

const REST = 3200; // how long a project stays before the next one slides in
const GLIDE = 1100;

const Arrow = ({ back = false }: { back?: boolean }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={back ? { transform: "scaleX(-1)" } : undefined}>
    <path d="M5 12h13M13 6l6 6-6 6" />
  </svg>
);

type Api = { go: (dir: 1 | -1) => void };

/**
 * Project slider: moves right to left by itself and never runs out, because a second copy of the slides follows the
 * first and the scroll position steps back by one set, unseen, once the copy is reached.
 *
 * Underneath it is a native scroller with scroll snapping, so swiping, trackpads, keyboard focus and no-JS visits
 * work as usual. It waits while the mouse moves over a project, while focused, dragged, off screen or paused, and does not move by itself with
 * reduced motion. `children` is the heading shown beside the controls.
 */
export default function ProjectCarousel({ slides, children }: { slides: Slide[]; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const api = useRef<Api | null>(null);
  const paused = useRef(false);
  const [stopped, setStopped] = useState(false);
  const [looping, setLooping] = useState(false);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const el = track.current!;
    const box = root.current!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const count = slides.length;
    let raf = 0;
    let quiet = 0;
    let waited = 0;
    let visible = false;
    let holdUntil = 0;
    let from: { x: number; left: number } | null = null;
    let moved = false;

    const kids = () => [...el.children] as HTMLElement[];
    const pad = () => parseFloat(getComputedStyle(el).paddingLeft);
    /** Scroll position that lines each slide up with the page's left margin. */
    const stops = () => {
      const p = pad();
      return kids().map((k) => k.offsetLeft - p);
    };
    /** Width of one full set, or 0 before the copy is in place. */
    const lap = () => (kids().length > count ? kids()[count].offsetLeft - kids()[0].offsetLeft : 0);
    const wrap = () => {
      const w = lap();
      if (w && el.scrollLeft >= w - 1) el.scrollLeft -= w;
    };
    const mark = () => {
      const all = stops();
      let near = 0;
      all.forEach((x, i) => {
        if (Math.abs(x - el.scrollLeft) < Math.abs(all[near] - el.scrollLeft)) near = i;
      });
      setCurrent(near % count);
    };
    const halt = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const glide = (to: number) => {
      halt();
      waited = 0;
      const start = el.scrollLeft;
      const finish = () => {
        raf = 0;
        el.scrollLeft = to;
        wrap();
        delete el.dataset.free;
        mark();
      };
      el.dataset.free = "";
      if (calm.matches) return finish();
      let t0 = 0;
      const step = (now: number) => {
        t0 ||= now;
        const t = Math.min(1, (now - t0) / GLIDE);
        const e = t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2;
        el.scrollLeft = start + (to - start) * e;
        if (t < 1) raf = requestAnimationFrame(step);
        else finish();
      };
      raf = requestAnimationFrame(step);
    };
    const go = (dir: 1 | -1) => {
      if (raf) return;
      if (dir > 0) {
        wrap();
        const to = stops().find((x) => x > el.scrollLeft + 8);
        if (to !== undefined) glide(to);
      } else {
        el.dataset.free = "";
        if (el.scrollLeft < 8) el.scrollLeft += lap();
        const to = stops().findLast((x) => x < el.scrollLeft - 8);
        glide(to ?? 0);
      }
    };
    api.current = { go };

    const TICK = 200;
    const timer = window.setInterval(() => {
      const busy = raf || from || paused.current || calm.matches || !visible || document.hidden || Date.now() < holdUntil || !lap();
      if (busy || box.querySelector(":focus-visible")) {
        waited = 0;
        return;
      }
      waited += TICK;
      if (waited >= REST) go(1);
    }, TICK);

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0.35 });
    io.observe(el);

    // Native scrolling (swipe, trackpad, focus): once it goes quiet, loop back and update the marker.
    const scrolled = () => {
      clearTimeout(quiet);
      quiet = window.setTimeout(() => {
        if (raf || from) return;
        wrap();
        mark();
      }, 160);
    };
    const hold = () => {
      halt();
      delete el.dataset.free;
      holdUntil = Date.now() + 5000;
    };

    // Mouse drag. Touch and pen already scroll natively.
    const down = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      halt();
      from = { x: e.clientX, left: el.scrollLeft };
      moved = false;
    };
    // Someone aiming at a project gets time to click it; a resting mouse does not stop the slider.
    const aim = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && (e.movementX || e.movementY)) holdUntil = Math.max(holdUntil, Date.now() + 1500);
    };
    const move = (e: PointerEvent) => {
      if (!from) return;
      const dx = e.clientX - from.x;
      if (!moved && Math.abs(dx) < 6) return;
      moved = true;
      el.dataset.free = "";
      el.dataset.drag = "";
      if (from.left - dx < 0) from.left += lap();
      el.scrollLeft = from.left - dx;
    };
    const up = (e: PointerEvent) => {
      if (!from) return;
      const dx = e.clientX - from.x;
      const origin = from.left;
      from = null;
      delete el.dataset.drag;
      const all = stops();
      // A deliberate pull settles on the next slide that way; otherwise on the nearest one.
      const ahead = !moved ? undefined : dx < -60 ? all.find((x) => x > origin + 8 && x >= el.scrollLeft - 200) : dx > 60 ? all.findLast((x) => x < origin - 8 && x <= el.scrollLeft + 200) : undefined;
      const near = all.reduce((a, b) => (Math.abs(b - el.scrollLeft) < Math.abs(a - el.scrollLeft) ? b : a));
      const to = ahead ?? near;
      if (Math.abs(to - el.scrollLeft) > 1) glide(to);
      else delete el.dataset.free;
    };
    // A drag must not open the project under the pointer.
    const click = (e: MouseEvent) => {
      if (!moved) return;
      e.preventDefault();
      e.stopPropagation();
      moved = false;
    };
    const noGhost = (e: DragEvent) => e.preventDefault();

    el.addEventListener("scroll", scrolled, { passive: true });
    el.addEventListener("touchstart", hold, { passive: true });
    el.addEventListener("wheel", hold, { passive: true });
    el.addEventListener("pointermove", aim);
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    el.addEventListener("click", click, true);
    el.addEventListener("dragstart", noGhost);
    // The copy is added after hydration, so crawlers and no-JS visits get each project once.
    const arm = requestAnimationFrame(() => setLooping(true));
    return () => {
      cancelAnimationFrame(arm);
      halt();
      clearInterval(timer);
      clearTimeout(quiet);
      io.disconnect();
      el.removeEventListener("scroll", scrolled);
      el.removeEventListener("touchstart", hold);
      el.removeEventListener("wheel", hold);
      el.removeEventListener("pointermove", aim);
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      el.removeEventListener("click", click, true);
      el.removeEventListener("dragstart", noGhost);
    };
  }, [slides.length]);

  const toggle = () => {
    paused.current = !stopped;
    setStopped(!stopped);
  };

  return (
    <div ref={root} role="region" aria-roledescription="carousel" aria-labelledby="work-title">
      <div className="wrap wk-head">
        {children}
        <div className="wk-nav">
          <button type="button" className="wk-stop" aria-label={stopped ? "Start the slider" : "Pause the slider"} onClick={toggle}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              {stopped ? <path d="M4.5 2.6v10.8a.6.6 0 0 0 .9.5l8.6-5.4a.6.6 0 0 0 0-1L5.4 2.1a.6.6 0 0 0-.9.5z" /> : <path d="M3.5 2h3v12h-3zM9.5 2h3v12h-3z" />}
            </svg>
          </button>
          <button type="button" aria-label="Previous project" onClick={() => api.current?.go(-1)}>
            <Arrow back />
          </button>
          <button type="button" aria-label="Next project" onClick={() => api.current?.go(1)}>
            <Arrow />
          </button>
        </div>
      </div>
      <ul ref={track} className="wk-track">
        {slides.map((s) => (
          <ProjectSlide key={s.slug} slide={s} />
        ))}
        {looping && slides.map((s) => <ProjectSlide key={`${s.slug}-2`} slide={s} clone />)}
      </ul>
      <div className="wrap" aria-hidden="true">
        <div className="wk-bar">
          {slides.map((s, i) => (
            <span key={s.slug} data-on={i === current ? "" : undefined} />
          ))}
        </div>
      </div>
    </div>
  );
}
