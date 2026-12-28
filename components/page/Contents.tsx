"use client";

import { useEffect, useState } from "react";
import "./contents.css";

/** "On this page": stays beside the text and marks the section being read. On phones it folds behind a button. */
export default function Contents({ items }: { items: readonly { id: string; title: string }[] }) {
  const [current, setCurrent] = useState(items[0].id);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const read = () => {
      // The section being read is the last one whose heading has passed the upper third of the screen.
      const passed = items.filter((s) => (document.getElementById(s.id)?.getBoundingClientRect().top ?? Infinity) < innerHeight / 3);
      const end = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
      setCurrent((end ? items[items.length - 1] : (passed[passed.length - 1] ?? items[0])).id);
    };
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(read);
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
    };
  }, [items]);

  return (
    <nav className="pg-toc" aria-label="On this page" data-open={open || undefined}>
      <button type="button" aria-expanded={open} aria-controls="pg-toc-list" onClick={() => setOpen(!open)}>
        On this page
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      <ol id="pg-toc-list">
        {items.map((s) => (
          <li key={s.id}>
            <a href={`#${s.id}`} aria-current={s.id === current ? "location" : undefined} onClick={() => setOpen(false)}>
              {s.title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
