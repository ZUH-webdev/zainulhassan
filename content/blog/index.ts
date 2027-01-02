import { wordCount } from "@/content/blocks";
import { post as aiAssistant } from "./ai-assistant-saas";
import { post as hireAi } from "./hire-ai-developer";
import { post as lovableReady } from "./lovable-app-production-ready";
import { post as metaWhatsapp } from "./meta-business-agent-vs-custom-whatsapp-ai-agent";
import { post as rag } from "./rag-chatbot";
import { post as cost } from "./saas-mvp-cost";
import { post as rls } from "./supabase-rls-mistakes";
import { post as vsFirebase } from "./supabase-vs-firebase";
import { post as vibeSecurity } from "./vibe-coded-app-security";
import { post as stripePaystack } from "./stripe-vs-paystack";
import type { Post } from "./types";
import { post as whatIsMvp } from "./what-is-mvp";

export type { Post } from "./types";

/** Newest first (ties keep this order). */
export const posts: Post[] = [lovableReady, metaWhatsapp, vibeSecurity, aiAssistant, cost, whatIsMvp, rls, hireAi, vsFirebase, rag, stripePaystack].sort((a, b) =>
  b.datePublished.localeCompare(a.datePublished),
);

export const postBySlug = (slug: string) => posts.find((p) => p.slug === slug);

/** Words in the article body: intro, takeaways, sections and FAQ. */
export const postWords = (p: Post) =>
  wordCount(
    [p.intro, ...(p.takeaways ?? [])].join(" "),
    [...p.sections, ...(p.faqs?.length ? [{ id: "faq", title: "FAQ", blocks: p.faqs.flatMap((f) => [{ h3: f.q }, { p: f.a }]) }] : [])],
  );

export const readingMinutes = (p: Post) => Math.max(1, Math.round(postWords(p) / 220));

/** Blog page filters: each topic covers the posts written for these services. */
export const TOPICS = [
  { name: "AI", services: ["ai-developer", "ai-chatbot-development"] },
  { name: "Planning an MVP", services: ["saas-mvp-development"] },
  { name: "Supabase and security", services: ["supabase-developer"] },
  { name: "Payments", services: ["payments-integration"] },
] as const;

export const topicOf = (p: Post) => TOPICS.find((t) => (t.services as readonly string[]).includes(p.service))?.name;
