import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment } from "react";
import Row from "@/components/blog/Row";
import Cta from "@/components/Cta";
import Faq from "@/components/Faq";
import JsonLd from "@/components/JsonLd";
import ServiceHead from "@/components/services/ServiceHead";
import ProjectRow from "@/components/work/ProjectRow";
import { caseStudyCard } from "@/content/case-studies";
import { postBySlug } from "@/content/blog";
import { serviceBySlug, services } from "@/content/services";
import { showcase } from "@/content/work/showcase";
import { AREA_SERVED, breadcrumbNode, faqNode, graph, ids, webPageNode } from "@/lib/schema";
import { absoluteUrl, buildMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const s = serviceBySlug((await params).slug);
  if (!s) return {};
  return buildMetadata({ title: s.metaTitle, description: s.description, path: `/services/${s.slug}` });
}

/** Every heading and paragraph comes from the service's own content, so no two service pages share copy. */
export default async function ServicePage({ params }: Props) {
  const s = serviceBySlug((await params).slug);
  if (!s) notFound();
  const path = `/services/${s.slug}`;
  // The first listed project gets its screenshot; anything else is one line under it.
  const lead = s.work.map((w) => showcase.find((p) => p.slug === w.slug)).find(Boolean);
  const others = s.work.filter((w) => w.slug !== lead?.slug);
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Services", path: "/services" },
    { name: s.name, path },
  ];

  return (
    <main>
      <JsonLd
        data={graph(
          { ...webPageNode(path, s.h1, s.description), breadcrumb: { "@id": `${absoluteUrl(path)}#breadcrumb` } },
          {
            "@type": "Service",
            "@id": `${absoluteUrl(path)}#service`,
            name: s.h1,
            serviceType: s.serviceType,
            description: s.intro,
            url: absoluteUrl(path),
            provider: { "@id": ids.person },
            areaServed: AREA_SERVED,
          },
          faqNode(path, s.faqs),
          breadcrumbNode(crumbs),
        )}
      />

      <div className="pg">
        <ServiceHead crumbs={crumbs} title={s.h1} lead={s.intro} source="service-page" />

        <section className="wrap sp-for" aria-labelledby="audience">
          <h2 id="audience" className="disp">
            {s.audienceTitle}
          </h2>
          <div>
            {s.audience.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </section>

        <section className="wrap" aria-labelledby="deliverables">
          <div className="sp-get">
            <h2 id="deliverables" className="disp">
              {s.deliverTitle}
            </h2>
            <ul data-n={s.deliverables.length}>
              {s.deliverables.map((d) => (
                <li key={d.title}>
                  <h3>{d.title}</h3>
                  <p>{d.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="wrap sp-how" aria-labelledby="how-i-work">
          <h2 id="how-i-work" className="disp">
            {s.processTitle}
          </h2>
          <ol>
            {s.process.map((p) => (
              <li key={p.title}>
                <h3>{p.title}</h3>
                <p>{p.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="wrap sp-with" aria-labelledby="stack">
          <h2 id="stack" className="disp">
            {s.stackTitle}
          </h2>
          <ul>
            {s.stack.map((t) => (
              <li key={t.name}>
                <strong>{t.name}</strong> <span>{t.why}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="wrap sp-work" aria-labelledby="related-work">
          <h2 id="related-work" className="disp">
            {s.workTitle}
          </h2>
          {lead && <ProjectRow project={lead} level="h3" text={s.work.find((w) => w.slug === lead.slug)!.fact} />}
          {others.length > 0 && (
            <ul className="bl-list">
              {others.map((w) => (
                <li key={w.slug}>
                  <Row href={`/case-studies/${w.slug}`} note="Case study" title={caseStudyCard(w.slug)!.name} text={w.fact} />
                </li>
              ))}
            </ul>
          )}
          {s.workLink && (
            <p className="sp-more relwork">
              Related work: <Link href={s.workLink.href}>{s.workLink.label}</Link>
            </p>
          )}
        </section>

        <Faq items={s.faqs} title={s.faqTitle} />

        <section className="wrap sp-next" aria-labelledby="related-services">
          <h2 id="related-services" className="disp">
            {s.relatedTitle}
          </h2>
          <ul className="bl-list">
            {[
              ...s.related.map((r) => ({ href: `/services/${r.slug}`, note: "Service", title: r.anchor, text: r.text })),
              ...s.posts.map((slug) => {
                const p = postBySlug(slug)!;
                return { href: `/blog/${p.slug}`, note: "Guide", title: p.title, text: p.description };
              }),
            ].map((r) => (
              <li key={r.href}>
                <Row {...r} />
              </li>
            ))}
          </ul>
          {s.readingLinks?.length ? (
            <p className="sp-more relwork">
              Related reading:{" "}
              {s.readingLinks.map((l, i) => (
                <Fragment key={l.href}>
                  {i > 0 && ", and "}
                  <Link href={l.href}>{l.label}</Link>
                </Fragment>
              ))}
            </p>
          ) : null}
        </section>
      </div>

      <Cta location="service-page-cta" strip={false} title={s.cta} text={s.ctaText} />
    </main>
  );
}
