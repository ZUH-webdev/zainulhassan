"use client";

import Link from "next/link";
import "@/components/page/page.css";
import "@/components/page/lost.css";

/** Error boundary (must be a client component). Lets the visitor retry or go home. */
export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="pg lo">
      <div className="wrap lo-head">
        <h1 className="disp">Something went wrong.</h1>
        <p>The page failed to load. Try again, or go back to the home page.</p>
        <div className="pg-btns">
          <button type="button" onClick={() => reset()}>
            Try again
          </button>
          <Link href="/">Go to the home page</Link>
        </div>
      </div>
    </main>
  );
}
