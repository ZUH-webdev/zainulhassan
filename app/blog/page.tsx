import Link from "next/link";
import PostList from "@/components/blog/PostList";
import Breadcrumbs from "@/components/Breadcrumbs";
import Cta from "@/components/Cta";
import JsonLd from "@/components/JsonLd";
import { posts, readingMinutes, topicOf, TOPICS, type Post } from "@/content/blog";
import { breadcrumbNode, graph, ids, webPageNode } from "@/lib/schema";
import { absoluteUrl, buildMetadata } from "@/lib/seo";
import "@/components/page/page.css";
import "@/components/blog/blog.css";

const path = "/blog";
const title = "Blog: SaaS, AI and Supabase Development";
const description =
  "Practical guides on building SaaS and AI products: MVP scope and cost, Supabase security, RAG chatbots, hiring AI developers and Stripe or Paystack.";
const crumbs = [
  { name: "Home", path: "/" },
  { name: "Blog", path },
];

export const metadata = buildMetadata({ title, description, path });

const fmt = (d: string) =>
  new Date(`${d}T00:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });

const note = (p: Post) => `${fmt(p.datePublished)}, ${readingMinutes(p)} min read`;

/** Blog page, on white: the newest guide large on black, then every guide as a list with topic buttons. */
export default function BlogPage() {
  const [newest] = posts;
  return (
    <main>
      <JsonLd
        data={graph(
          { ...webPageNode(path, title, description, "CollectionPage"), breadcrumb: { "@id": `${absoluteUrl(path)}#breadcrumb` } },
          {
            "@type": "Blog",
            "@id": `${absoluteUrl(path)}#blog`,
            name: "Zain Ul Hassan's blog",
            url: absoluteUrl(path),
            author: { "@id": ids.person },
            blogPost: posts.map((p) => ({
              "@type": "BlogPosting",
              headline: p.title,
              url: absoluteUrl(`/blog/${p.slug}`),
              datePublished: p.datePublished,
              dateModified: p.dateModified,
              author: { "@id": ids.person },
            })),
          },
          breadcrumbNode(crumbs),
        )}
      />
      <div className="pg bl">
        <header className="wrap bl-head">
          <Breadcrumbs items={crumbs} />
          <h1 className="disp">Guides on building SaaS and AI products.</h1>
          <p>
            Practical and first-hand: how to scope and price an MVP, secure Supabase with Row Level Security, build RAG
            chatbots, hire an AI developer and choose between Stripe and Paystack.
          </p>
        </header>

        <section className="wrap" aria-labelledby="newest">
          <Link className="bl-new" href={`/blog/${newest.slug}`}>
            <span className="bl-meta">
              <span>Newest guide</span> <span>{note(newest)}</span>
            </span>
            <h2 id="newest" className="disp">
              {newest.title}
            </h2>
            <span className="bl-foot">
              <span>{newest.description}</span>
              <span className="bl-go">
                Read the guide
                <svg className="pg-ar" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12h13M13 6l6 6-6 6" />
                </svg>
              </span>
            </span>
          </Link>
        </section>

        <section className="wrap bl-all" aria-labelledby="posts">
          <h2 id="posts" className="disp">
            Find what you need.
          </h2>
          <PostList
            topics={TOPICS.map((t) => t.name)}
            items={posts.map((p) => ({ href: `/blog/${p.slug}`, note: note(p), title: p.title, text: p.description, topic: topicOf(p) }))}
          />
        </section>
      </div>

      <Cta location="blog-cta" strip={false} />
    </main>
  );
}
