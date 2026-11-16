import Image from "next/image";
import Link from "next/link";
import { PHOTO, external, SITE } from "@/lib/site";
import AboutReveal from "./about/AboutReveal";
import "./about/about-feature.css";

function Arrow() {
  return <svg className="abx-arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14" /></svg>;
}

function UpworkJourney() {
  return (
    <div className="abx-journey abx-reveal">
      <div className="abx-journey-header"><h3>Built on trust.</h3><a href={SITE.upwork} {...external} className="abx-link" data-track="upwork_click" data-track-location="about" aria-label="View my Upwork journey (opens in a new tab)">The journey on Upwork <Arrow /></a></div>
      <ol className="abx-progression" aria-label="My Upwork journey">
        <li><span className="abx-meta">The starting point</span><strong>Rising Talent</strong></li>
        <li><span className="abx-meta">The progression</span><strong>Top Rated</strong></li>
        <li><span className="abx-meta">The standard I maintain</span><strong>100% <span>Job Success</span></strong></li>
      </ol>
    </div>
  );
}

export default function About() {
  return (
    <AboutReveal>
      <div className="wrap">
        <header className="abx-header abx-reveal">
          <div className="abx-topline"><span className="abx-eyebrow">06 / About</span><span className="abx-meta">The person behind the products</span></div>
          <h2 id="about-heading">Behind every product,<br /> there&apos;s a <span>builder.</span></h2>
        </header>

        <div className="abx-editorial">
          <figure className="abx-portrait abx-reveal">
            <div className="abx-image-frame">
              <Image src={PHOTO.src} alt="Zain Ul Hassan, Senior Full Stack Developer and AI SaaS Engineer" fill sizes="(max-width: 767px) calc(100vw - 40px), (max-width: 1199px) 56vw, 640px" className="abx-image" />
            </div>
            <figcaption><span>Zain Ul Hassan</span><span>Full stack / AI SaaS</span></figcaption>
          </figure>

          <div className="abx-identity abx-reveal">
            <span className="abx-meta abx-hello">Hi, I&apos;m</span>
            <h3>Zain<br />Ul Hassan<span>.</span></h3>
            <p className="abx-role">Senior Full Stack Developer<br /><span>AI SaaS Engineer</span></p>
            <dl className="abx-details">
              <div><dt>Based in</dt><dd>Pakistan</dd></div>
              <div><dt>Working with</dt><dd>Founders &amp; teams<br />Africa · US · MENA</dd></div>
            </dl>
            <div className="abx-principle"><span className="abx-meta">A simple promise</span><p>Say what I will deliver.<br />Then deliver it.</p></div>
          </div>
        </div>

        <div className="abx-story abx-reveal">
          <div className="abx-story-lead"><span className="abx-meta">From interfaces to entire products</span><h3>I started with the front end.<br />I kept following the product.</h3></div>
          <div className="abx-story-copy">
            <p>What began with interfaces grew into the systems behind them: multi-tenant architecture, AI integrations and payments. Today, I build SaaS with Next.js, Supabase and the OpenAI and Claude APIs, working with founders and teams across Africa, the US and MENA.</p>
            <p>Client work like <Link className="abx-inline" href="/case-studies/leadsmind">LeadsMind</Link> sits alongside products of my own, including <Link className="abx-inline" href="/case-studies/velocity">Velocity</Link>, which I co-founded. Both keep me close to the same question: how does this become something people can actually use?</p>
          </div>
        </div>

        <UpworkJourney />

        <footer className="abx-footer abx-reveal">
          <div><span className="abx-meta">Still learning. Still building.</span><p>I&apos;m finishing a BS in Software Engineering<br className="abx-desktop-break" /> and sharing what I learn as I build.</p></div>
          <div className="abx-social"><a href={SITE.linkedin} {...external} className="abx-link abx-link-lime" data-track="linkedin_click" data-track-location="about" aria-label="Follow my development journey on LinkedIn (opens in a new tab)">Follow the build on LinkedIn <Arrow /></a>{SITE.youtube && <a href={SITE.youtube} {...external} className="abx-link" aria-label="YouTube (opens in a new tab)">Watch on YouTube <Arrow /></a>}</div>
        </footer>
      </div>
    </AboutReveal>
  );
}
