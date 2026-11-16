import type { CSSProperties, ReactNode } from "react";

/**
 * Hero visual: one product console that tells one story, an idea turning into a product that earns.
 * The chart's x-axis is the product journey (Idea -> Growth); the revenue line only lifts after Launch.
 * Two panels plug into it with thin connectors: a payment lands on the revenue line (top right) and an AI
 * workflow runs behind "AI agents" in the sidebar (bottom left).
 *
 * Entirely decorative (aria-hidden) and clearly sample content: no numbers, names or results.
 * Layout is a 640 x 510 design measured in --u (1/640 of the stage width, a container query unit), so the
 * whole composition scales as one piece; below 560px wide it switches to a single-window layout
 * (globals.css "hero console"). Base styles are the finished state; entrance and loops are CSS only.
 */

const v = (o: Record<string, string | number>) => o as CSSProperties;
const d = (ms: number) => v({ "--d": `${ms}ms` });

const Ic = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);

const NAV: { label: string; icon: ReactNode; on?: boolean; live?: boolean }[] = [
  { label: "Overview", on: true, icon: <path d="M4 13h6V4H4zM14 20h6v-9h-6zM14 4v3h6V4zM4 20h6v-3H4z" /> },
  { label: "Customers", icon: <path d="M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9.5 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM21 19v-1a4 4 0 0 0-3-3.9M15.5 4.1a3 3 0 0 1 0 5.8" /> },
  { label: "Billing", icon: <path d="M3 7.5A1.5 1.5 0 0 1 4.5 6h15A1.5 1.5 0 0 1 21 7.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 16.5zM3 10.5h18M7 14.5h3" /> },
  { label: "AI agents", live: true, icon: <path d="M12 3.5l1.8 4.2 4.2 1.8-4.2 1.8L12 15.5l-1.8-4.2L6 9.5l4.2-1.8zM18.5 15l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8z" /> },
  { label: "Deploys", icon: <path d="M12 3v12M7 10l5 5 5-5M5 21h14" /> },
];

const TILES: { label: string; value: string; icon: ReactNode }[] = [
  { label: "Revenue", value: "Growing", icon: <path d="M4 17l6-6 4 4 6-7M15 8h5v5" /> },
  { label: "Subscriptions", value: "Live", icon: <path d="M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3" /> },
  { label: "AI agent", value: "Running", icon: <path d="M12 3.5l1.8 4.2 4.2 1.8-4.2 1.8L12 15.5l-1.8-4.2L6 9.5l4.2-1.8z" /> },
];

const STAGES = ["Idea", "Prototype", "Build", "Launch", "Growth"];

