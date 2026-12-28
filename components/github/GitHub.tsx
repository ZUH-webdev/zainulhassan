import type { CSSProperties } from "react";
import Activity from "@/components/github/Activity";
import { logos } from "@/components/stack/logos";
import { getGitHubProfile, type GitHubProfile } from "@/lib/github";
import { yearOptions } from "@/lib/github-shared";
import { external, SITE } from "@/lib/site";
import "./github.css";

/** Percent by repo count; languages under 3% fold into "Other". */
function languageShares(langs: GitHubProfile["languages"]) {
  const total = langs.reduce((n, l) => n + l.count, 0);
  if (!total) return [];
  const main = langs.filter((l) => l.count / total >= 0.03);
  const other = total - main.reduce((n, l) => n + l.count, 0);
  return [...main, ...(other ? [{ name: "Other", color: "#8b8e8c", count: other }] : [])].map((l) => ({ ...l, pct: (l.count / total) * 100 }));
}

function Languages({ langs }: { langs: GitHubProfile["languages"] }) {
  const shares = languageShares(langs);
  if (shares.length === 0) return null;
  return (
    <div className="gh-lang">
      <h3>Languages across my public repos</h3>
      <div className="gh-bar" aria-hidden="true">
        {shares.map((l) => (
          <span key={l.name} style={{ flexGrow: l.pct, background: l.color } as CSSProperties} />
        ))}
      </div>
      <ul>
        {shares.map((l) => (
          <li key={l.name}>
            <i style={{ background: l.color }} aria-hidden="true" />
            {l.name} <span>{Math.round(l.pct)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Homepage GitHub section: live activity for the year. Without data (no token, API down) the heading and link remain. */
export default async function GitHub() {
  const data = await getGitHubProfile();

  return (
    <section id="github" className="gh" aria-labelledby="github-h">
      <div className="wrap">
        <div className="gh-head">
          <h2 id="github-h" className="disp">
            I build in public.
          </h2>
          <a className="gh-visit" href={SITE.github.replace(/\/+$/, "")} {...external} data-track="github_profile_click" data-track-location="home-github">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d={logos.github.path} />
            </svg>
            Visit GitHub
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
        {data && (
          <Activity initial={data.calendar} publicRepos={data.publicRepos} years={yearOptions()}>
            <Languages langs={data.languages} />
          </Activity>
        )}
      </div>
    </section>
  );
}
