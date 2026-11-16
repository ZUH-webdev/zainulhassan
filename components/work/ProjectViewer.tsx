"use client";

import Image from "next/image";
import { useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { ProjectImage } from "@/content/work/showcase";

type Props = { image: ProjectImage; title: string; children: ReactNode };

/** Native dialog provides Escape, focus containment and focus restoration. */
export default function ProjectViewer({ image, title, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const label = useId();
  const [open, setOpen] = useState(false);
  const [actualSize, setActualSize] = useState(false);
  return (
    <>
      <button
        type="button"
        className="sw-image-trigger"
        aria-label={`Enlarge ${title} project image`}
        aria-haspopup="dialog"
        onClick={() => { setOpen(true); dialog.current?.showModal(); }}
      >
        {children}
      </button>
      <dialog
        ref={dialog}
        className="sw-lightbox"
        aria-labelledby={label}
        onClose={() => { setOpen(false); setActualSize(false); }}
        onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}
      >
        <div className="sw-view-toolbar">
          <span id={label}>{title} <small>Project image</small></span>
          <div>
            <button type="button" aria-pressed={actualSize} onClick={() => setActualSize(!actualSize)}>
              {actualSize ? "Fit to screen" : "Actual size"}
            </button>
            <button type="button" autoFocus onClick={() => dialog.current?.close()} aria-label="Close project image">
              Close <span aria-hidden="true">×</span>
            </button>
          </div>
        </div>
        <div
          className={`sw-view-scroll${actualSize ? " sw-view-actual" : ""}`}
          tabIndex={0}
          role="region"
          aria-label={`${title} image${actualSize ? ", scroll to explore" : ""}`}
          style={{ "--image-width": `${image.width}px` } as CSSProperties}
        >
          {open && <Image src={image.src} alt={image.alt} width={image.width} height={image.height} unoptimized className="sw-preview-image" />}
        </div>
      </dialog>
    </>
  );
}
