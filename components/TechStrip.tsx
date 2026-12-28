import "./proof/proof.css";

/** What each part of a product is built with, MERN stack included (MongoDB, Express, React, Node.js). */
const GROUPS = [
  { job: "Interface", tools: ["React", "Next.js", "TypeScript"] },
  { job: "Backend", tools: ["Node.js", "Express"] },
  { job: "Database", tools: ["MongoDB", "PostgreSQL", "Supabase"] },
  { job: "AI", tools: ["OpenAI", "Claude"] },
  { job: "Payments", tools: ["Stripe", "Paystack"] },
  { job: "Deployment", tools: ["Vercel", "AWS", "Netlify", "GitHub Actions"] },
];

/** Technology strip under the hero: a quiet ruled band. The full stack has its own section (Stack). */
export default function TechStrip() {
  return (
    <section className="ts" aria-label="Technology I build with">
      <dl className="wrap ts-in">
        {GROUPS.map((g) => (
          <div key={g.job} className="ts-g">
            <dt>{g.job}</dt>
            {g.tools.map((t) => (
              <dd key={t}>{t}</dd>
            ))}
          </div>
        ))}
      </dl>
    </section>
  );
}
