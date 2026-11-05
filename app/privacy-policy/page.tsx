import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import PageHeader from "@/components/PageHeader";
import { privacyFacts } from "@/lib/privacy";
import { breadcrumbNode, graph, webPageNode } from "@/lib/schema";
import { absoluteUrl, buildMetadata } from "@/lib/seo";
import { PRIVACY_EFFECTIVE, PRIVACY_UPDATED, SITE, external, mailto } from "@/lib/site";

const path = "/privacy-policy";
const title = "Privacy Policy: How Your Data Is Used";
const description =
  "How this site handles what you send through the contact form, email, WhatsApp or call booking, who processes it for me, and how to ask me to delete it.";
const crumbs = [
  { name: "Home", path: "/" },
  { name: "Privacy Policy", path },
];

export const metadata = buildMetadata({ title, description, path });

const longDate = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(iso));

const SECTIONS = [
  { id: "who", title: "Who I am" },
  { id: "collect", title: "What I collect" },
  { id: "why", title: "Why I use it" },
  { id: "processors", title: "Who processes it for me" },
  { id: "cookies", title: "Cookies and tracking" },
  { id: "retention", title: "How long I keep it" },
  { id: "rights", title: "Your rights" },
  { id: "transfers", title: "International transfers" },
  { id: "security", title: "Security" },
  { id: "links", title: "Third-party links" },
  { id: "children", title: "Children" },
  { id: "changes", title: "Changes to this policy" },
  { id: "contact", title: "Contact" },
] as const;

const h2 = (id: (typeof SECTIONS)[number]["id"]) => (
  <h2 id={id} className="ah2">
    {SECTIONS.find((s) => s.id === id)!.title}
  </h2>
);

