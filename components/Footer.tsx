import Link from "next/link";
import CopyEmail from "@/components/CopyEmail";
import HireButton from "@/components/hire/HireButton";
import { BOOKING_LABEL, WHATSAPP_LABEL } from "@/components/ContactActions";
import { socialLinks } from "@/components/social";
import { posts } from "@/content/blog";
import { allCaseStudies } from "@/content/case-studies";
import { services } from "@/content/services";
import { external, mailto, SITE } from "@/lib/site";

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
              <span className="ft-t">{l.label}</span>
            </Link>
          ) : (
            <a href={l.href} {...external} aria-label={l.aria} data-track={l.track} data-track-location="footer">
              <span className="ft-t">{l.label}</span>
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}

export default function Footer() {
  return (
    <footer className="ft" role="contentinfo">
      <div className="ft-line" aria-hidden="true">
        <i></i>
      </div>

      <div className="wrap ft-grid">
        {/* Brand */}
        <div className="ft-brand rv">
          <Link href="/#top" className="ft-logo" aria-label="Zain Ul Hassan, home">
            zain<span className="logo-dot">.</span>
          </Link>
          <p className="ft-pos">Senior full stack developer building AI-powered SaaS for founders and agencies.</p>
          <span className="ft-avail mono">
            <span className="live-dot" aria-hidden="true"></span>
            Open for new projects
          </span>
          <div className="ft-mailrow">
            <a className="ft-mail" href={mailto} data-track="email_click" data-track-location="footer">
              {SITE.email}
            </a>
            <span className="ft-copy">
              <CopyEmail />
            </span>
          </div>
          <div className="ft-soc">
            {socialLinks.map(({ label, href, aria, external: ext, track, Icon }) => (
              <a
                key={label}
                href={href}
                aria-label={aria}
                data-track={track}
                data-track-location="footer"
                {...(ext ? external : {})}
              >
                <Icon size={18} />
              </a>
            ))}
          </div>
        </div>

        {/* Services */}
        <nav className="ft-svc rv d1" aria-label="Services">
          <p className="ft-h" id="ft-services">
            Services
          </p>
          <LinkList items={[...services.map((s) => ({ href: `/services/${s.slug}`, label: s.name })), { href: "/services", label: "All services" }]} />
        </nav>

        {/* Work + Resources */}
        <div className="ft-work rv d2">
          <nav aria-label="Work">
            <p className="ft-h" id="ft-cases">
              Work
            </p>
            <LinkList
              items={[...allCaseStudies.map((c) => ({ href: `/case-studies/${c.slug}`, label: c.name })), { href: "/case-studies", label: "All case studies" }]}
            />
          </nav>
          <nav aria-label="Resources">
            <p className="ft-h" id="ft-resources">
              Resources
            </p>
            <LinkList items={[...posts.map((p) => ({ href: `/blog/${p.slug}`, label: p.shortTitle })), { href: "/blog", label: "All articles" }]} />
          </nav>
        </div>

        {/* Contact */}
        <section className="ft-hire rv d3" aria-labelledby="ft-talk">
          <p className="ft-h" id="ft-talk">
            Contact
          </p>
          <nav aria-label="Contact" style={{ marginBottom: 18 }}>
            <LinkList items={contact} />
          </nav>
          <p className="ft-note">Replies within one working day.</p>
          <HireButton source="footer" href="/contact" className="shine ft-cta" data-track="cta_click" data-track-location="footer">
            Start a project
          </HireButton>
        </section>
      </div>

      <div className="wrap">
        <div className="ft-bar">
          <p className="ft-copyr">
            © 2026 Zain Ul Hassan. All rights reserved.
            <span className="ft-dot" aria-hidden="true">
              ·
            </span>
            <Link className="ft-legal" href="/privacy-policy">
              Privacy Policy
            </Link>
          </p>
          <a className="ft-top" href="#top">
            Back to top <span className="ft-arrow" aria-hidden="true">↑</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
