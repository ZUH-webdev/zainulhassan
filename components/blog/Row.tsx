import Link from "next/link";
import "./blog.css";

export type RowItem = { href: string; note: string; title: string; text: string };

/** One full-width line in a list of guides. */
export default function Row({ href, note, title, text }: RowItem) {
  return (
    <Link className="bl-row" href={href}>
      <span className="bl-note">{note}</span>
      <span className="bl-what">
        <strong className="disp">{title}</strong> <span>{text}</span>
      </span>
      <svg className="pg-ar" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 12h13M13 6l6 6-6 6" />
      </svg>
    </Link>
  );
}