export default function PrivacyPolicyPage() {
  const facts = privacyFacts();
  const email = (
    <a href={mailto} data-track="email_click" data-track-location="privacy">
      {SITE.email}
    </a>
  );

  return (
    <main>
      <JsonLd
        data={graph(
          {
            ...webPageNode(path, title, description),
            dateModified: PRIVACY_UPDATED,
            breadcrumb: { "@id": `${absoluteUrl(path)}#breadcrumb` },
          },
          breadcrumbNode(crumbs),
        )}
      />
      <PageHeader
        crumbs={crumbs}
        eyebrow="Legal"
        title="Privacy Policy"
        lead="What this website collects when you get in touch, why, who helps me process it, and how to ask me to change or delete it."
      >
        <p className="pp-meta mono">
          <span>
            Effective: <time dateTime={PRIVACY_EFFECTIVE}>{longDate(PRIVACY_EFFECTIVE)}</time>
          </span>
          <span>
            Last updated: <time dateTime={PRIVACY_UPDATED}>{longDate(PRIVACY_UPDATED)}</time>
          </span>
        </p>
      </PageHeader>

      <article className="wrap" style={{ paddingTop: 8 }}>
        <div className="prose">
          <nav className="toc pp-toc" aria-labelledby="pp-toc-h">
            <p id="pp-toc-h" className="mono">
              On this page
            </p>
            <ol>
              {SECTIONS.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`}>{s.title}</a>
                </li>
              ))}
            </ol>
          </nav>

          <section aria-labelledby="who">
            {h2("who")}
            <p>
              This website is run by {SITE.name}, an independent developer based in {SITE.location}. When this page says
              &ldquo;I&rdquo; or &ldquo;me&rdquo;, it means me.
            </p>
            <p>You can reach me about this policy or your data at {email}.</p>
          </section>

          <section aria-labelledby="collect">
            {h2("collect")}
            <h3>The Hire and contact form</h3>
            <p>
              When you send the form, I receive your name, your email address, the service you picked and your project
              details. If you fill them in, I also receive your budget range, timeline and company or website.
            </p>
            <p>The form handler adds a few technical details to each message:</p>
            <ul>
              <li>which button opened the form and the page you were on</li>
              <li>the time your message arrived</li>
              <li>the country your request came from, as reported by my hosting provider</li>
              <li>your browser&apos;s user agent (the browser and operating system it reports)</li>
            </ul>
            <p>
              Your IP address is used to limit how many messages can be sent in a short time
              {facts.turnstile ? " and is passed to the Turnstile spam check" : ""}. It is not included in the email I
              receive{facts.supabase ? " or in the backup copy" : ""}.
            </p>
            <p>
              To catch bots, the form also measures how long it took to fill in and includes a hidden field that people
              never see.
            </p>
            <p>
              While you type, the form keeps an unsent draft in your browser&apos;s session storage, so it survives a
              reload. The draft stays on your device, is removed once the message is sent, and is gone when you close the
              tab.
            </p>
            <h3>Email and WhatsApp</h3>
            <p>
              If you email me or message me on WhatsApp, I receive what you send, along with your email address or phone
              number and the name on your account.
            </p>
            <h3>Booking a call</h3>
            <p>
              Calls are arranged through Google Calendar&apos;s booking page. It collects the details you enter there,
              such as your name, email address and the time you choose, and shares the booking with me.
            </p>
          </section>

          <section aria-labelledby="why">
            {h2("why")}
            <p>I use these details to:</p>
            <ul>
              <li>reply to your enquiry</li>
              <li>discuss, plan and deliver the work</li>
              <li>prevent spam and abuse of the form</li>
              <li>keep records of my business</li>
            </ul>
            <p>I do not sell your details or add you to a mailing list.</p>
          </section>

          <section aria-labelledby="processors">
            {h2("processors")}
            <p>These providers process data on my behalf. Each has its own privacy policy:</p>
            <ul>
              {facts.processors.map((p) => (
                <li key={p.name}>
                  <strong>{p.name}</strong> {p.role}{" "}
                  <a href={p.policy} {...external}>
                    {p.name} privacy policy
                  </a>
                </li>
              ))}
            </ul>
            <p>
              The fonts on this site are served from this site itself, and the GitHub activity on the homepage is fetched
              by my server, so your browser does not connect to Google Fonts or GitHub when you view these pages.
            </p>
          </section>

          <section aria-labelledby="cookies">
            {h2("cookies")}
            {facts.analytics === "ga4" ? (
              <p>
                This site uses Google Analytics to understand how many people visit and which pages they view. Google
                Analytics sets cookies in your browser to do this. It also records clicks on contact buttons such as
                the booking button, with the place on the page the button sits, and form submissions with the service you
                picked. It never receives your name, email address or message.
              </p>
            ) : facts.analytics === "plausible" ? (
              <p>
                This site uses Plausible to count visits and page views. Plausible does not use cookies. It also
                records clicks on contact buttons such as the booking button, with the place on the page the button sits, and
                form submissions with the service you picked. It never receives your name, email address or message.
              </p>
            ) : (
              <p>This site does not use analytics and does not set tracking cookies.</p>
            )}
            {facts.analytics !== "ga4" && <p>This site does not set any cookies of its own.</p>}
            <p>
              The only thing it stores in your browser is the unsent form draft described above, in session storage.
            </p>
            <p>
              Google Calendar and WhatsApp open in a new tab and may set their own cookies under their own policies.
            </p>
          </section>

          <section aria-labelledby="retention">
            {h2("retention")}
            <p>
              I keep your details for as long as needed to respond to you and for my business records. You can ask me
              to delete your data at any time.
            </p>
          </section>

          <section aria-labelledby="rights">
            {h2("rights")}
            <p>
              You can ask me to show you the data I hold about you, correct it, delete it, or stop using it. Email me at{" "}
              {email} and I will respond within a reasonable time.
            </p>
          </section>

          <section aria-labelledby="transfers">
            {h2("transfers")}
            <p>
              I work from Pakistan, and the providers listed above may process your data in other countries, including
              countries other than yours.
            </p>
          </section>

          <section aria-labelledby="security">
            {h2("security")}
            <p>
              I take reasonable measures to protect your data: the site is served over HTTPS and the keys for the
              services above stay on the server. No method of sending or storing data over the internet is 100% secure,
              though.
            </p>
          </section>

          <section aria-labelledby="links">
            {h2("links")}
            <p>
              This site links to Upwork, GitHub, LinkedIn, Google and WhatsApp. When you follow those links, their own
              privacy policies apply, not this one.
            </p>
          </section>

          <section aria-labelledby="children">
            {h2("children")}
            <p>This site is not intended for children under 16, and I do not knowingly collect their data.</p>
          </section>

          <section aria-labelledby="changes">
            {h2("changes")}
            <p>
              I may update this page when the site changes. The &ldquo;Last updated&rdquo; date at the top shows the
              latest version.
            </p>
          </section>

          <section aria-labelledby="contact">
            {h2("contact")}
            <p>
              Questions or requests about your data: email {email}. For anything else, see the{" "}
              <Link href="/contact">contact page</Link>.
            </p>
          </section>

          <p className="pp-note">This policy describes how this website works in practice.</p>
        </div>
      </article>
      <div style={{ height: 96 }} />
    </main>
  );
}
