import { BOOKING_LABEL, WHATSAPP_LABEL } from "@/components/ContactActions";
import HireButton from "@/components/hire/HireButton";
import { external, mailto, SITE } from "@/lib/site";
import "./cta/cta.css";

const STRIP = ["Let's build", "Let's ship", "Let's scale"];

const [emailUser, emailDomain] = SITE.email.split("@");

/** Homepage closing: a moving strip of words, then one clear invitation to start. */
export default function Cta() {
  return (
    <section id="contact" className="ct" aria-labelledby="contact-title">
      {/* Decorative. Two identical halves, so the loop has no visible join. */}
      <div className="ct-strip disp" aria-hidden="true">
        <div>
          {[...STRIP, ...STRIP, ...STRIP, ...STRIP].map((s, i) => (
            <span key={i}>
              {s}
              <i />
            </span>
          ))}
        </div>
      </div>

      <div className="ct-panel">
        <h2 id="contact-title" className="disp">
          Have a product to build? Let&apos;s talk.
        </h2>
        <div className="ct-row">
          <p>Tell me what you&apos;re building. I reply within one working day with next steps and an honest estimate.</p>
          <div className="ct-btns">
            <HireButton source="home-cta" className="ct-main" href="/contact" data-track="cta_click" data-track-location="home-cta">
              Start a project
            </HireButton>
            <a href={SITE.booking} {...external} aria-label={BOOKING_LABEL} data-track="booking_click" data-track-location="home-cta">
              {SITE.bookingLabel}
            </a>
          </div>
        </div>
        <ul className="ct-more">
          <li>
            <a href={mailto} data-track="email_click" data-track-location="home-cta-link">
              {/* <wbr> lets the address break before "@" on narrow screens */}
              {emailUser}
              <wbr />@{emailDomain}
            </a>
          </li>
          <li>
            <a href={SITE.whatsappUrl} {...external} aria-label={WHATSAPP_LABEL} data-track="whatsapp_click" data-track-location="home-cta">
              Chat on WhatsApp
            </a>
          </li>
          <li>
            <a href={SITE.upwork} {...external} aria-label="Hire me on Upwork (opens in a new tab)" data-track="upwork_click" data-track-location="home-cta">
              Hire me on Upwork
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
}
