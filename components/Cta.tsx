import { BOOKING_LABEL, WHATSAPP_LABEL } from "@/components/ContactActions";
import HireButton from "@/components/hire/HireButton";
import { external, mailto, SITE } from "@/lib/site";
import "./cta/cta.css";

const STRIP = ["Let's build", "Let's ship", "Let's scale"];

const [emailUser, emailDomain] = SITE.email.split("@");

/** Closing: a moving strip of words (homepage only), then one clear invitation to start. */
export default function Cta({
  location = "home-cta",
  strip = true,
  title,
  text = "Tell me what you're building. I reply within one working day with next steps and an honest estimate.",
}: {
  location?: string;
  strip?: boolean;
  /** Replaces the short headline; set smaller, because it can run to a full sentence. */
  title?: string;
  text?: string;
}) {
  return (
    <section id="contact" className="ct" aria-labelledby="contact-title">
      {/* Decorative. Two identical halves, so the loop has no visible join. */}
      {strip && (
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
      )}

      <div className="ct-panel">
        <h2 id="contact-title" className={`disp${title ? " ct-long" : ""}`}>
          {title ?? "Have a product to build? Let's talk."}
        </h2>
        <div className="ct-row">
          <p>{text}</p>
          <div className="ct-btns">
            <HireButton source={location} className="ct-main" href="/contact" data-track="cta_click" data-track-location={location}>
              Start a project
            </HireButton>
            <a href={SITE.booking} {...external} aria-label={BOOKING_LABEL} data-track="booking_click" data-track-location={location}>
              {SITE.bookingLabel}
            </a>
          </div>
        </div>
        <ul className="ct-more">
          <li>
            <a href={mailto} data-track="email_click" data-track-location={`${location}-link`}>
              {/* <wbr> lets the address break before "@" on narrow screens */}
              {emailUser}
              <wbr />@{emailDomain}
            </a>
          </li>
          <li>
            <a href={SITE.whatsappUrl} {...external} aria-label={WHATSAPP_LABEL} data-track="whatsapp_click" data-track-location={location}>
              Chat on WhatsApp
            </a>
          </li>
          <li>
            <a href={SITE.upwork} {...external} aria-label="Hire me on Upwork (opens in a new tab)" data-track="upwork_click" data-track-location={location}>
              Hire me on Upwork
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
}
