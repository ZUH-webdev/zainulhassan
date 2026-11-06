import { CalendarIcon, WhatsappIcon } from "@/components/icons";
import { SITE, external } from "@/lib/site";

export const BOOKING_LABEL = `${SITE.bookingLabel} with ${SITE.name}, opens Google Calendar`;
export const WHATSAPP_LABEL = `Chat with ${SITE.name} on WhatsApp, opens in a new tab`;

/**
 * Booking + "Chat on WhatsApp" pair. Clicks are tracked as booking_click / whatsapp_click
 * with the placement as the event's location (components/Analytics.tsx).
 * The booking button shows SITE.bookingLabel, switching to SITE.bookingShortLabel on phones
 * (or always, with `compact`).
 * - tone "lime": for the lime CTA panel, where a lime button would disappear.
 * - bare: renders the two links without a wrapper, to join an existing button row.
 * - large: matches the 16px/28px buttons in hero and CTA rows.
 * - whatsapp: false renders the booking button on its own.
 */
export default function ContactActions({
  placement,
  tone = "dark",
  bare = false,
  large = false,
  compact = false,
  whatsapp = true,
}: {
  placement: string;
  tone?: "dark" | "lime";
  bare?: boolean;
  large?: boolean;
  compact?: boolean;
  whatsapp?: boolean;
}) {
  const size = large ? " ca-lg" : "";
  const links = (
    <>
      <a
        href={SITE.booking}
        {...external}
        className={`shine ca-btn ca-primary ca-${tone}${size}`}
        data-track="booking_click"
        data-track-location={placement}
        aria-label={BOOKING_LABEL}
      >
        <CalendarIcon size={18} />
        {compact ? (
          SITE.bookingShortLabel
        ) : (
          <>
            <span className="ca-long">{SITE.bookingLabel}</span>
            <span className="ca-short">{SITE.bookingShortLabel}</span>
          </>
        )}
      </a>
      {whatsapp && (
        <a
          href={SITE.whatsappUrl}
          {...external}
          className={`ca-btn ca-secondary ca-${tone}${size}`}
          data-track="whatsapp_click"
          data-track-location={placement}
          aria-label={WHATSAPP_LABEL}
        >
          <WhatsappIcon size={18} />
          Chat on WhatsApp
        </a>
      )}
    </>
  );
  return bare ? links : <div className="ca">{links}</div>;
}
