import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import AuthorBox from "@/components/AuthorBox";
import Row from "@/components/blog/Row";
import Breadcrumbs from "@/components/Breadcrumbs";
import Cta from "@/components/Cta";
import JsonLd from "@/components/JsonLd";
import Contents from "@/components/page/Contents";
import { Blocks, Inline } from "@/components/Rich";
import { postBySlug, posts, readingMinutes } from "@/content/blog";
import { caseStudyCard } from "@/content/case-studies";
import { serviceBySlug } from "@/content/services";
import { breadcrumbNode, faqNode, graph, ids, webPageNode } from "@/lib/schema";
import { absoluteUrl, buildMetadata } from "@/lib/seo";
import { external, PHOTO, SITE, sameAs } from "@/lib/site";
import "@/components/page/page.css";
import "@/components/blog/article.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const p = postBySlug((await params).slug);
  if (!p) return {};
  return buildMetadata({
    title: p.metaTitle,
    absoluteTitle: p.fullTitle,
    description: p.description,
    path: `/blog/${p.slug}`,
    type: "article",
    publishedTime: p.datePublished,
    modifiedTime: p.dateModified,
  });
}

const fmt = (d: string) =>
  new Date(`${d}T00:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });

/** "11 November 2026" style, for the sources "Last checked" line. */
const fmtChecked = (d: string) =>
  new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });

export default async function PostPage({ params }: Props) {
  const p = postBySlug((await params).slug);
  if (!p) notFound();
  const path = `/blog/${p.slug}`;
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog" },
    { name: p.title, path },
  ];
  const service = serviceBySlug(p.service)!;
  const work = caseStudyCard(p.caseStudy)!;
  const minutes = readingMinutes(p);
  const faqs = p.faqs ?? [];
  const toc = [...p.sections.map((s) => ({ id: s.id, title: s.title })), ...(faqs.length ? [{ id: "faq", title: "Common questions" }] : [])];

  return (
    <main>
      <JsonLd
        data={graph(
          { ...webPageNode(path, p.title, p.description), breadcrumb: { "@id": `${absoluteUrl(path)}#breadcrumb` } },
          {
            "@type": "BlogPosting",
            "@id": `${absoluteUrl(path)}#article`,
            headline: p.title,
            description: p.description,
            datePublished: p.datePublished,
            dateModified: p.dateModified,
            author: { "@type": "Person", "@id": ids.person, name: SITE.name, url: absoluteUrl("/about"), sameAs },
            publisher: { "@id": ids.person },
            image: absoluteUrl(`${path}/opengraph-image/og`),
            mainEntityOfPage: { "@id": `${absoluteUrl(path)}#webpage` },
            keywords: p.keyword,
            timeRequired: `PT${minutes}M`,
            inLanguage: "en",
          },
          ...(faqs.length ? [faqNode(path, faqs)] : []),
          breadcrumbNode(crumbs),
        )}
      />

      <div className="pg ar">
        <header className="wrap ar-head">
          <Breadcrumbs items={crumbs} />
          <h1 className="disp">{p.title}</h1>
          <div className="ar-by">
            <Image src={PHOTO.src} alt="" width={104} height={104} sizes="52px" />
            <p>
              <Link href="/about">{SITE.name}</Link>
              <span>
                Published <time dateTime={p.datePublished}>{fmt(p.datePublished)}</time>
              </span>
              {p.dateModified !== p.datePublished && (
                <span>
                  Updated <time dateTime={p.dateModified}>{fmt(p.dateModified)}</time>
                </span>
              )}
              <span>{minutes} min read</span>
            </p>
          </div>
        </header>

        <div className="wrap ar-body">
          <Contents items={toc} />
          <article className="ar-text">
            <p className="ar-answer">{p.intro}</p>

            {p.takeaways && (
              <aside className="ar-keys" aria-labelledby="keys-h">
                <h2 id="keys-h" className="disp">
                  Key takeaways
                </h2>
                <ul>
                  {p.takeaways.map((t) => (
                    <li key={t}>
                      <Inline text={t} />
                    </li>
                  ))}
                </ul>
              </aside>
            )}

            {p.sections.map((s) => (
              <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`}>
                <h2 id={`${s.id}-h`} className="disp">
                  {s.title}
                </h2>
                <Blocks blocks={s.blocks} />
              </section>
            ))}

            {faqs.length > 0 && (
              <section id="faq" aria-labelledby="faq-h">
                <h2 id="faq-h" className="disp">
                  Common questions
                </h2>
                <div className="ar-faq">
                  {faqs.map((f) => (
                    <div key={f.q}>
                      <h3>{f.q}</h3>
                      <p>{f.a}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {p.sources.length > 0 && (
              <section className="ar-src" aria-labelledby="sources-h">
                <h2 id="sources-h" className="disp">
                  Sources
                </h2>
                <ul>
                  {p.sources.map((src) => (
                    <li key={src.href}>
                      <a href={src.href} {...external}>
                        {src.label}
                      </a>
                    </li>
                  ))}
                </ul>
                {p.sourcesChecked && (
                  <p>
                    Last checked: <time dateTime={p.sourcesChecked}>{fmtChecked(p.sourcesChecked)}</time>
                  </p>
                )}
              </section>
            )}

            <AuthorBox />
          </article>
        </div>

        <section className="wrap ar-next" aria-labelledby="next">
          <h2 id="next" className="disp">
            Keep reading.
          </h2>
          <ul className="bl-list">
            {[
              ...p.related.map((slug) => {
                const r = postBySlug(slug)!;
                return { href: `/blog/${r.slug}`, note: "Guide", title: r.title, text: r.description };
              }),
              { href: `/case-studies/${work.slug}`, note: "Case study", title: work.name, text: work.summary },
              { href: `/services/${service.slug}`, note: "Service", title: service.h1.replace(/:.*/, ""), text: service.summary },
            ].map((r) => (
              <li key={r.href}>
                <Row {...r} />
              </li>
            ))}
          </ul>
        </section>
      </div>

      <Cta location="blog-post-cta" strip={false} title={p.cta?.title} text={p.cta?.text} />
    </main>
  );
}
