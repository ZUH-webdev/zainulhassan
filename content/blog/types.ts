import type { Section } from "@/content/blocks";

export type Post = {
  slug: string;
  /** H1 shown on the page. */
  title: string;
  /** Short descriptive label for footer and other compact link lists. */
  shortTitle: string;
  /** Title tag without brand suffix (at most 42 chars, so the full title stays under 60). */
  metaTitle: string;
  /** Full title tag used as-is with no brand suffix (50 to 59 chars). Overrides metaTitle in <title>. */
  fullTitle?: string;
  description: string;
  keyword: string;
  datePublished: string;
  dateModified: string;
  /** Matching service page slug. */
  service: string;
  /** Case study linked from the "Keep reading" block. */
  caseStudy: string;
  related: string[];
  /** Answer-first opening paragraph. */
  intro: string;
  /** Optional "Key takeaways" box shown under the intro. */
  takeaways?: string[];
  sections: Section[];
  /** Optional visible FAQ (rendered as the last section, plain-text answers) plus FAQPage JSON-LD. */
  faqs?: { q: string; a: string }[];
  /** Optional closing CTA; when set, the panel's primary button opens the hire modal; `booking` adds the free-call button; `whatsapp` adds "Chat on WhatsApp" next to it. */
  cta?: { title: string; text: string; booking?: boolean; whatsapp?: boolean };
  sources: { label: string; href: string }[];
  /** Optional ISO date shown under the sources as "Last checked: <date>" (for fast-changing facts). */
  sourcesChecked?: string;
};
