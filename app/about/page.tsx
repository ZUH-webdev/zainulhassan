import Image from "next/image";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import Cta from "@/components/Cta";
import HireButton from "@/components/hire/HireButton";
import { GithubIcon, LinkedinIcon, MailIcon, UpworkIcon } from "@/components/icons";
import JsonLd from "@/components/JsonLd";
import { ownershipLabel, showcase } from "@/content/work/showcase";
import { breadcrumbNode, graph, ids, webPageNode } from "@/lib/schema";
import { absoluteUrl, buildMetadata } from "@/lib/seo";
import { HEADSHOT, SITE, external, mailto } from "@/lib/site";
import "@/components/page/page.css";
import "@/components/about/about-page.css";

const path = "/about";
const title = "About Me: Senior Full Stack Developer";
const description =
  "Zain Ul Hassan is a senior full stack developer from Pakistan, building AI-powered SaaS with Next.js and Supabase. Top Rated on Upwork, 100% JSS.";
const crumbs = [
  { name: "Home", path: "/" },
  { name: "About", path },
];

/** Real dates for ProfilePage: when this page was created and last changed. */
const DATE_CREATED = "2026-10-17";
const DATE_MODIFIED = "2026-12-28";

export const metadata = buildMetadata({ title, description, path });

const FACTS = [
  { label: "Based in", value: "Pakistan" },
  { label: "Working with", value: "Founders and teams across Africa, the US and the MENA region" },
  { label: "Experience", value: "4+ years" },
  { label: "Studying", value: "Finishing a BS in Software Engineering" },
];

/** What I did on the projects that need more than the showcase summary. */
const MY_PART: Record<string, string> = {
  leadsmind: "An all-in-one CRM, LMS and marketing platform for African businesses. I audited and hardened 157 API routes, built an AI suite and migrated billing from Stripe to Paystack.",
  velocity: "An AI assistant that recovers missed calls. I co-founded it, so I also work as a technical partner for founders who need architecture decisions and roadmap planning alongside hands-on building.",
};

const STACK = [
  { job: "Interface", tools: "Next.js, React, TypeScript, Tailwind CSS, shadcn/ui" },
  { job: "Backend", tools: "Node.js, Express, Supabase Edge Functions" },
  { job: "Database", tools: "PostgreSQL, Supabase, Row Level Security, MongoDB" },
  { job: "AI", tools: "OpenAI API, Claude API, pgvector" },
  { job: "Payments", tools: "Stripe, Paystack" },
  { job: "Messaging", tools: "Twilio, Resend" },
  { job: "Deployment", tools: "Vercel, AWS, Netlify, GitHub Actions" },
];

const PROFILES = [
  { text: "Upwork", href: SITE.upwork, track: "upwork_click", rel: external.rel, target: external.target, Icon: UpworkIcon },
  { text: "LinkedIn", href: SITE.linkedin, track: "linkedin_click", rel: "me noopener noreferrer", target: external.target, Icon: LinkedinIcon },
  { text: "GitHub", href: SITE.github, track: "github_click", rel: "me noopener noreferrer", target: external.target, Icon: GithubIcon },
  { text: SITE.email, href: mailto, track: "email_click", rel: undefined, target: undefined, Icon: MailIcon },
];

/** About page, on white: name and portrait, how I work, the projects, the promise, the stack, then the closing panel. */
export default function AboutPage() {
  return (
    <main>
      <JsonLd
        data={graph(
          {
            ...webPageNode(path, title, description, "ProfilePage"),
            mainEntity: { "@id": ids.person },
            dateCreated: DATE_CREATED,
            dateModified: DATE_MODIFIED,
            breadcrumb: { "@id": `${absoluteUrl(path)}#breadcrumb` },
          },
          breadcrumbNode(crumbs),
        )}
      />
      <div className="pg ap">
        <header className="wrap ap-head">
          <Breadcrumbs items={crumbs} />
          <h1 className="disp">
            {SITE.name} <span>{SITE.jobTitle}</span>
          </h1>
          <div className="ap-me">
            <div className="ap-lead">
              <p>
                I build AI-powered SaaS applications, from database architecture to payments to production deploys.
              </p>
              <div className="pg-btns">
                <HireButton source="about" className="pg-main" href="/hire" data-track="cta_click" data-track-location="about">
                  Start a project
                </HireButton>
              </div>
            </div>
            <Image src={HEADSHOT.src} alt="Zain Ul Hassan" width={HEADSHOT.width} height={HEADSHOT.height} sizes="(max-width: 767px) 80vw, 420px" priority />
            <dl>
              {FACTS.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </header>

        <section className="wrap ap-who" aria-labelledby="who">
          <h2 id="who" className="disp">
            I build whole products, not isolated tickets.
          </h2>
          <div>
            <p>
              I started with the front end and kept following the product into the systems behind it: multi-tenant
              architecture, AI integrations and payments. Today I build SaaS with Next.js, Supabase and the OpenAI and
              Claude APIs.
            </p>
            <p>
              You work with one person who understands the interface, the data underneath it and what happens on launch
              day. Alongside client work I build my own products and share the process.
            </p>
          </div>
        </section>

        <section className="wrap ap-work" aria-labelledby="work">
          <h2 id="work" className="disp">
            What I&apos;ve been building.
          </h2>
          <ul>
            {showcase.map((w) => (
              <li key={w.slug}>
                <Link href={w.href} aria-label={`Read the ${w.anchor}`}>
                  <span className="ap-shot">
                    <Image src={w.image.src} alt="" width={w.image.width} height={w.image.height} sizes="(max-width: 767px) calc(100vw - 40px), 570px" style={{ objectPosition: w.focus }} />
                  </span>
                  <span className="ap-name">
                    <strong className="disp">{w.title}</strong>
                    <span>{ownershipLabel(w.ownership)}</span>
                  </span>
                </Link>
                <p>{MY_PART[w.slug] ?? w.description}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="ap-vow" aria-labelledby="upwork">
          <div className="wrap">
            <h2 id="upwork" className="disp">
              Say what I will deliver. Then deliver it.
            </h2>
            <div>
              <p>
                That one habit took me from Rising Talent to <strong>Top Rated</strong> on Upwork, with a{" "}
                <strong>100% Job Success Score</strong>.
              </p>
              <a href={SITE.upwork} {...external} data-track="upwork_click" data-track-location="about-page">
                Read my reviews on Upwork
                <span className="sr"> (opens in a new tab)</span>
                <svg className="pg-ar" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M7 17L17 7M8 7h9v9" />
                </svg>
              </a>
            </div>
          </div>
        </section>

        <section className="wrap ap-stack" aria-labelledby="stack">
          <h2 id="stack" className="disp">
            What I build with.
          </h2>
          <dl>
            {STACK.map((s) => (
              <div key={s.job}>
                <dt>{s.job}</dt>
                <dd className="disp">{s.tools}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="wrap ap-find" aria-labelledby="profiles">
          <h2 id="profiles" className="disp">
            Find me online.
          </h2>
          <ul className="pg-ways">
            {PROFILES.map(({ text, href, track, rel, target, Icon }) => (
              <li key={track}>
                <a href={href} rel={rel} target={target} aria-label={target && `${text} (opens in a new tab)`} data-track={track} data-track-location="about-page">
                  <Icon size={20} />
                  {text}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <Cta location="about-cta" strip={false} />
    </main>
  );
}
