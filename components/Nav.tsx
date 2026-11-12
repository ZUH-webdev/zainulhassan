import Link from "next/link";
import HireButton from "@/components/hire/HireButton";
import MobileNav from "@/components/MobileNav";
import NavRail from "@/components/NavRail";
import { services } from "@/content/services";

/** Only what the menu shows goes to the client. */
const navServices = services.map(({ slug, name, summary }) => ({ slug, name, summary }));

const ArrowChip = () => (
  <span className="navcta-ar" aria-hidden="true">
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h13M13 6l6 6-6 6" />
    </svg>
  </span>
);

/**
 * Sticky header. >=1024px: logo | centred glass link rail (NavRail) | "Hire me". <1024px: logo | compact
 * "Hire me" + hamburger (MobileNav). Frosted, never see-through; its edge and shadow fade in once scrolled.
 */
export default function Nav() {
  return (
    <nav className="nav" aria-label="Main">
      <div className="wrap navbar">
        <Link href="/#top" className="disp navlogo" aria-label="Zain Ul Hassan, home">
          zain<span className="logo-dot">.</span>
        </Link>
        <NavRail services={navServices} />
        <div className="navcta">
          <HireButton source="nav" className="shine navcta-b" href="/hire" data-track="cta_click" data-track-location="nav">
            Hire me
            <ArrowChip />
          </HireButton>
        </div>
        {/* <1024px: compact pill + hamburger */}
        <div className="navm">
          <HireButton source="nav-mobile" className="shine navpill" href="/hire" data-track="cta_click" data-track-location="nav-mobile">
            Hire me
          </HireButton>
          <MobileNav />
        </div>
      </div>
      <div className="prog"></div>
    </nav>
  );
}
