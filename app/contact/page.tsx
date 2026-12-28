import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import { BOOKING_LABEL } from "@/components/ContactActions";
import ContactForm from "@/components/hire/ContactForm";
import { CalendarIcon, GithubIcon, LinkedinIcon, MailIcon, UpworkIcon, WhatsappIcon } from "@/components/icons";
import JsonLd from "@/components/JsonLd";
import { services } from "@/content/services";
import { breadcrumbNode, graph, ids, webPageNode } from "@/lib/schema";
import { absoluteUrl, buildMetadata } from "@/lib/seo";
import { SITE, external, mailto } from "@/lib/site";
import "@/components/page/page.css";
import "@/components/contact/contact.css";

const path = "/contact";
const title = "Contact: Hire Me for Your SaaS or AI Build";
const description =
  "Hire Zain Ul Hassan for your SaaS or AI product. Email me or hire me on Upwork; I reply within one working day with next steps and an honest estimate.";
const crumbs = [
  { name: "Home", path: "/" },
  { name: "Contact", path },
];

/** Every other way to get in touch. The only page that shows the WhatsApp number as text. */
const WAYS = [
  { text: SITE.email, href: mailto, track: "email_click", ext: false, aria: undefined, Icon: MailIcon },
  { text: SITE.bookingLabel, href: SITE.booking, track: "booking_click", ext: true, aria: BOOKING_LABEL, Icon: CalendarIcon },
  {
    text: `WhatsApp ${SITE.whatsappDisplay}`,
    href: SITE.whatsappUrl,
    track: "whatsapp_click",
    ext: true,
    aria: `Chat with Zain Ul Hassan on WhatsApp at ${SITE.whatsappDisplay}, opens in a new tab`,
    Icon: WhatsappIcon,
  },
  { text: "Upwork", href: SITE.upwork, track: "upwork_click", ext: true, aria: "Hire me on Upwork (opens in a new tab)", Icon: UpworkIcon },
  { text: "LinkedIn", href: SITE.linkedin, track: "linkedin_click", ext: true, aria: "Message me on LinkedIn (opens in a new tab)", Icon: LinkedinIcon },
  { text: "GitHub", href: SITE.github, track: "github_click", ext: true, aria: "See my code on GitHub (opens in a new tab)", Icon: GithubIcon },
];

const INCLUDE = [
  "What you are building and who it is for",
  "Where it stands today: an idea, designs, a codebase or a live product",
  "The timeline you are working to",
  "A budget range, if you have one",
];

const NEXT = [
  { title: "I reply", text: "Within one working day, with questions or a first estimate." },
  { title: "We agree", text: "The scope, milestones and timeline, all in writing." },
  { title: "I build", text: "In milestones, each ending with working software and a progress report." },
  { title: "We launch", text: "And I support you after you go live." },
];

const Arrow = () => (
  <svg className="pg-ar" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h13M13 6l6 6-6 6" />
  </svg>
);

export const metadata = buildMetadata({ title, description, path });

/** Contact page, on white: the offer, the brief form, every other way to get in touch, then what happens next. */
export default function ContactPage() {
  return (
    <main className="pg cp">
      <JsonLd
        data={graph(
          {
            ...webPageNode(path, title, description, "ContactPage"),
            about: { "@id": ids.person },
            breadcrumb: { "@id": `${absoluteUrl(path)}#breadcrumb` },
          },
          breadcrumbNode(crumbs),
        )}
      />

      <header className="wrap pg-head">
        <Breadcrumbs items={crumbs} />
        <h1 className="disp">Hire me for your SaaS or AI product.</h1>
        <div className="pg-intro">
          <p>
            Tell me what you&apos;re building. I reply within one working day with next steps and an honest estimate, and
            you talk to the person who writes the code.
          </p>
          <div className="pg-btns">
            <a className="pg-main" href={SITE.booking} {...external} aria-label={BOOKING_LABEL} data-track="booking_click" data-track-location="contact">
              {SITE.bookingShortLabel}
            </a>
          </div>
        </div>
      </header>

      <section id="brief" className="wrap pg-brief" aria-labelledby="brief-title">
        <div className="pg-ask">
          <h2 id="brief-title" className="disp">
            Tell me what you&apos;re building.
          </h2>
          <p>A few lines are enough. These four things get you real questions and a first estimate, not a generic pitch.</p>
          <ul>
            {INCLUDE.map((t) => (
              <li key={t}>
                <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="12" r="12" fill="currentColor" />
                  <path d="M7.2 12.4l3.2 3.2 6.4-6.8" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {t}
              </li>
            ))}
          </ul>
        </div>
        <div className="pg-form">
          <ContactForm variant="page" source="contact-page" />
        </div>
      </section>

      <section className="wrap pg-reach" aria-labelledby="ways">
        <h2 id="ways" className="disp">
          Or reach me directly.
        </h2>
        <ul className="pg-ways">
          {WAYS.map(({ text, href, track, ext, aria, Icon }) => (
            <li key={track}>
              <a href={href} {...(ext ? external : {})} aria-label={aria} data-track={track} data-track-location="contact-list">
                <Icon size={20} />
                {text}
              </a>
            </li>
          ))}
        </ul>
        <p>The call is {SITE.bookingNote.charAt(0).toLowerCase() + SITE.bookingNote.slice(1)}</p>
      </section>

      <section className="pg-next" aria-labelledby="next">
        <div className="wrap">
          <h2 id="next" className="disp">
            What happens next.
          </h2>
          <ol>
            {NEXT.map((n) => (
              <li key={n.title}>
                <h3 className="disp">{n.title}</h3>
                <p>{n.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="wrap pg-serv" aria-labelledby="services">
        <div>
          <h2 id="services" className="disp">
            What I can help with.
          </h2>
          <p>I work remotely with clients in Africa, the US and the MENA region.</p>
        </div>
        <ul>
          {services.map((s) => (
            <li key={s.slug}>
              <Link href={`/services/${s.slug}`}>
                <span>
                  <strong className="disp">{s.eyebrow}</strong>
                  {" "}
                  <span>{s.summary}</span>
                </span>
                <Arrow />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
