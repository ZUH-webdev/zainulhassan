import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";

export type Slide = {
  slug: string;
  title: string;
  role: string;
  description: string;
  href: string;
  anchor: string;
  focus: string;
  image: { src: string; width: number; height: number; alt: string };
};

/** One slide. `clone` marks the second copy that lets the row loop: visible and clickable, but hidden from assistive tech. */
export default function ProjectSlide({ slide: p, clone = false }: { slide: Slide; clone?: boolean }) {
  return (
    <li
      id={clone ? undefined : `work-${p.slug}`}
      className="wk-p"
      aria-hidden={clone || undefined}
      data-clone={clone ? "" : undefined}
      style={{ "--r": p.image.width / p.image.height } as CSSProperties}
    >
      <div className="wk-shot">
        <Image src={p.image.src} alt={p.image.alt} width={p.image.width} height={p.image.height} sizes="(min-width: 768px) 1000px, 86vw" style={{ objectPosition: p.focus }} />
      </div>
      <div className="wk-story">
        <h3 className="disp">
          <Link href={p.href} tabIndex={clone ? -1 : undefined} data-track="cta_click" data-track-location="home-work">
            {p.title}
            <span className="sr-only">: read the {p.anchor}</span>
          </Link>
        </h3>
        <span className="wk-arrow" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h13M13 6l6 6-6 6" />
          </svg>
        </span>
        <p className="wk-role">{p.role}</p>
        <p className="wk-desc">{p.description}</p>
      </div>
    </li>
  );
}
