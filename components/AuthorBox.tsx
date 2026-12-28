import Image from "next/image";
import Link from "next/link";
import { BIO, PHOTO, SITE } from "@/lib/site";

/** "About the author" panel closing each blog post, linking to /about. Styles: blog/article.css. */
export default function AuthorBox() {
  return (
    <aside className="ar-author" aria-labelledby="author-h">
      <Image src={PHOTO.src} alt={`${SITE.name}, ${SITE.jobTitle}`} width={192} height={192} sizes="96px" />
      <div>
        <p id="author-h" className="disp">
          Written by {SITE.name}
        </p>
        <p>{BIO}</p>
        <Link href="/about">More about my background and how I work</Link>
      </div>
    </aside>
  );
}
