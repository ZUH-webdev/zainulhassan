import Image from "next/image";
import Link from "next/link";
import { HEADSHOT, external, SITE } from "@/lib/site";
import "./about/about.css";

const FACTS = [
  { label: "Based in", value: "Pakistan" },
  { label: "Working with", value: "Founders and teams across Africa, the US and the MENA region" },
  { label: "On Upwork", value: "Started as Rising Talent, now Top Rated" },
  { label: "Studying", value: "Finishing a BS in Software Engineering" },
];

/** Homepage About: the portrait stays in view while the story scrolls past. Motion is CSS only (about.css). */
export default function About() {
  return (
    <section id="about" className="ab" aria-labelledby="about-heading">
      <div className="wrap">
        <h2 id="about-heading" className="disp">
          Behind every product, there&apos;s a builder.
        </h2>
        <div className="ab-grid">
          <figure className="ab-photo">
            <div>
              <Image src={HEADSHOT.src} width={HEADSHOT.width} height={HEADSHOT.height} alt="Zain Ul Hassan, Senior Full Stack Developer and AI SaaS Engineer" sizes="(max-width: 767px) calc(100vw - 40px), 520px" />
            </div>
            <figcaption>
              <strong>{SITE.name}</strong>
              <span>{SITE.jobTitle}, AI SaaS Engineer</span>
            </figcaption>
          </figure>

          <div className="ab-story">
            <h3 className="disp">I started with the front end. I kept following the product.</h3>
            <p>
              What began with interfaces grew into the systems behind them: multi-tenant architecture, AI integrations and payments.
              Today I build SaaS with Next.js, Supabase and the OpenAI and Claude APIs.
            </p>
            <p>
              Client work like <Link href="/case-studies/leadsmind">LeadsMind</Link> sits alongside products of my own, including{" "}
              <Link href="/case-studies/velocity">Velocity</Link>, which I co-founded. Both keep me close to the same question: how does
              this become something people can actually use?
            </p>
            <dl>
              {FACTS.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
            <p className="ab-promise disp">Say what I will deliver. Then deliver it.</p>
            <div className="ab-links">
              <Link className="ab-main" href="/about" data-track="cta_click" data-track-location="home-about">
                More about me
              </Link>
              <a href={SITE.linkedin} {...external} data-track="linkedin_click" data-track-location="about">
                Follow me on LinkedIn
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              {SITE.youtube && (
                <a href={SITE.youtube} {...external}>
                  Watch on YouTube
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
