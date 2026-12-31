import Link from "next/link";
import { MARK } from "@/lib/mark";

/** Home link: the Z mark and the full name. */
export default function Wordmark() {
  return (
    <Link href="/#top" className="disp navlogo" aria-label="Zain Ul Hassan, home">
      <svg className="navmark" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#0a0a0a" />
        <path d={MARK} fill="#fff" />
      </svg>
      <span className="navlogo-w">Zain Ul Hassan</span>
    </Link>
  );
}
