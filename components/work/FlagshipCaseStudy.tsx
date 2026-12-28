import { existsSync } from "node:fs";
import { join } from "node:path";
import Image from "next/image";
import { Inline } from "@/components/Rich";
import Gallery from "@/components/work/Gallery";
import Study, { Pairs, Points } from "@/components/work/Study";
import { caseStudyBySlug } from "@/content/case-studies";
import { projectImages } from "@/content/work/showcase";
import type { CaseStudy } from "@/content/work/types";
import type { Crumb } from "@/lib/schema";
import { external } from "@/lib/site";

/** Screenshots are added by hand; until a file exists in /public it is left off the page instead of rendering broken. */
const onDisk = (src: string) => !!src && existsSync(join(process.cwd(), "public", src));

const SIZES = "(max-width: 767px) calc(100vw - 40px), 760px";

/** How the parts connect: the app, its API routes, then Supabase and the outside services. */
function SystemDiagram() {
  return (
    <div className="sy-sys">
      <div>
        <strong>Next.js app</strong>
        <span>App Router, TypeScript, Tailwind CSS, Craft.js</span>
      </div>
      <i aria-hidden="true" />
      <div>
        <strong>API routes and webhooks</strong>
        <span>Server logic, webhook receivers, scheduled publishing</span>
      </div>
      <div className="sy-fork">
        <div className="sy-db">
          <strong>Supabase</strong>
          <ul>
            {["Postgres with RLS", "Auth", "Edge Functions", "pgvector"].map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
        <div>
          <strong>Integrations</strong>
          <ul>
            {["Meta Graph API", "WhatsApp Business API", "Social network APIs", "Paystack", "OpenAI API"].map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/** LeadsMind: the shared layout plus modules, the assistant, security, a system diagram and questions. Empty fields hide themselves. */
export default function FlagshipCaseStudy({ study: s, crumbs }: { study: CaseStudy; crumbs: Crumb[] }) {
  const name = s.title.replace(/:.*/, "");
  const modules = (s.modules ?? []).filter((m) => m.summary);
  const gallery = (s.gallery ?? []).filter((g) => onDisk(g.src));
  const { assistant, security = [], results = [], faqs = [] } = s;
  /** Closing paragraph for a section, when the content provides one. */
  const note = (id: string) =>
    s.notes?.[id] && (
      <p>
        <Inline text={s.notes[id]!} />
      </p>
    );
  const ticks = (items: string[], one = false) => (
    <div className={`sy-ticks${one ? " sy-one" : ""}`}>
      <ul>
        {items.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </div>
  );

  return (
    <Study
      slug={s.slug}
      crumbs={crumbs}
      title={s.title}
      lead={s.pitch}
      aside={
        s.officialSite && (
          <>
            This is an independent developer case study. For the product itself, visit{" "}
            <a href={s.officialSite.href} {...external}>
              {s.officialSite.label}
            </a>
            .
          </>
        )
      }
      image={projectImages.leadsmind}
      link={s.demoUrl ? { label: "View the demo", href: s.demoUrl, name: `View the ${name} demo` } : undefined}
      facts={[
        { label: "Type", value: `${s.badge}, ${s.type.charAt(0).toLowerCase()}${s.type.slice(1)}` },
        { label: "Role", value: s.role },
        { label: "Engagement", value: s.engagement ?? "" },
        { label: "Timeline", value: s.timeline },
      ]}
      stack={s.stack}
      services={caseStudyBySlug(s.slug)?.services}
      sections={[
        {
          id: "what-is",
          title: `What is ${name}?`,
          body: s.whatIs && (
            <>
              <p>
                <Inline text={s.whatIs} />
              </p>
              {s.builtBy && (
                <p>
                  <Inline text={s.builtBy} />
                </p>
              )}
            </>
          ),
        },
        { id: "problem", title: "The problem", body: s.problem && <p>{s.problem}</p> },
        {
          id: "platform",
          title: "Platform at a glance",
          body: modules.length > 0 && (
            <>
              <p>{modules.length} modules, one workspace. Open a module to see how it works.</p>
              <div className="sy-mods">
                {modules.map((m, i) => {
                  const shot = gallery.find((g) => g.src === m.image);
                  return (
                    <details key={m.id} id={`mod-${m.id}`} open={i === 0}>
                      <summary>
                        <h3>{m.title}</h3>
                        <p>{m.summary}</p>
                        <i aria-hidden="true" />
                      </summary>
                      <div className="sy-in">
                        <p>
                          <Inline text={m.detail} />
                        </p>
                        {m.bullets.length > 0 && (
                          <ul>
                            {m.bullets.map((b) => (
                              <li key={b}>{b}</li>
                            ))}
                          </ul>
                        )}
                        {shot && (
                          <div className="sy-frame">
                            <Image src={shot.src} alt={shot.alt} fill sizes={SIZES} />
                          </div>
                        )}
                      </div>
                    </details>
                  );
                })}
              </div>
              {s.roadmap.length > 0 && (
                <div className="sy-soon">
                  <strong>In development, not yet delivered</strong>
                  {s.roadmap.join(", ")}
                </div>
              )}
            </>
          ),
        },
        {
          id: assistant?.id ?? "assistant",
          title: assistant?.title ?? "",
          body: assistant && (
            <>
              <div className="sy-lena">
                <p>{assistant.intro}</p>
                <p>{assistant.launcher}</p>
                {onDisk(assistant.image.src) && (
                  <div className="sy-frame">
                    <Image src={assistant.image.src} alt={assistant.image.alt} fill sizes={SIZES} />
                  </div>
                )}
                <Points items={assistant.features.map((f) => ({ title: f.title, text: [f.text, f.detail].filter(Boolean).join(" ") }))} />
              </div>
              {assistant.built && <p>{assistant.built}</p>}
              {assistant.note && (
                <p>
                  <Inline text={assistant.note} />
                </p>
              )}
            </>
          ),
        },
        {
          id: "ai",
          title: "AI across the platform",
          body: s.features.length > 0 && (
            <>
              {ticks(s.features.map((f) => [f.title, f.description].filter(Boolean).join(": ")))}
              {note("ai")}
            </>
          ),
        },
        {
          id: "security",
          title: "Security and quality",
          body: security.length > 0 && (
            <>
              {ticks(security, true)}
              {note("security")}
            </>
          ),
        },
        {
          id: "hard-problems",
          title: "Hard problems solved",
          body: s.challenges.length > 0 && (
            <>
              <Pairs items={s.challenges.map((c) => ({ title: c.challenge, text: c.solution }))} />
              {note("hard-problems")}
            </>
          ),
        },
        {
          id: "how-i-worked",
          title: "How I worked",
          body: s.howIWorked && (
            <>
              <p>{s.howIWorked}</p>
              {note("how-i-worked")}
            </>
          ),
        },
        {
          id: "architecture",
          title: "Architecture",
          body: s.architecture && (
            <>
              <p>{s.architecture}</p>
              <SystemDiagram />
            </>
          ),
        },
        {
          id: "feedback",
          title: "Client feedback",
          body: (s.review || s.clientQuote) && (
            <>
              {s.review && (
                <p className="sy-review">
                  <svg width="132" height="24" viewBox="0 0 132 24" aria-hidden="true">
                    {[0, 27, 54, 81, 108].map((x) => (
                      <path key={x} transform={`translate(${x})`} d="M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.1L12 17.9l-6.3 3.5 1.3-7.1-5.2-5 7.1-.9z" />
                    ))}
                  </svg>
                  {s.review}
                </p>
              )}
              {s.clientQuote && (
                <blockquote>
                  <p>{s.clientQuote}</p>
                </blockquote>
              )}
            </>
          ),
        },
        { id: "screenshots", title: "Screenshots", body: gallery.length > 0 && <Gallery shots={gallery} /> },
        { id: "results", title: "Results", body: results.length > 0 && ticks(results, true) },
        {
          id: "faq",
          title: "Common questions",
          body: faqs.length > 0 && (
            <div className="ar-faq">
              {faqs.map((f) => (
                <div key={f.q}>
                  <h3>{f.q}</h3>
                  <p>{f.a}</p>
                </div>
              ))}
            </div>
          ),
        },
      ]}
    />
  );
}
