import Image from "next/image";
import Link from "next/link";
import { ownershipLabel, type ShowcaseProject } from "@/content/work/showcase";
import "./study.css";

/** One project across the page: what it is on the left, its screenshot, uncropped, on the right. */
export default function ProjectRow({
  project: p,
  level: Title = "h2",
  text = p.description,
  priority,
}: {
  project: ShowcaseProject;
  level?: "h2" | "h3";
  text?: string;
  priority?: boolean;
}) {
  return (
    <Link className="wi" href={p.href}>
      <span className="wi-text">
        <span className="wi-kind">{ownershipLabel(p.ownership)}</span>
        <Title className="disp">{p.title}</Title>
        <span className="wi-what">{text}</span>
        <span className="wi-tags">{p.tags.join(", ")}</span>
        <span className="wi-go">
          Read the case study
          <svg className="pg-ar" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12h13M13 6l6 6-6 6" />
          </svg>
        </span>
      </span>
      <span className="wi-shot">
        <Image {...p.image} alt="" sizes="(max-width: 1023px) calc(100vw - 40px), 740px" priority={priority} />
      </span>
    </Link>
  );
}
