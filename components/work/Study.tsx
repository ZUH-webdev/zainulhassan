import Image from "next/image";
import type { ReactNode } from "react";
import Row from "@/components/blog/Row";
import Breadcrumbs from "@/components/Breadcrumbs";
import HireButton from "@/components/hire/HireButton";
import Contents from "@/components/page/Contents";
import ProjectRow from "@/components/work/ProjectRow";
import { serviceBySlug } from "@/content/services";
import { nextProject, type ProjectImage } from "@/content/work/showcase";
import type { Crumb } from "@/lib/schema";
import { external } from "@/lib/site";
import "@/components/page/page.css";
import "@/components/blog/article.css";
import "@/components/work/study.css";

/** `body` is falsy when the content isn't there yet, which also leaves the section out of the contents list. */
export type StudySection = { id: string; title: string; body: ReactNode };

type Props = {
  slug: string;
  crumbs: Crumb[];
  /** "Name: the rest of the headline". The name is set very large, the rest under it. */
  title: string;
  lead: string;
  /** Small print under the buttons. */
  aside?: ReactNode;
  image?: ProjectImage;
  link?: { label: string; href: string; name: string };
  facts: { label: string; value: string }[];
  stack: string[];
  sections: StudySection[];
  services?: string[];
};

/** The layout every case study shares. Each project only decides which sections it has. */
export default function Study({ slug, crumbs, title, lead, aside, image, link, facts, stack, sections, services = [] }: Props) {
  const source = `case-study-${slug}`;
  const [, name, rest] = title.match(/^([^:]+)(?::\s*(.+))?$/)!;
  const shown = sections.filter((s) => s.body);
  const known = [...facts.filter((f) => f.value), ...(stack.length ? [{ label: "Built with", value: stack.join(", ") }] : [])];

  return (
    <div className="pg ar sy">
      <header className="wrap sy-head">
        <Breadcrumbs items={crumbs} />
        <h1 className="disp">
          {name}
          {rest && (
            <>
              <span className="sr">: </span>
              <span className="sy-sub">{rest}</span>
            </>
          )}
        </h1>
        <div className="sy-open">
          <p>{lead}</p>
          <div>
            <div className="pg-btns">
              <HireButton source={source} className="pg-main" href="/contact" data-track="cta_click" data-track-location={source}>
                Hire me for something similar
              </HireButton>
              {link && (
                <a href={link.href} {...external} aria-label={`${link.name} (opens in a new tab)`} data-track="case_study_site_click" data-track-location={source}>
                  {link.label}
                </a>
              )}
            </div>
            {aside && <p className="sy-aside">{aside}</p>}
          </div>
        </div>
      </header>

      {image && (
        <div className="wrap">
          <div className="sy-shot">
            <Image {...image} alt={image.alt} sizes="(max-width: 1280px) calc(100vw - 40px), 1240px" priority />
          </div>
        </div>
      )}

      {known.length > 0 && (
        <dl className="wrap sy-facts">
          {known.map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      )}

      <div className="wrap ar-body">
        <Contents items={shown.map(({ id, title: t }) => ({ id, title: t }))} />
        <article className="ar-text">
          {shown.map((s) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`}>
              <h2 id={`${s.id}-h`} className="disp">
                {s.title}
              </h2>
              {s.body}
            </section>
          ))}
        </article>
      </div>

      {services.length > 0 && (
        <section className="wrap sy-serv" aria-labelledby="proves">
          <h2 id="proves" className="disp">
            The services this project proves.
          </h2>
          <ul className="bl-list">
            {services.map((s) => {
              const { h1, summary } = serviceBySlug(s)!;
              return (
                <li key={s}>
                  <Row href={`/services/${s}`} note="Service" title={h1.replace(/:.*/, "")} text={summary} />
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section className="wrap sy-next" aria-labelledby="next">
        <h2 id="next" className="disp">
          Next case study.
        </h2>
        <ProjectRow project={nextProject(slug)} level="h3" />
      </section>
    </div>
  );
}

/** Short points side by side, each under its own line. */
export function Points({ items }: { items: { title: string; text: string }[] }) {
  return (
    <div className="sy-points">
      {items.map((i) => (
        <div key={i.title}>
          <h3>{i.title}</h3>
          <p>{i.text}</p>
        </div>
      ))}
    </div>
  );
}

/** A question or problem on the left, and what was done about it on the right. */
export function Pairs({ items }: { items: { title: string; text: string }[] }) {
  return (
    <div className="sy-pairs">
      {items.map((i) => (
        <div key={i.title}>
          <h3>{i.title}</h3>
          <p>{i.text}</p>
        </div>
      ))}
    </div>
  );
}
