import Link from "next/link";
import { Fragment } from "react";
import { BOOKING_LABEL } from "@/components/ContactActions";
import HeroLaunchScene from "@/components/HeroLaunchScene";
import HireButton from "@/components/hire/HireButton";
import { CalendarIcon } from "@/components/icons";
import { SITE, external } from "@/lib/site";

const words = ["I", "build", "AI", "SaaS", "products", "that"];
const slotWords = ["ship.", "scale.", "convert.", "earn.", "ship."];

export default function Hero() {
  return (
    <header id="top" style={{ position: "relative" }}>
      <div className="grid"></div>
      <div className="wrap herowrap">
        <div className="herotext">
          <div
            className="badge-live mono"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 12,
              border: "1px solid #23262D",
              background: "#0E1013",
              borderRadius: 999,
              padding: "8px 18px 8px 14px",
              fontSize: 13,
              color: "#9A9DA6",
            }}
          >
            <span className="live-dot"></span>
            Open for new projects
          </div>
          <h1 className="h1">
            {words.map((w, i) => (
              <Fragment key={w}>
                {i > 0 && " "}
                <span className="w" style={{ "--i": i } as React.CSSProperties}>
                  <span>{w}</span>
                </span>
              </Fragment>
            ))}{" "}
            <span className="slot">
              <span className="slot-in">
                {slotWords.map((w, i) => (
                  <span key={i}>{w}</span>
                ))}
              </span>
            </span>
          </h1>
          <div className="fx1">
            <p className="hero-sub">
              I turn your idea into a working product that takes <strong>payments</strong> and brings in{" "}
              <strong>customers</strong>, from first sketch to launch.
            </p>
            <p className="hero-sup">
              Senior full stack developer for founders and agencies. Clients across Africa, the US and the Middle East.
            </p>
          </div>
          <div className="fx2" style={{ display: "flex", flexWrap: "wrap", gap: 14, marginTop: 40 }}>
            <HireButton
              source="hero"
              className="shine"
              href="/contact"
              data-track="cta_click"
              data-track-location="hero"
              style={{ background: "var(--ac)", color: "#0A0B0D", fontWeight: 600, padding: "16px 28px", borderRadius: 999 }}
            >
              Start a project
            </HireButton>
            <Link
              className="ghost-btn"
              href="/case-studies"
              style={{ border: "1px solid #2E323B", padding: "16px 28px", borderRadius: 999, fontWeight: 500 }}
            >
              See selected work
            </Link>
          </div>
          <a
            className="hero-book fx2"
            href={SITE.booking}
            {...external}
            aria-label={BOOKING_LABEL}
            data-track="hero_book_click"
            data-track-location="hero"
          >
            <CalendarIcon size={16} />
            <span>{SITE.bookingLabel}</span>
          </a>
          <div className="hero-proof fx3 mono">
            <span>Top Rated on Upwork</span>
            <span>100% Job Success</span>
            <span>4+ years</span>
            <Link href="/case-studies/leadsmind">Built the LeadsMind CRM + LMS platform</Link>
          </div>
        </div>

        <div className="cardwrap">
          <HeroLaunchScene />
        </div>
      </div>
      <div className="fx4" style={{ paddingBottom: 32 }}>
        <div className="mouse"></div>
      </div>
    </header>
  );
}
