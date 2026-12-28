"use client";

import Link from "next/link";
import { useNavTheme } from "./theme";

/** Home link: a Z mark and the full name on the white landing header, the short "zain." mark elsewhere. */
export default function Wordmark() {
  const light = useNavTheme() === "light";
  return (
    <Link href="/#top" className="disp navlogo" aria-label="Zain Ul Hassan, home">
      {light ? (
        <>
          <svg className="navmark" viewBox="0 0 32 32" aria-hidden="true">
            <rect width="32" height="32" rx="8" fill="#0a0a0a" />
            <path d="M9 9h14v3.6L14.4 19.4H23V23H9v-3.6l8.6-6.8H9z" fill="#fff" />
          </svg>
          <span className="navlogo-w">Zain Ul Hassan</span>
        </>
      ) : (
        <>
          <span className="navlogo-w">zain</span>
          <span className="logo-dot">.</span>
        </>
      )}
    </Link>
  );
}
