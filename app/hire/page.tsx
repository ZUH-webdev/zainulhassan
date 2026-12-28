import Image from "next/image";
import Breadcrumbs from "@/components/Breadcrumbs";
import ContactForm from "@/components/hire/ContactForm";
import { LinkedinIcon, MailIcon, UpworkIcon } from "@/components/icons";
import JsonLd from "@/components/JsonLd";
import { breadcrumbNode, faqNode, graph, ids, webPageNode } from "@/lib/schema";
import { absoluteUrl, buildMetadata } from "@/lib/seo";
import { HEADSHOT, SITE, TRUST, external, mailto } from "@/lib/site";
import "@/components/contact/contact.css";
import "@/components/hire/hire-page.css";

const path = "/hire";
const title = "Hire Me: Start Your SaaS or AI Project";
const description =
  "Start your SaaS or AI project with Zain Ul Hassan. Share a short brief and I reply within one working day with next steps and an honest estimate.";
const crumbs = [
  { name: "Home", path: "/" },
  { name: "Hire me", path },
];

const CHANNELS = [
  { text: SITE.email, href: mailto, ext: false, track: "email_click", aria: undefined, Icon: MailIcon },
  { text: "Upwork", href: SITE.upwork, ext: true, track: "upwork_click", aria: "Send an offer on Upwork (opens in a new tab)", Icon: UpworkIcon },
  { text: "LinkedIn", href: SITE.linkedin, ext: true, track: "linkedin_click", aria: "Message me on LinkedIn (opens in a new tab)", Icon: LinkedinIcon },
];

const FAQS = [
  {
    q: "How quickly will you reply?",
    a: "Within one working day. You get questions specific to your product or a first estimate, not a generic pitch.",
  },
  {
    q: "What should I include in my brief?",
    a: "A few lines are enough: what you are building and who it is for, where it stands today (an idea, designs, an existing codebase or a live product), your timeline, and a budget range if you have one.",
  },
  {
    q: "How do you price projects?",
    a: "Milestone-based contracts. After your brief I send a written scope with milestones, a timeline and an estimate. Each milestone ends with working software and a written progress report.",
  },
  {
    q: "Can we talk on a call first?",
    a: `Yes. Use the "${SITE.bookingLabel}" button under the form to pick a time on my calendar, or mention it in your brief. After the call you get a written scope and estimate.`,
  },
  {
    q: "Do you work through Upwork or directly?",
    a: "Either. I am Top Rated on Upwork with a 100% Job Success Score, so you can send an offer there, or use this form and we agree terms directly.",
  },
];

export const metadata = buildMetadata({ title, description, path });

/** Hire page, on white: the portrait stands on the panel that holds the brief form. Shared page styles: contact.css. */
export default function HirePage() {
  return (
    <main className="ct hi">
      <JsonLd
        data={graph(
          {
            ...webPageNode(path, title, description, "ContactPage"),
            about: { "@id": ids.person },
            breadcrumb: { "@id": `${absoluteUrl(path)}#breadcrumb` },
          },
          breadcrumbNode(crumbs),
          faqNode(path, FAQS),
        )}
      />

      <header className="wrap hi-head">
        <Breadcrumbs items={crumbs} />
        <h1 className="disp">Tell me what you&apos;re building.</h1>
        <div className="hi-say">
          <p>
            I build SaaS and AI products from database to deploy. Send a short brief and you get next steps and an honest
            estimate.
          </p>
          <ul aria-label="Track record">
            {TRUST.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
        <Image className="hi-me" src={HEADSHOT.src} alt="Zain Ul Hassan" width={HEADSHOT.width} height={HEADSHOT.height} sizes="(max-width: 767px) 45vw, 420px" priority />
      </header>

      <section id="brief" className="wrap" aria-labelledby="brief-title">
        <h2 id="brief-title" className="sr">
          Project brief
        </h2>
        <div className="hi-form">
          <ContactForm variant="page" steps source="hire-page" talkFirst />
        </div>
      </section>

      <section className="wrap hi-other" aria-labelledby="hc-title">
        <h2 id="hc-title" className="disp">
          Prefer another way?
        </h2>
        <ul className="ct-ways">
          {CHANNELS.map(({ text, href, ext, track, aria, Icon }) => (
            <li key={track}>
              <a href={href} {...(ext ? external : {})} aria-label={aria} data-track={track} data-track-location="hire-page">
                <Icon size={20} />
                {text}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap hi-faq" aria-labelledby="faq-title">
        <h2 id="faq-title" className="disp">
          Before you send a brief.
        </h2>
        <div>
          {FAQS.map((f) => (
            <details key={f.q}>
              <summary>
                <h3>{f.q}</h3>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                  <path d="M5 12h14" />
                  <path d="M12 5v14" />
                </svg>
              </summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
