import Study, { Pairs, Points } from "@/components/work/Study";
import { projectImages } from "@/content/work/showcase";
import type { CaseStudy } from "@/content/work/types";
import type { Crumb } from "@/lib/schema";

/** Concept projects (Pulse, Sentinel). Empty strings and arrays hide their section. */
export default function ConceptCaseStudy({ study: w, crumbs }: { study: CaseStudy; crumbs: Crumb[] }) {
  return (
    <Study
      slug={w.slug}
      crumbs={crumbs}
      title={w.title}
      lead={w.pitch}
      image={projectImages[w.slug as keyof typeof projectImages]}
      link={w.demoUrl ? { label: "View the live demo", href: w.demoUrl, name: `View the live ${w.title} demo` } : undefined}
      facts={[
        { label: "Type", value: w.badge },
        { label: "Role", value: w.role },
        { label: "Timeline", value: w.timeline },
      ]}
      stack={w.stack}
      services={w.services}
      sections={[
        { id: "problem", title: "The problem", body: w.problem && <p>{w.problem}</p> },
        { id: "features", title: "Key features", body: w.features.length > 0 && <Points items={w.features.map((f) => ({ title: f.title, text: f.description }))} /> },
        { id: "architecture", title: "Architecture", body: w.architecture && <p>{w.architecture}</p> },
        { id: "decisions", title: "Technical decisions", body: w.decisions.length > 0 && <Pairs items={w.decisions.map((d) => ({ title: d.title, text: d.why }))} /> },
        {
          id: "challenges",
          title: "Challenges and solutions",
          body: w.challenges.length > 0 && <Pairs items={w.challenges.map((c) => ({ title: c.challenge, text: c.solution }))} />,
        },
        {
          id: "roadmap",
          title: "What comes next",
          body: w.roadmap.length > 0 && (
            <ul>
              {w.roadmap.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          ),
        },
      ]}
    />
  );
}
