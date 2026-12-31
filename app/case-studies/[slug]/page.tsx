import { notFound } from "next/navigation";
import Cta from "@/components/Cta";
import JsonLd from "@/components/JsonLd";
import { Blocks } from "@/components/Rich";
import ConceptCaseStudy from "@/components/work/ConceptCaseStudy";
import Study from "@/components/work/Study";
import { caseStudies, caseStudyBySlug } from "@/content/case-studies";
import { testimonialForCaseStudy } from "@/content/testimonials";
import { work, workBySlug } from "@/content/work";
import { projectImages, showcase, unlistedImages } from "@/content/work/showcase";
import { breadcrumbNode, graph, ids, webPageNode } from "@/lib/schema";
import { absoluteUrl, buildMetadata } from "@/lib/seo";
import { SHOW_TESTIMONIALS } from "@/lib/site";

export const dynamicParams = false;

/** Client case studies from content/case-studies.ts plus concept projects from content/work. */
export function generateStaticParams() {
  return [...caseStudies.filter((c) => !c.ownRoute), ...work].map((c) => ({ slug: c.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const slug = (await params).slug;
  const path = `/case-studies/${slug}`;
  const c = caseStudyBySlug(slug);
  if (c)
    return buildMetadata({
      title: c.metaTitle,
      description: c.description,
      path,
      type: "article",
      publishedTime: c.datePublished,
      modifiedTime: c.dateModified,
    });
  const w = workBySlug(slug);
  return w ? buildMetadata({ title: w.metaTitle, description: w.metaDescription, path }) : {};
}

export default async function CaseStudyPage({ params }: Props) {
  const slug = (await params).slug;
  const path = `/case-studies/${slug}`;
  const c = caseStudyBySlug(slug);
  const w = c ? undefined : workBySlug(slug);
  if (!c && !w) notFound();
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Case studies", path: "/case-studies" },
    { name: c?.name ?? w!.title, path },
  ];

  if (w)
    return (
      <main>
        <JsonLd
          data={graph(
            { ...webPageNode(path, w.title, w.metaDescription), breadcrumb: { "@id": `${absoluteUrl(path)}#breadcrumb` } },
            {
              "@type": "CreativeWork",
              "@id": `${absoluteUrl(path)}#work`,
              name: w.title,
              description: w.pitch,
              image: absoluteUrl(`${path}/opengraph-image/og`),
              creator: { "@id": ids.person },
              mainEntityOfPage: { "@id": `${absoluteUrl(path)}#webpage` },
              keywords: w.stack.join(", "),
            },
            breadcrumbNode(crumbs),
          )}
        />
        <ConceptCaseStudy study={w} crumbs={crumbs} />
        <Cta location="case-study-cta" strip={false} />
      </main>
    );

  const cs = c!;
  const quote = SHOW_TESTIMONIALS ? testimonialForCaseStudy(cs.slug) : undefined;
  return (
    <main>
      <JsonLd
        data={graph(
          { ...webPageNode(path, cs.h1, cs.description), breadcrumb: { "@id": `${absoluteUrl(path)}#breadcrumb` } },
          {
            "@type": "Article",
            "@id": `${absoluteUrl(path)}#article`,
            headline: cs.h1,
            description: cs.description,
            author: { "@id": ids.person },
            publisher: { "@id": ids.person },
            datePublished: cs.datePublished,
            dateModified: cs.dateModified,
            image: absoluteUrl(`${path}/opengraph-image/og`),
            mainEntityOfPage: { "@id": `${absoluteUrl(path)}#webpage` },
            about: cs.stack,
          },
          breadcrumbNode(crumbs),
        )}
      />

      <Study
        slug={cs.slug}
        crumbs={crumbs}
        title={cs.h1}
        lead={cs.intro}
        image={{ ...projectImages, ...unlistedImages }[cs.slug]}
        link={cs.link && { ...cs.link, name: cs.link.label }}
        facts={[
          { label: "Type", value: cs.kicker.replaceAll(" · ", ", ") },
          { label: "Role", value: showcase.find((p) => p.slug === cs.slug)?.role.replaceAll(" · ", ", ") ?? "" },
          { label: "At a glance", value: cs.headlineFact },
        ]}
        stack={cs.stack}
        services={cs.services}
        sections={[
          ...cs.sections.map((s) => ({ id: s.id, title: s.title, body: <Blocks blocks={s.blocks} /> })),
          {
            id: "testimonial",
            title: "What the client said",
            body: quote && (
              <blockquote>
                <p>{quote.quote}</p>
                <cite>
                  {quote.name}, {quote.role}, {quote.company}
                </cite>
              </blockquote>
            ),
          },
        ]}
      />
      <Cta location="case-study-cta" strip={false} />
    </main>
  );
}
