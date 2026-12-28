import HireButton from "@/components/hire/HireButton";
import MobileNav from "@/components/MobileNav";
import DesktopLinks from "@/components/nav/DesktopLinks";
import NavShell from "@/components/nav/NavShell";
import Wordmark from "@/components/nav/Wordmark";
import "./nav/nav.css";
import "./nav/nav-light.css";

const Arrow = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h13M13 6l6 6-6 6" />
  </svg>
);

/**
 * Site header. Spacious and transparent at the top of the page; compact and frosted once scrolled.
 * >=1024px: wordmark | five text links with a gliding lime line | "Hire me".
 * <1024px: wordmark | menu trigger (MobileNav).
 * The landing page gets the white version of the same markup (nav/theme.ts, nav/nav-light.css).
 */
export default function Nav() {
  return (
    <NavShell>
      <div className="wrap navbar">
        <Wordmark />
        <DesktopLinks />
        <div className="navcta">
          <HireButton source="nav" className="navcta-b" href="/hire" data-track="cta_click" data-track-location="nav">
            <span className="navcta-t">Hire me</span>
            <span className="navcta-ar" aria-hidden="true">
              <Arrow />
              <Arrow />
            </span>
          </HireButton>
        </div>
        <div className="navm">
          <MobileNav />
        </div>
      </div>
      <div className="prog"></div>
    </NavShell>
  );
}
