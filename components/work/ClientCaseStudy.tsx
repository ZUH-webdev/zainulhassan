import Study, { Pairs, Points } from "@/components/work/Study";
import { unlistedImages } from "@/content/work/showcase";
import type { ClientCaseStudy as Client } from "@/content/work/types";
import type { Crumb } from "@/lib/schema";

/** Client sites with their own route (/case-studies/flutron). Empty fields hide themselves. */
export default function ClientCaseStudy({ study: s, crumbs }: { study: Client; crumbs: Crumb[] }) {
  const results = s.results.filter((r) => r.value);
  return (
    <Study
      slug={s.slug}
      crumbs={crumbs}
      title={s.title}
      lead={s.summary}
      image={unlistedImages[s.slug as keyof typeof unlistedImages]}
      link={{ label: "Visit the live site", href: s.siteUrl, name: `Visit the live site of ${s.client}` }}
      facts={[
        { label: "Client", value: s.client },
        { label: "Role", value: s.role },
        { label: "Timeline", value: s.timeline },
      ]}
      stack={s.stack}
      sections={[
        { id: "challenge", title: "The challenge", body: s.challenge && <p>{s.challenge}</p> },
        {
          id: "built",
          title: "What I built",
          body: s.features.length > 0 && <Points items={s.features.map((f) => ({ title: f.title, text: [f.body, f.detail].filter(Boolean).join(" ") }))} />,
        },
        {
          id: "process",
          title: "How the booking flow works",
          body: s.process.steps.length > 0 && (
            <>
              {s.process.intro && <p>{s.process.intro}</p>}
              <div className="sy-steps">
                <ol>
                  {s.process.steps.map((st) => (
                    <li key={st.title}>
                      <h3>{st.title}</h3>
                      <p>{st.body}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </>
          ),
        },
        { id: "decisions", title: "Technical decisions", body: s.decisions.length > 0 && <Pairs items={s.decisions.map((d) => ({ title: d.title, text: d.why }))} /> },
        { id: "results", title: "Results", body: results.length > 0 && <Points items={results.map((r) => ({ title: r.value, text: r.label }))} /> },
      ]}
    />
  );
}
