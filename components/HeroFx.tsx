"use client";

import { useEffect } from "react";

/**
 * Marks the homepage hero with data-off while it is off-screen (renders nothing). The product stage pauses and
 * the floating booking button appears on that signal; see hero/hero.css.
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
    return () => io.disconnect();
  }, []);

  return null;
}
