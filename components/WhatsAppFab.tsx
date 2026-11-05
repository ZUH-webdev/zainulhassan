"use client";

import { useEffect, useRef } from "react";
import { WhatsappIcon } from "@/components/icons";
import { SITE, external } from "@/lib/site";

/**
 * Floating WhatsApp button, bottom-right on every page.
 * Steps aside while the footer is on screen so it never covers the footer links, which carry their
 * own WhatsApp link. CSS hides it while the hire modal or mobile menu is open, and in print.
 */
export default function WhatsAppFab() {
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
      href={SITE.whatsappUrl}
      {...external}
      className="wa-fab"
      aria-label="Chat on WhatsApp"
      data-track="whatsapp_click"
      data-track-location="floating"
    >
      <WhatsappIcon size={24} />
    </a>
  );
}
