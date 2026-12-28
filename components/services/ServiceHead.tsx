import Breadcrumbs from "@/components/Breadcrumbs";
import HireButton from "@/components/hire/HireButton";
import type { Crumb } from "@/lib/schema";
import { external, SITE, TRUST } from "@/lib/site";
import "@/components/page/page.css";
import "./service-pages.css";

/** Opening of /services and of each service: headline, who it is for, two ways to start. */
export default function ServiceHead({ crumbs, title, lead, source }: { crumbs: Crumb[]; title: string; lead: string; source: string }) {
  return (
    <header className="wrap sp-head">
      <Breadcrumbs items={crumbs} />
      <h1 className="disp">{title}</h1>
      <div className="sp-open">
        <p>{lead}</p>
        <div>
          <div className="pg-btns">
            <HireButton source={source} className="pg-main" href="/contact" data-track="cta_click" data-track-location={source}>
              Start a project
            </HireButton>
            <a href={SITE.upwork} {...external} aria-label="Hire me on Upwork (opens in a new tab)" data-track="upwork_click" data-track-location={source}>
              Hire me on Upwork
            </a>
          </div>
          <ul aria-label="Track record">
            {TRUST.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      </div>
    </header>
  );
}
