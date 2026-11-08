"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react";
import ContactActions from "@/components/ContactActions";
import ContactForm from "@/components/hire/ContactForm";
import type { HirePreset } from "@/components/hire/ModalProvider";
import { PHOTO, SITE, TRUST } from "@/lib/site";
import "./hire.css";

const EXIT_MS = 180;

type Props = {
  open: boolean;
  source: string;
  /** Form presets from the button that opened the modal. */
  preset?: HirePreset;
  onRequestClose: (options?: { navigating?: boolean }) => void;
  /** After the exit animation, once the dialog is closed. */
  onClosed: () => void;
};

type Phase = "closed" | "open" | "closing";

export default function HireDialog({ open, source, preset, onRequestClose, onClosed }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const keepRef = useRef<HTMLButtonElement>(null);
  const [phase, setPhase] = useState<Phase>("closed");
  const [confirming, setConfirming] = useState(false);
  const dirty = useRef(false);
  const downOnBackdrop = useRef(false);

  // Derive the phase from `open` during render (content mounts before showModal runs).
  if (open && phase !== "open") setPhase("open");
  if (!open && phase === "open") setPhase("closing");

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (phase === "open") {
      // Also covers reopening mid exit animation.
      d.removeAttribute("data-closing");
      if (d.open) return;
      d.showModal();
      d.scrollTop = 0;
      // On touch phones focus the heading, so the keyboard doesn't cover the form on open.
      const touchPhone = window.matchMedia("(max-width: 899px) and (pointer: coarse)").matches;
      const first = d.querySelector<HTMLElement>(".cf-in");
      (touchPhone || !first ? headingRef.current : first)?.focus({ preventScroll: true });
    }
    if (phase === "closing") {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        if (d.open) d.close();
        d.removeAttribute("data-closing");
        setConfirming(false);
        setPhase("closed");
        onClosed();
      };
      if (!d.open || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        finish();
        return;
      }
      d.setAttribute("data-closing", "");
      const t = setTimeout(finish, EXIT_MS + 60);
      return () => clearTimeout(t);
    }
  }, [phase, onClosed]);

  useEffect(() => {
    if (confirming) keepRef.current?.focus();
  }, [confirming]);

  const onDirtyChange = useCallback((v: boolean) => {
    dirty.current = v;
  }, []);

  const close = () => onRequestClose();

  const onPointerDown = (e: PointerEvent<HTMLDialogElement>) => {
    downOnBackdrop.current = e.target === e.currentTarget;
  };

  const onClick = (e: MouseEvent<HTMLDialogElement>) => {
    // Only a click that started and ended outside the panel counts as a backdrop click.
    if (e.target !== e.currentTarget || !downOnBackdrop.current) return;
    if (dirty.current) setConfirming(true);
    else close();
  };

  const visible = phase !== "closed";

  return (
    <dialog
      ref={ref}
      className="hm"
      aria-labelledby="hire-title"
      aria-describedby="hire-desc"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      // The browser can still close the dialog itself (e.g. repeated Escape); keep state in sync.
      onClose={() => phase === "open" && close()}
      onPointerDown={onPointerDown}
      onClick={onClick}
    >
      {visible && (
        <div className="hm-panel">
          <button type="button" className="hm-x" aria-label="Close" onClick={close}>
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>

          <div className="hm-scroll">
            <aside className="hm-info">
              <div className="hm-grid" aria-hidden="true"></div>
              <div className="hm-aura" aria-hidden="true"></div>
              <p className="hm-eyebrow mono">Start a project</p>
              <h2 id="hire-title" ref={headingRef} tabIndex={-1} className="disp hm-title">
                Tell me what you&apos;re building.
              </h2>
              <p id="hire-desc" className="hm-desc">
                I reply within one working day with next steps and an honest estimate.
              </p>
              <p className="hm-trust mono">
                {TRUST.map((t, i) => (
                  <span key={t}>
                    {i > 0 && <span aria-hidden="true"> · </span>}
                    {t}
                  </span>
                ))}
              </p>
              <div className="hm-meta">
                {/* Desktop only; on phones the same row sits under the form (ContactForm talkFirst). */}
                <div className="hm-talk">
                  <p className="hm-talk-t mono">Prefer to talk first?</p>
                  <ContactActions placement="hire-modal" compact />
                </div>
                <div className="hm-sig">
                  <span className="hm-ph">
                    <Image src={PHOTO.src} alt="" width={96} height={96} sizes="48px" />
                  </span>
                  <span className="hm-sigt">
                    <span className="hm-name">{SITE.name}</span>
                    <span className="hm-avail mono">
                      <span className="live-dot" aria-hidden="true"></span>
                      Open for new projects
                    </span>
                  </span>
                </div>
              </div>
            </aside>

            <div className="hm-body">
              <ContactForm
                variant="modal"
                source={source}
                defaultService={preset?.defaultService}
                heroChoice={preset?.heroChoice}
                onClose={close}
                onNavigate={() => onRequestClose({ navigating: true })}
                onDirtyChange={onDirtyChange}
                talkFirst
              />
            </div>
          </div>

          {confirming && (
            <div className="hm-confirm" role="alertdialog" aria-modal="false" aria-labelledby="hire-confirm-t">
              <div className="hm-confirm-card">
                <p id="hire-confirm-t">Close the form? Your unsent message is kept as a draft until you close this tab.</p>
                <div className="hm-confirm-btns">
                  <button ref={keepRef} type="button" className="cf-btn2" onClick={() => setConfirming(false)}>
                    Keep editing
                  </button>
                  <button
                    type="button"
                    className="shine cf-btn1"
                    onClick={() => {
                      setConfirming(false);
                      close();
                    }}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}
