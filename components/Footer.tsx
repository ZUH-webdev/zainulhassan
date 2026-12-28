import Link from "next/link";
import CopyEmail from "@/components/CopyEmail";
import HireButton from "@/components/hire/HireButton";
import { BOOKING_LABEL, WHATSAPP_LABEL } from "@/components/ContactActions";
import { socialLinks } from "@/components/social";
import { posts } from "@/content/blog";
import { allCaseStudies } from "@/content/case-studies";
import { services } from "@/content/services";
import { external, mailto, SITE } from "@/lib/site";
import "./footer/footer.css";

/** Newest guides shown here; /blog lists them all. */
const GUIDES = 5;

type FooterLink = { href: string; label: string; aria?: string; track?: string };

const contact: FooterLink[] = [
  { href: "/contact", label: "Contact" },
  { href: "/hire", label: "Hire me" },
  { href: SITE.booking, label: SITE.bookingShortLabel, aria: BOOKING_LABEL, track: "booking_click" },
  { href: SITE.whatsappUrl, label: "WhatsApp", aria: WHATSAPP_LABEL, track: "whatsapp_click" },
  { href: "/about", label: "About" },
  { href: "/privacy-policy", label: "Privacy Policy" },
];

/** Internal links use next/link; anything else opens in a new tab. */
function LinkList({ items }: { items: FooterLink[] }) {
  return (
    <ul className="ft-links">
      {items.map((l) => (
        <li key={l.href}>
          {l.href.startsWith("/") ? (
            <Link href={l.href}>
              {l.label}
            </Link>
          ) : (
            <a href={l.href} {...external} aria-label={l.aria} data-track={l.track} data-track-location="footer">
              {l.label}
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}

const columns: { title: string; items: FooterLink[] }[] = [
  { title: "Services", items: [...services.map((s) => ({ href: `/services/${s.slug}`, label: s.name })), { href: "/services", label: "All services" }] },
  { title: "Work", items: [...allCaseStudies.map((c) => ({ href: `/case-studies/${c.slug}`, label: c.name })), { href: "/case-studies", label: "All case studies" }] },
  { title: "Guides", items: [...posts.slice(0, GUIDES).map((p) => ({ href: `/blog/${p.slug}`, label: p.shortTitle })), { href: "/blog", label: "All articles" }] },
  { title: "Contact", items: contact },
];

/** Site footer, the same on every page (footer.css). */
export default function Footer() {
  return (
    <footer className="ft" role="contentinfo">
      <div className="wrap">
        <div className="ft-grid">
          <div className="ft-brand">
            <p className="ft-pos disp">Senior full stack developer building AI-powered SaaS for founders and agencies.</p>
            <div className="ft-mailrow">
              <a className="ft-mail" href={mailto} data-track="email_click" data-track-location="footer">
                {SITE.email}
              </a>
              <span className="ft-copy">
                <CopyEmail />
              </span>
            </div>
            <HireButton source="footer" href="/contact" className="ft-cta" data-track="cta_click" data-track-location="footer">
              Start a project
            </HireButton>
            <div className="ft-soc">
              {socialLinks.map(({ label, href, aria, external: ext, track, Icon }) => (
                <a key={label} href={href} aria-label={aria} data-track={track} data-track-location="footer" {...(ext ? external : {})}>
                  <Icon size={20} />
                </a>
              ))}
            </div>
          </div>
          {columns.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <p className="ft-h">{c.title}</p>
              <LinkList items={c.items} />
            </nav>
          ))}
        </div>

        {/* The name spans the full width at every size. */}
        <Link href="/#top" className="ft-name" aria-label="Zain Ul Hassan, home">
          <svg viewBox="0 0 1000 134" aria-hidden="true">
            <text className="disp" x="0" y="130" textLength="1000" lengthAdjust="spacingAndGlyphs">
              Zain Ul Hassan
            </text>
          </svg>
        </Link>

        <div className="ft-bar">
          <p className="ft-copyr">
            © 2026 Zain Ul Hassan. All rights reserved.
            <Link className="ft-legal" href="/privacy-policy">
              Privacy Policy
            </Link>
          </p>
          <a className="ft-top" href="#top">
            Back to top
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 19V5M6 11l6-6 6 6" />
            </svg>
          </a>
        </div>
      </div>
    </footer>
  );
}
