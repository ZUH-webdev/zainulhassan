import Link from "next/link";
import { ownershipLabel, showcase } from "@/content/work/showcase";
import ProjectCarousel from "./work/ProjectCarousel";
import type { Slide } from "./work/ProjectSlide";
import "./work/work.css";

const slides: Slide[] = showcase.map((p) => ({
  slug: p.slug,
  title: p.title,
  role: `${ownershipLabel(p.ownership)}. ${p.role}`,
  description: p.description,
  href: p.href,
  anchor: p.anchor,
  focus: p.focus,
  image: p.image,
}));

/** Homepage selected work: a self-moving slider of projects, in showcase order, each labelled client, own or concept. */
export default function Work() {
  return (
    <section id="work" className="wk" aria-label="Selected work">
      <ProjectCarousel slides={slides}>
        <h2 id="work-title" className="disp">
          Products, built end to end.
        </h2>
      </ProjectCarousel>
      <div className="wrap">
        <Link className="wk-all" href="/case-studies">
          See all case studies
        </Link>
      </div>
    </section>
  );
}
