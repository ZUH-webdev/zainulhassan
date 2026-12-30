import Breadcrumbs from "@/components/Breadcrumbs";
import Cta from "@/components/Cta";
import JsonLd from "@/components/JsonLd";
import ProjectRow from "@/components/work/ProjectRow";
import { showcase } from "@/content/work/showcase";
import { breadcrumbNode, graph, webPageNode } from "@/lib/schema";
import { absoluteUrl, buildMetadata } from "@/lib/seo";
import "@/components/page/page.css";

const path = "/case-studies";
const title = "Case Studies: SaaS and AI Projects Shipped";
const description =
  "SaaS and AI case studies: two CRM platforms, 80 free browser tools, an AI missed-call assistant and two concept products for security and feedback.";
const crumbs = [
  { name: "Home", path: "/" },
  { name: "Case studies", path },
];

export const metadata = buildMetadata({ title, description, path });

export default function CaseStudiesPage() {
  return (
    <main>
      <JsonLd
        data={graph(
          { ...webPageNode(path, title, description, "CollectionPage"), breadcrumb: { "@id": `${absoluteUrl(path)}#breadcrumb` } },
          breadcrumbNode(crumbs),
          {
            "@type": "ItemList",
            "@id": `${absoluteUrl(path)}#case-studies`,
            itemListElement: showcase.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.title, url: absoluteUrl(p.href) })),
          },
        )}
      />
      <div className="pg">
        <header className="wrap wp-head">
          <Breadcrumbs items={crumbs} />
          <h1 className="disp">Case Studies: SaaS and AI Products I Built and Shipped</h1>
          <p>
            Kova, LeadsMind, MyLiveTools and Velocity are real products I built and shipped. Sentinel and Pulse are concept projects that show how I approach
            a product from scratch. Each case study covers the problem, the features and the technical decisions.
          </p>
        </header>
        <ul className="wrap wp-list">
          {showcase.map((p, i) => (
            <li key={p.slug}>
              <ProjectRow project={p} priority={i === 0} />
            </li>
          ))}
        </ul>
      </div>
      <Cta location="case-study-cta" strip={false} />
    </main>
  );
}
