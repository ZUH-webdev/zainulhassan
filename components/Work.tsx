import Image from "next/image";
import Link from "next/link";
import ShowcaseReveal from "@/components/work/ShowcaseReveal";
import ProjectViewer from "@/components/work/ProjectViewer";
import { ownershipLabel, showcase, type ShowcaseProject } from "@/content/work/showcase";
import { external } from "@/lib/site";
import "./work/work.css";

const number = (i: number) => String(i + 1).padStart(2, "0");

function Arrow() {
  return <svg className="sw-arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14" /></svg>;
}

function ProjectLinks({ project }: { project: ShowcaseProject }) {
  return <div className="sw-links">
    <Link href={project.href} className="sw-cta" data-track="cta_click" data-track-location="home-work"><span>Explore the case study<span className="sr-only">: {project.anchor}</span></span><Arrow /></Link>
    {project.live && <a className="sw-live" href={project.live.href} {...external} data-track="case_study_site_click" data-track-location="home-work">{project.live.label}<Arrow /><span className="sr-only"> (opens in a new tab)</span></a>}
  </div>;
}

/** Only editorial annotations surround the supplied images; no invented product UI. */
function VisualAnnotation({ project }: { project: ShowcaseProject }) {
  if (project.layout === "split") return <div className="sw-call-note" aria-hidden="true"><span className="sw-wave">{[6, 13, 22, 30, 17, 27, 11, 20, 8].map((height, i) => <i key={i} style={{ height }} />)}</span><span>Missed call<span>↓ AI follow-up ↓ Appointment</span></span></div>;
  if (project.layout === "scan") return <div className="sw-scan-caption" aria-hidden="true"><span>ACCESS / POLICIES / ENDPOINTS</span><span>SECURITY CONCEPT — INTERFACE STUDY</span></div>;
  if (project.layout === "signal") return <div className="sw-signal-caption" aria-hidden="true"><span>Feedback</span><i /><span>Understanding</span><i /><span>Product direction</span></div>;
  if (project.layout === "editorial") return <div className="sw-language-caption" aria-hidden="true"><span>One experience. Three languages.</span><span>SQ / EN / DE</span></div>;
  return null;
}

function Project({ project: p, index }: { project: ShowcaseProject; index: number }) {
  const isWide = ["stage", "editorial", "scan"].includes(p.layout);
  const sizes = isWide
    ? "(max-width: 1359px) calc(100vw - 48px), 1312px"
    : p.layout === "overlay"
      ? "(max-width: 1023px) calc(100vw - 48px), (max-width: 1359px) 83vw, 1094px"
      : "(max-width: 1023px) calc(100vw - 48px), (max-width: 1359px) 74vw, 976px";
  return (
    <article id={`work-${p.slug}`} className={`sw-project sw-${p.layout}`} aria-labelledby={`work-${p.slug}-title`}>
      <header className="sw-project-head sw-reveal">
        <div className="sw-meta"><span className="sw-number">{number(index)} /</span><span>{p.category}</span><span className={`sw-own sw-own-${p.ownership}`}>{ownershipLabel(p.ownership)}</span></div>
        <h3 id={`work-${p.slug}-title`} className="sw-title"><Link href={p.href}>{p.title}</Link><span className="sw-title-period" aria-hidden="true">.</span></h3>
        <div className="sw-role"><span>MY ROLE</span><p>{p.role}</p></div>
      </header>

      <div className="sw-visual sw-reveal">
        <VisualAnnotation project={p} />
        <figure className="sw-shot">
          <ProjectViewer image={p.image} title={p.title}>
            <span className="sw-img" style={{ aspectRatio: `${p.image.width} / ${p.image.height}` }}>
              <Image src={p.image.src} alt={p.image.alt} width={p.image.width} height={p.image.height} sizes={sizes} quality={85} />
            </span>
            <span className="sw-inspect" aria-hidden="true">Inspect the image <Arrow /></span>
          </ProjectViewer>
          <figcaption><span>{number(index)} / {p.title}</span><span>View image in full <span aria-hidden="true">↗</span></span></figcaption>
        </figure>
      </div>

      <div className="sw-details sw-reveal">
        <div className="sw-summary"><p className="sw-desc">{p.description}</p><ProjectLinks project={p} /></div>
        <div className="sw-build"><span className="sw-detail-label">{p.layout === "editorial" ? "Experience" : "Built with"}</span><ul className="sw-tags">{p.tags.map(tag => <li key={tag}>{tag}</li>)}</ul></div>
        <div className="sw-highlights"><span className="sw-detail-label">In the build</span><ul className="sw-facts">{p.facts.map(fact => <li key={fact}>{fact}</li>)}</ul></div>
      </div>
    </article>
  );
}

export default function Work() {
  return (
    <ShowcaseReveal>
      <div className="wrap">
        <header className="sw-intro sw-reveal">
          <div className="sw-intro-top"><span className="sw-kicker">02 / Selected work</span><span className="sw-count">{String(showcase.length).padStart(2, "0")} PROJECTS / CLIENT · OWN · CONCEPT</span></div>
          <h2 id="work-title">Products I&apos;ve imagined,<br /> engineered <em>&amp; shipped.</em></h2>
          <div className="sw-intro-bottom"><p>From AI-powered SaaS platforms to production-ready digital experiences — here&apos;s a closer look at what I&apos;ve been building.</p><span className="sw-scroll-cue" aria-hidden="true">Explore the collection <span>↓</span></span></div>
          <nav className="sw-index" aria-label="Selected projects"><ol>{showcase.map((p, i) => <li key={p.slug}><a href={`#work-${p.slug}`}><span>{number(i)}</span>{p.title}</a></li>)}</ol></nav>
        </header>

        <div className="sw-gallery">{showcase.map((project, index) => <Project key={project.slug} project={project} index={index} />)}</div>

        <footer className="sw-outro sw-reveal"><div><span className="sw-kicker">Your next chapter</span><h3>Something worth<br />building together.</h3></div><div><p>Have a product in mind? Let&apos;s give it a place here.</p><Link className="sw-contact" href="/contact" data-track="cta_click" data-track-location="home-work-outro">Start a conversation <Arrow /></Link><Link className="sw-all" href="/case-studies">All case studies <Arrow /></Link></div></footer>
      </div>
    </ShowcaseReveal>
  );
}
