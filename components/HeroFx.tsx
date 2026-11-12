"use client";

import { useEffect } from "react";

/**
 * Pointer effects for the homepage hero (renders nothing).
 * - data-off on #top while the hero is off-screen, so its ambient CSS loops pause.
 * - Fine pointers with motion allowed: one pointermove listener and one rAF loop (lerped, stops when settled)
 *   drive the floating cards' parallax ([data-depth], px at the screen edge), the spotlight, and a small
 *   magnetic pull on [data-magnetic] (max 8px, within 90px of the button). Transforms only.
 */
export default function HeroFx() {
  useEffect(() => {
    const hero = document.getElementById("top");
    if (!hero || typeof IntersectionObserver === "undefined") return;

    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) delete hero.dataset.off;
      else hero.dataset.off = "";
    });
    io.observe(hero);

    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return () => io.disconnect();

    const cards = [...hero.querySelectorAll<HTMLElement>("[data-depth]")].map((el) => ({ el, k: Number(el.dataset.depth) }));
    const mags = [...hero.querySelectorAll<HTMLElement>("[data-magnetic]")].map((el) => ({ el, tx: 0, ty: 0, x: 0, y: 0 }));
    const spot = hero.querySelector<HTMLElement>(".hero-spot");
    const MAG = 8;
    const REACH = 90;

    let px = 0, py = 0, cx = 0, cy = 0; // parallax target / current, -1..1
    let sx = 0, sy = 0, ssx = 0, ssy = 0; // spotlight target / current, px in the hero
    let raf = 0, spotOn = false;

    const render = () => {
      cx += (px - cx) * 0.08;
      cy += (py - cy) * 0.08;
      ssx += (sx - ssx) * 0.12;
      ssy += (sy - ssy) * 0.12;
      let moving = Math.abs(px - cx) > 0.001 || Math.abs(py - cy) > 0.001 || Math.abs(sx - ssx) > 0.5 || Math.abs(sy - ssy) > 0.5;
      for (const { el, k } of cards) el.style.transform = `translate3d(${(cx * k).toFixed(2)}px,${(cy * k).toFixed(2)}px,0)`;
      if (spot) spot.style.transform = `translate3d(${ssx.toFixed(1)}px,${ssy.toFixed(1)}px,0)`;
      for (const m of mags) {
        m.x += (m.tx - m.x) * 0.18;
        m.y += (m.ty - m.y) * 0.18;
        if (Math.abs(m.tx - m.x) > 0.05 || Math.abs(m.ty - m.y) > 0.05) moving = true;
        m.el.style.transform = Math.abs(m.x) < 0.05 && Math.abs(m.y) < 0.05 ? "" : `translate3d(${m.x.toFixed(2)}px,${m.y.toFixed(2)}px,0)`;
      }
      raf = moving ? requestAnimationFrame(render) : 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(render);
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch" || hero.dataset.off !== undefined) return;
      px = (e.clientX / window.innerWidth - 0.5) * 2;
      py = (e.clientY / window.innerHeight - 0.5) * 2;
      const r = hero.getBoundingClientRect();
      sx = e.clientX - r.left;
      sy = e.clientY - r.top;
      if (!spotOn && spot) {
        // first move: jump there instead of sweeping in from the corner
        ssx = sx;
        ssy = sy;
        spot.dataset.on = "";
        spotOn = true;
      }
      for (const m of mags) {
        const b = m.el.getBoundingClientRect();
        const dx = e.clientX - (b.left + b.width / 2);
        const dy = e.clientY - (b.top + b.height / 2);
        const near = Math.abs(dx) < b.width / 2 + REACH && Math.abs(dy) < b.height / 2 + REACH;
        m.tx = near ? Math.max(-MAG, Math.min(MAG, dx * 0.12)) : 0;
        m.ty = near ? Math.max(-MAG, Math.min(MAG, dy * 0.2)) : 0;
      }
      kick();
    };
    const leave = () => {
      px = py = 0;
      for (const m of mags) m.tx = m.ty = 0;
      if (spot) delete spot.dataset.on;
      spotOn = false;
      kick();
    };

    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("mouseleave", leave);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("mouseleave", leave);
      for (const { el } of cards) el.style.transform = "";
      for (const { el } of mags) el.style.transform = "";
    };
  }, []);

  return null;
}
