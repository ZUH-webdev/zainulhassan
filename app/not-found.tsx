import type { Metadata } from "next";
import Link from "next/link";
import Row from "@/components/blog/Row";
import { services } from "@/content/services";
import "@/components/page/page.css";
import "@/components/page/lost.css";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

/** Rendered with a real 404 status for unknown routes. */
export default function NotFound() {
  return (
    <main className="pg lo">
      <header className="wrap lo-head">
        <h1 className="disp">This page does not exist.</h1>
        <p>The link may be old or mistyped. One of these may be what you were looking for.</p>
        <div className="pg-btns">
          <Link className="pg-main" href="/">
            Go to the home page
          </Link>
          <Link href="/case-studies">Case studies</Link>
          <Link href="/blog">Blog</Link>
          <Link href="/contact">Contact</Link>
        </div>
      </header>
      <section className="wrap lo-next" aria-labelledby="nf-services">
        <h2 id="nf-services" className="disp">
          Or start with a service.
        </h2>
        <ul className="bl-list">
          {services.slice(0, 3).map((s) => (
            <li key={s.slug}>
              <Row href={`/services/${s.slug}`} note="Service" title={s.name} text={s.summary} />
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
