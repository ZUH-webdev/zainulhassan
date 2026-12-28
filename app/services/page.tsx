import Link from "next/link";
import Cta from "@/components/Cta";
import JsonLd from "@/components/JsonLd";
import ServiceHead from "@/components/services/ServiceHead";
import { AREA_NOTE, serviceBySlug, services } from "@/content/services";
import { breadcrumbNode, graph, ids, webPageNode } from "@/lib/schema";
import { absoluteUrl, buildMetadata } from "@/lib/seo";

const path = "/services";
const title = "Hire a Developer for SaaS and AI Builds";
const description =
  "Services for SaaS and AI products: MVPs, AI features and chatbots, Next.js and Supabase builds, RLS security audits and Stripe or Paystack billing.";
const crumbs = [
  { name: "Home", path: "/" },
  { name: "Services", path },
];

/** What a client wants done, and the services that do it. Every service appears once. */
const GROUPS = [
  { id: "build", title: "Build a product.", slugs: ["saas-mvp-development", "full-stack-developer", "nextjs-developer"] },
  { id: "ai", title: "Add AI to it.", slugs: ["ai-developer", "ai-chatbot-development"] },
  { id: "secure", title: "Secure it and get paid.", slugs: ["supabase-developer", "payments-integration"] },
];

export const metadata = buildMetadata({ title, description, path });

export default function ServicesPage() {
  return (
    <main>
      <JsonLd
        data={graph(
          { ...webPageNode(path, title, description, "CollectionPage"), breadcrumb: { "@id": `${absoluteUrl(path)}#breadcrumb` } },
          breadcrumbNode(crumbs),
          {
            "@type": "ItemList",
            "@id": `${absoluteUrl(path)}#services`,
            itemListElement: services.map((s, i) => ({
              "@type": "ListItem",
              position: i + 1,
              item: {
                "@type": "Service",
                name: s.name,
                serviceType: s.serviceType,
                url: absoluteUrl(`/services/${s.slug}`),
                provider: { "@id": ids.person },
              },
            })),
          },
        )}
      />
      <div className="pg">
        <ServiceHead
          crumbs={crumbs}
          title="Hire a Developer for SaaS and AI Products"
          lead="I build and secure SaaS and AI products as a senior full stack developer: MVPs, AI features and chatbots, Next.js and Supabase builds, Row Level Security audits and Stripe or Paystack billing. Pick the service closest to what you need, or tell me about your project."
          source="services-hub"
        />

        {GROUPS.map((g) => (
          <section key={g.id} className="wrap sp-group" aria-labelledby={g.id}>
            <h2 id={g.id} className="disp">
              {g.title}
            </h2>
            <ul>
              {g.slugs.map((slug) => {
                const s = serviceBySlug(slug)!;
                return (
                  <li key={slug}>
                    <Link className="sp-card" href={`/services/${slug}`}>
                      <h3 className="disp">{s.name}</h3>
                      <svg className="pg-ar" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M5 12h13M13 6l6 6-6 6" />
                      </svg>
                      <p>{s.summary}</p>
                      <span className="sp-in">Includes: {s.deliverables.slice(0, 3).map((d) => d.title).join(", ")}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}

        <section className="wrap sp-where" aria-labelledby="where">
          <h2 id="where" className="disp">
            Serving clients in Africa, the US and the MENA region.
          </h2>
          <p>{AREA_NOTE}</p>
        </section>
      </div>
      <Cta location="services-hub-cta" strip={false} />
    </main>
  );
}
