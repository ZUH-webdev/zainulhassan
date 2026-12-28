"use client";

import { useEffect, useRef } from "react";
import { CalendarIcon } from "@/components/icons";
import { BOOKING_LABEL } from "@/components/ContactActions";
import { SITE, external } from "@/lib/site";

/**
 * Floating "Book a 30-min call" button, bottom-right on every page. Opens the Google Calendar
 * booking page and is tracked as booking_click with location "floating".
 * Steps aside while the footer is on screen so it never covers the footer links. CSS hides it
 * while the hire modal or mobile menu is open, and in print. Phones get the shorter label.
 */
export default function BookCallFab() {
  const ref = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const el = ref.current;
    const footer = document.querySelector("footer.ft");
    if (!el || !footer || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) el.dataset.away = "1";
      else delete el.dataset.away;
    });
    io.observe(footer);
    return () => io.disconnect();
  }, []);

  return (
    <a
      ref={ref}
      href={SITE.booking}
      {...external}
      className="bk-fab"
      aria-label={BOOKING_LABEL}
      data-track="booking_click"
      data-track-location="floating"
    >
      <span className="bk-fab-t bk-fab-long">Book a 30-min call</span>
      <span className="bk-fab-t bk-fab-short">{SITE.bookingShortLabel}</span>
      <span className="bk-fab-i" aria-hidden="true">
        <CalendarIcon size={18} />
      </span>
    </a>
  );
}
