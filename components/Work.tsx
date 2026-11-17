import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import OrbitStage from "@/components/work/OrbitStage";
import ProjectViewer from "@/components/work/ProjectViewer";
import ShowcaseReveal from "@/components/work/ShowcaseReveal";
import { ownershipLabel, showcase, type ShowcaseProject } from "@/content/work/showcase";
import { external } from "@/lib/site";
import "./work/work.css";

const number = (i: number) => String(i + 1).padStart(2, "0");
const total = number(showcase.length - 1);
const accent = (p: ShowcaseProject) => ({ "--acc": p.accent }) as CSSProperties;

function Arrow() {
  return <svg className="sw-arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14" /></svg>;
}

function ProjectLinks({ project }: { project: ShowcaseProject }) {
  return <div className="sw-links">
    <Link href={project.href} className="sw-cta" data-track="cta_click" data-track-location="home-work"><span>Explore the case study<span className="sr-only">: {project.anchor}</span></span><Arrow /></Link>
    {project.live && <a className="sw-live" href={project.live.href} {...external} data-track="case_study_site_click" data-track-location="home-work">{project.live.label}<Arrow /><span className="sr-only"> (opens in a new tab)</span></a>}
  </div>;
}

/**
 * Every project uses the same composition, mirrored on alternate rows: the screenshot orbits
 * on one side, the story sits on the other. Only the accent colour changes per project.
 */
function Project({ project: p, index }: { project: ShowcaseProject; index: number }) {
  return (
    <article id={`work-${p.slug}`} className="sw-project" style={accent(p)} aria-labelledby={`work-${p.slug}-title`}>
      <header className="sw-project-head sw-reveal">
        <div className="sw-meta">
          <span className="sw-number">{number(index)}<span> / {total}</span></span>
          <span className={`sw-own sw-own-${p.ownership}`}>{ownershipLabel(p.ownership)}</span>
        </div>
        <span className="sw-category">{p.category}</span>
        <h3 id={`work-${p.slug}-title`} className="sw-title"><Link href={p.href}>{p.title}</Link><span className="sw-title-period" aria-hidden="true">.</span></h3>
        <div className="sw-role"><span>Role</span><p>{p.role}</p></div>
      </header>

      <div className="sw-visual sw-reveal">
        <OrbitStage id={`sw-orbit-${p.slug}`} tags={p.tags} flip={index % 2 === 1} numeral={number(index)}>
          <figure className="sw-shot">
            <ProjectViewer image={p.image} title={p.title}>
              <span className="sw-img">
                <Image
                  src={p.image.src}
                  alt={p.image.alt}
                  width={p.image.width}
                  height={p.image.height}
                  sizes="(max-width: 599px) 86vw, (max-width: 1023px) 78vw, 620px"
                  style={{ objectPosition: p.focus }}
                />
              </span>
              <span className="sw-inspect" aria-hidden="true">View full image <Arrow /></span>
            </ProjectViewer>
          </figure>
        </OrbitStage>
      </div>

      <div className="sw-details sw-reveal">
        <p className="sw-desc">{p.description}</p>
        <ul className="sw-facts" aria-label="In the build">{p.facts.map(fact => <li key={fact}>{fact}</li>)}</ul>
        <ul className="sr-only" aria-label="Stack and scope">{p.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
        <ProjectLinks project={p} />
      </div>
    </article>
  );
}

export default function Work() {
  return (
    <ShowcaseReveal>
      <div className="sw-sky" aria-hidden="true" />
      <div className="wrap">
        <header className="sw-intro sw-reveal">
          <div className="sw-intro-top"><span className="sw-kicker">02 / Selected work</span><span className="sw-count">{String(showcase.length).padStart(2, "0")} PROJECTS / CLIENT · OWN · CONCEPT</span></div>
          <h2 id="work-title">Products I&apos;ve imagined,<br /> engineered <em>&amp; shipped.</em></h2>
          <div className="sw-intro-bottom"><p>From AI-powered SaaS platforms to production-ready digital experiences — here&apos;s a closer look at what I&apos;ve been building.</p><span className="sw-scroll-cue" aria-hidden="true">Explore the collection <span>↓</span></span></div>
          <nav className="sw-index" aria-label="Selected projects"><ol>{showcase.map((p, i) => <li key={p.slug} style={accent(p)}><a href={`#work-${p.slug}`}><i aria-hidden="true" /><span>{number(i)}</span>{p.title}</a></li>)}</ol></nav>
        </header>

        <div className="sw-gallery">{showcase.map((project, index) => <Project key={project.slug} project={project} index={index} />)}</div>

        <footer className="sw-outro sw-reveal">
          <div className="sw-outro-orbit" aria-hidden="true"><i /><i /><b /></div>
          <div><span className="sw-kicker">Your next chapter</span><h3>Something worth<br />building together.</h3></div>
          <div><p>Have a product in mind? Let&apos;s give it a place here.</p><Link className="sw-contact" href="/contact" data-track="cta_click" data-track-location="home-work-outro">Start a conversation <Arrow /></Link><Link className="sw-all" href="/case-studies">All case studies <Arrow /></Link></div>
        </footer>
      </div>
    </ShowcaseReveal>
  );
}
