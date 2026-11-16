import { testimonials } from "@/content/testimonials";
import { SHOW_TESTIMONIALS, external } from "@/lib/site";
import TrackRecord from "./track-record/TrackRecord";

// Per-card reveal delay, bob phase and the --k offset of the first star
const cards = [
  { d: "", bob: "", k0: 0 },
  { d: " d1", bob: " b-2", k0: 2 },
  { d: " d2", bob: " b-3", k0: 4 },
  { d: " d3", bob: "", k0: 6 },
];

const Stars = ({ k0, label }: { k0: number; label?: string }) => (
  <div role={label ? "img" : undefined} aria-label={label}>
    {Array.from({ length: 5 }, (_, s) => (
      <span key={s} className="star" style={{ "--k": k0 + s } as React.CSSProperties} aria-hidden={label ? true : undefined}>
        ★
      </span>
    ))}
  </div>
);

function Reviews() {
  return (
    <section className="wrap" style={{ paddingTop: 96, paddingBottom: 40 }}>
      <div className="eyebrow rv">05 / Kind words</div>
      <h2 className="h2 rv d1">What clients say</h2>
      <div className="tgrid" role="region" aria-label="Client reviews" tabIndex={0}>
        {testimonials.map((t, i) => {
          const c = cards[i % cards.length];
          return (
            <div key={t.name + i} className={`titem rvp${c.d}`}>
              <figure className={`tcard bob${c.bob}`} style={{ flex: 1, margin: 0 }}>
                <div className="qmark" aria-hidden="true">
                  &quot;
                </div>
                <Stars k0={c.k0} />
                <blockquote style={{ margin: 0 }}>
                  <p style={{ margin: 0, fontSize: 19, lineHeight: 1.5 }}>{t.quote}</p>
                </blockquote>
                <figcaption style={{ color: "#9A9DA6", fontSize: 15, marginTop: "auto" }}>
                  {t.name}, {t.role}
                  <br />
                  {t.company}
                  {t.project && (
                    <>
                      {" · "}
                      <a className="alnk" href={t.project.href} {.../^https?:/.test(t.project.href) ? external : {}}>
                        {t.project.label}
                      </a>
                    </>
                  )}
                </figcaption>
              </figure>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default function Testimonials() {
  return SHOW_TESTIMONIALS && testimonials.length > 0 ? <Reviews /> : <TrackRecord />;
}
