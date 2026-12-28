import type { CSSProperties, ReactNode } from "react";
import { logos } from "./stack/logos";
import OrbitMotion from "./stack/OrbitMotion";
import "./stack/stack.css";

type Tool = { name: string; logo?: keyof typeof logos; mark?: ReactNode; color?: string };

/** Line symbols for things that have no logo of their own. */
const line = (d: string) => <path d={d} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />;

/** One orbit per part of the job, nearest first. */
const ORBITS: { label: string; tools: Tool[] }[] = [
  {
    label: "AI, payments and messaging",
    tools: [
      { name: "OpenAI API", logo: "openai" },
      { name: "Stripe", logo: "stripe" },
      { name: "Twilio SMS", logo: "twilio" },
      { name: "Claude API", logo: "claude" },
      { name: "Paystack", mark: line("M3 5h18v14H3zM3 10h18M7 15h4"), color: "#0aa5db" },
    ],
  },
  {
    label: "Backend and data",
    tools: [
      { name: "Node.js", logo: "nodedotjs" },
      { name: "Supabase", logo: "supabase" },
      { name: "PostgreSQL", logo: "postgresql" },
      { name: "MongoDB", logo: "mongodb" },
      { name: "Supabase Auth", mark: line("M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4M12 15v2") },
      { name: "Row Level Security", mark: line("M12 3l8 3v6c0 4.5-3.2 7.6-8 9-4.800-1.400-8-4.500-8-9V6zM9 12l2.200 2.200L15 10.500") },
      { name: "Express", logo: "express" },
      { name: "Edge Functions", mark: line("M13 2L4 14h7l-1 8 9-12h-7z") },
      { name: "REST APIs", mark: line("M8 4c-2.500 0-3 1-3 3v2c0 2-1 3-2 3 1 0 2 1 2 3v2c0 2 .5 3 3 3M16 4c2.500 0 3 1 3 3v2c0 2 1 3 2 3-1 0-2 1-2 3v2c0 2-.5 3-3 3") },
    ],
  },
  {
    label: "Interface and delivery",
    tools: [
      { name: "Next.js", logo: "nextdotjs" },
      { name: "Netlify", logo: "netlify" },
      { name: "TypeScript", logo: "typescript" },
      { name: "CI/CD", logo: "githubactions" },
      { name: "Tailwind CSS", logo: "tailwindcss" },
      { name: "Git", logo: "git" },
      { name: "shadcn/ui", logo: "shadcnui" },
      { name: "GitHub", logo: "github" },
      { name: "Framer Motion", logo: "framer" },
      { name: "React Query", logo: "reactquery" },
      { name: "React", logo: "react" },
      { name: "Vercel", logo: "vercel" },
    ],
  },
];

const Logo = ({ tool }: { tool: Tool }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" style={{ color: tool.logo ? logos[tool.logo].color : tool.color }}>
    {tool.logo ? <path d={logos[tool.logo].path} fill="currentColor" /> : tool.mark}
  </svg>
);

/**
 * Homepage tech stack as a solar system: every tool circles a code symbol on one of three orbits. The moving picture is
 * decorative; the plain list after it carries the names for assistive tech, and is shown on screens under 1200px,
 * where the orbits have room for logos only.
 */
export default function Stack() {
  return (
    <section id="stack" className="sk" aria-labelledby="stack-title">
      <OrbitMotion
        title={
          <h2 id="stack-title" className="disp">
            Tech stack
          </h2>
        }
      >
        {ORBITS.map((orbit, n) => (
          <div key={orbit.label} className="sk-ring" style={{ "--n": n + 1 } as CSSProperties}>
            <i className="sk-path" />
            <div className="sk-tilt">
              <div className="sk-spin">
                {orbit.tools.map((tool, i) => (
                  <div key={tool.name} className="sk-at" style={{ "--a": `${((i * 360) / orbit.tools.length + [-50, -40, 0][n]).toFixed(2)}deg` } as CSSProperties}>
                    <div className="sk-level">
                      <span className="sk-pill">
                        <Logo tool={tool} />
                        <b>{tool.name}</b>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
        <span className="sk-sun">
          <svg viewBox="0 0 24 24" aria-hidden="true">{line("M7.5 7L2.5 12l5 5M16.5 7l5 5-5 5M13.8 4.5l-3.6 15")}</svg>
        </span>
      </OrbitMotion>
      <dl className="wrap sk-list">
        {ORBITS.map((orbit) => (
          <div key={orbit.label}>
            <dt>{orbit.label}</dt>
            {orbit.tools.map((tool) => (
              <dd key={tool.name}>
                <Logo tool={tool} />
                {tool.name}
              </dd>
            ))}
          </div>
        ))}
      </dl>
    </section>
  );
}
