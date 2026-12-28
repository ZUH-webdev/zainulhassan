import type { Viewport } from "next";
import About from "@/components/About";
import Cta from "@/components/Cta";
import GitHub from "@/components/github/GitHub";
import Hero from "@/components/Hero";
import JsonLd from "@/components/JsonLd";
import ProcessCurve from "@/components/ProcessCurve";
import Services from "@/components/Services";
import Stack from "@/components/Stack";
import Stats from "@/components/Stats";
import TechStrip from "@/components/TechStrip";
import Testimonials from "@/components/Testimonials";
import Work from "@/components/Work";
import { graph, professionalServiceNode, webPageNode } from "@/lib/schema";
import { buildMetadata } from "@/lib/seo";

const title = "AI SaaS Developer & Full Stack Developer for Hire | Zain Ul Hassan";
const description =
  "AI SaaS developer and senior full stack developer for hire. I build Next.js, Supabase and OpenAI products from database to deploy. Top Rated on Upwork.";

export const metadata = buildMetadata({ title, absoluteTitle: title, description, path: "/" });

/** White browser chrome to match the landing page header. */
export const viewport: Viewport = { themeColor: "#ffffff" };

/**
 * Order: promise, quick credibility, proof (work, then clients), the offer, how it runs, technical depth, the person, the ask.
 */
export default function Home() {
  return (
    <main>
      <JsonLd data={graph(professionalServiceNode(), webPageNode("/", title, description))} />
      <Hero />
      <TechStrip />
      <Stats />
      <Work />
      <Testimonials />
      <Services />
      <ProcessCurve />
      <Stack />
      <GitHub />
      <About />
      <Cta />
    </main>
  );
}