const FEED: { text: string; meta: string; icon: ReactNode; hot?: boolean }[] = [
  { text: "New subscription", meta: "Pro plan", hot: true, icon: <path d="M20 6L9 17l-5-5" /> },
  { text: "AI agent answered a customer", meta: "Support", icon: <path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4 4v-4A2 2 0 0 1 4 14z" /> },
  { text: "Deployed to production", meta: "main", icon: <path d="M12 19V5M5 12l7-7 7 7" /> },
];

const FLOW = [
  { k: "Trigger", t: "New sign-up" },
  { k: "AI step", t: "Writes a welcome" },
  { k: "Action", t: "Email sent" },
];

/** Chart paths in a 372 x 80 box: users rise first, revenue lifts after Launch (x 270). */
const REV = "M0 74C40 74 70 73 101 72S160 70 186 68S240 64 270 57S320 30 366 10";
const USERS = "M0 70C60 69 120 64 186 60S250 46 270 42S330 24 366 18";

export default function HeroConsole() {
  return (
    <div className="hc" aria-hidden="true">
      <div className="hc-stage">
        {/* main window */}
        <div className="hc-wl" data-depth={6}>
          <div className="hc-win" style={d(180)}>
            <div className="hc-chrome">
              <span className="hc-dots">
                <i />
                <i />
                <i />
              </span>
              <span className="hc-url">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <rect x="5" y="11" width="14" height="9" rx="2" />
                  <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                </svg>
                app.yourproduct.com
              </span>
            </div>

            <div className="hc-body">
              <div className="hc-side">
                <span className="hc-brand">
                  <i />
                  Your product
                </span>
                <ul>
                  {NAV.map((n) => (
                    <li key={n.label} className={n.on ? "on" : undefined} data-live={n.live ? "" : undefined}>
                      <Ic>{n.icon}</Ic>
                      {n.label}
                      {n.live && <b />}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="hc-main">
                <div className="hc-head hc-rise" style={d(420)}>
                  <span>
                    <b>Overview</b>
                    <small>Sample data</small>
                  </span>
                  <span className="hc-seg">
                    <i>Week</i>
                    <i className="on">Month</i>
                    <i>Year</i>
                  </span>
                </div>

                <div className="hc-tiles">
                  {TILES.map((t, i) => (
                    <div key={t.label} className="hc-tile hc-rise" style={d(520 + i * 70)}>
                      <span className="hc-tile-ic">
                        <Ic>{t.icon}</Ic>
                      </span>
                      <span className="hc-tile-t">
                        <small>{t.label}</small>
                        <b>
                          <i />
                          {t.value}
                        </b>
                      </span>
                    </div>
                  ))}
                </div>

                <div className="hc-chart hc-rise" style={d(700)}>
                  <div className="hc-chart-h">
                    <b>From idea to revenue</b>
                    <span className="hc-legend">
                      <i className="r" />
                      Revenue
                      <i className="u" />
                      Users
                    </span>
                  </div>
                  <div className="hc-plot">
                    <svg viewBox="0 0 372 80" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id="hc-area" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0" stopColor="#D4FF3F" stopOpacity=".26" />
                          <stop offset="1" stopColor="#D4FF3F" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      <path className="hc-gl" d="M0 20H372M0 40H372M0 60H372" />
                      <path className="hc-area" d={`${REV}L366 80L0 80Z`} fill="url(#hc-area)" />
                      <path className="hc-users" d={USERS} />
                      <path className="hc-rev" d={REV} pathLength={1} />
                    </svg>
                    <span className="hc-launch">
                      <em>v1.0 live</em>
                    </span>
                    <span className="hc-end" />
                  </div>
                  <div className="hc-x">
                    {STAGES.map((s) => (
                      <span key={s} className={s === "Launch" ? "on" : undefined}>
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <ul className="hc-feed">
                  {FEED.map((f, i) => (
                    <li key={f.text} className={`hc-rise${f.hot ? " hot" : ""}`} style={d(1250 + i * 120)}>
                      <span className="hc-feed-ic">
                        <Ic>{f.icon}</Ic>
                      </span>
                      <span className="hc-feed-t">{f.text}</span>
                      <span className="hc-feed-m mono">{f.meta}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* connectors: payment -> revenue line end, AI workflow -> "AI agents" (stage coordinates) */}
        <svg className="hc-wires" viewBox="0 0 640 510" preserveAspectRatio="none">
          <path className="hc-wire" d="M620 78V238Q620 250 608 250H574" pathLength={1} />
          <path className="hc-wire" d="M40 336V246Q40 234 52 234H74" pathLength={1} />
          <path className="hc-pulse" d="M620 78V238Q620 250 608 250H574" pathLength={1} />
          <path className="hc-pulse hc-pulse-2" d="M40 336V246Q40 234 52 234H74" pathLength={1} />
          <circle className="hc-node" cx="574" cy="250" r="2.5" />
          <circle className="hc-node" cx="74" cy="234" r="2.5" />
        </svg>

        {/* payment panel */}
        <div className="hc-pl hc-pay" data-depth={-14}>
          <div className="hc-pop" style={d(1500)}>
            <div className="hc-panel">
              <span className="hc-card">
                <i />
              </span>
              <span className="hc-pay-t">
                <b>Subscription started</b>
                <small>Pro plan · Monthly</small>
              </span>
              <span className="hc-paid">Paid</span>
            </div>
          </div>
        </div>

        {/* AI workflow panel */}
        <div className="hc-pl hc-flow" data-depth={12}>
          <div className="hc-pop" style={d(1680)}>
            <div className="hc-panel">
              <span className="hc-flow-h">
                <b>Onboarding flow</b>
                <span className="hc-on">
                  <i />
                  Active
                </span>
              </span>
              <ol>
                {FLOW.map((s, i) => (
                  <li key={s.k} style={v({ "--i": i })}>
                    <span className="hc-step" />
                    <span>
                      <small className="mono">{s.k}</small>
                      {s.t}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
