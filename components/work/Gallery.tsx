"use client";

import Image from "next/image";
import { useRef, useState } from "react";

type Shot = { src: string; alt: string };

const Icon = ({ d }: { d: string }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

/** Scroll-snap screenshot strip; each shot opens a native <dialog> lightbox (Esc, backdrop click and arrow keys work). */
export default function Gallery({ shots }: { shots: Shot[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<number | null>(null);

  const show = (i: number) => {
    setOpen(i);
    if (!dialog.current?.open) dialog.current?.showModal();
  };
  const step = (d: number) => setOpen((i) => (i === null ? i : (i + d + shots.length) % shots.length));
  const current = open === null ? null : shots[open];

  return (
    <div className="sy-gal">
      <ul aria-label="Screenshots">
        {shots.map((s, i) => (
          <li key={s.src}>
            <button type="button" onClick={() => show(i)} aria-label={`Enlarge: ${s.alt}`}>
              <Image src={s.src} alt={s.alt} fill sizes="(max-width: 767px) 85vw, 560px" />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        className="sy-view"
        aria-label="Screenshot viewer"
        onClose={() => setOpen(null)}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
      >
        {current && (
          <figure>
            <div>
              <Image src={current.src} alt={current.alt} fill sizes="100vw" />
            </div>
            <figcaption>{current.alt}</figcaption>
          </figure>
        )}
        <div className="sy-bar">
          {shots.length > 1 && (
            <button type="button" onClick={() => step(-1)} aria-label="Previous screenshot">
              <Icon d="M19 12H6M11 6l-6 6 6 6" />
            </button>
          )}
          {open !== null && shots.length > 1 && (
            <span>
              {open + 1} / {shots.length}
            </span>
          )}
          {shots.length > 1 && (
            <button type="button" onClick={() => step(1)} aria-label="Next screenshot">
              <Icon d="M5 12h13M13 6l6 6-6 6" />
            </button>
          )}
          <button type="button" onClick={() => dialog.current?.close()} aria-label="Close" autoFocus>
            <Icon d="M6 6l12 12M18 6L6 18" />
          </button>
        </div>
      </dialog>
    </div>
  );
}
