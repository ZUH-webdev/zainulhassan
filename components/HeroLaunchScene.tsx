"use client";

import { useCallback, useEffect, useRef, useState, type AnimationEvent, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import HireButton from "@/components/hire/HireButton";
import { BEAT_STARTS, BEATS, HERO_MODES, SCENE_SOURCE, tabKeyTarget } from "@/lib/hero-modes";
import { track } from "@/lib/track";

/**
 * Homepage hero scene: "from first sketch to live product", told as a short product film per mode:
 * Idea: a stylus draws the wireframe (PLANS / PEN_CSS keep pen and strokes in sync). Build: blocks snap into
 * place and a floating editor (Code) types the mode's code. Launch: deploy bar, Deploying -> Live, glass sheen.
 * Customers: presence cursors use the product. The window's camera move restarts per sequence via data-cam.
 *
 * Timing lives in CSS (globals.css, "hero launch scene"):
 * - Until the stage is at least 35% visible it shows the static "built" state of the first mode (never an empty
 *   box). data-in is set the first time it crosses 35%: the entrance accents play (window sweep, satellites
 *   settle, comets start) and the 8s sequence starts once they are over.
 * - Scroll reveal: the stage rises 24px and fades in as it enters (scroll-driven CSS; data-rv is the
 *   IntersectionObserver fallback for browsers without view timelines). A veil fades the stage's top edge into
 *   the background while it only peeks in below the fold.
 * - The 8s build sequence runs on .hl-scene[data-run]; its `hlClock` animation is the master clock and the
 *   progress track runs on the same 8s timeline from the same mount, so nothing drifts.
 * React swaps modes and restarts the sequence by remounting the scene (new key). The outgoing scene stays
 * mounted for its 320ms exit, so modes crossfade instead of hard swapping.
 * - data-play: set once the entrance is over and the browser is idle (never with reduced motion). Before that
 *   the window shows the server-rendered "built" state.
 * - data-paused: off-screen or hidden tab; every animation pauses in place.
 * Pointer (fine pointers, wide layout, motion allowed): one listener + one rAF loop drives parallax
 * (translate3d) and the --mx/--my spotlight variables.
 */

type Rect = readonly [x: number, y: number, w: number, h: number];

/** Window content area in design units: 320 x 330 (below a 34 unit title bar). */
const pct = (v: number, of: number) => `${+((v / of) * 100).toFixed(3)}%`;
const pos = ([x, y, w, h]: Rect): CSSProperties => ({ left: pct(x, 320), top: pct(y, 330), width: pct(w, 320), height: pct(h, 330) });
const vars = (o: Record<string, string | number>) => o as CSSProperties;

/** Hand-drawn looking rectangle: each side bows slightly, corners don't quite meet. */
const wobble = ([x, y, w, h]: Rect, k: number) => {
  const s = k % 2 ? 1.6 : -1.6;
  return `M${x + 2} ${y}Q${x + w / 2} ${y - s} ${x + w} ${y + 1}Q${x + w + s} ${y + h / 2} ${x + w - 1} ${y + h}Q${x + w / 2} ${y + h + s} ${x} ${y + h - 1}Q${x - s} ${y + h / 2} ${x + 1} ${y + 3}`;
};

/** Outline of each mode's screen: drawn as the sketch (beat 1), then shown as the skeleton (beat 2). */
const LAYOUT: Record<string, Rect[]> = {
  saas: [[10, 10, 30, 262], [50, 10, 260, 26], [50, 44, 82, 96], [138, 44, 82, 96], [226, 44, 84, 96], [50, 150, 260, 122]],
  ai: [[10, 10, 300, 34], [120, 56, 190, 30], [10, 100, 232, 66], [10, 232, 300, 34]],
  sales: [[10, 10, 96, 262], [112, 10, 96, 262], [214, 10, 96, 262], [14, 40, 88, 48]],
  payments: [[30, 8, 260, 228], [44, 62, 232, 30], [44, 124, 232, 32], [44, 184, 232, 38]],
};

/* ---------------- Idea beat: a stylus draws the sketch, box after box ---------------- */

/** Pen drawing window inside the 1.8s Idea beat (s): start, end, and the hop between boxes. */
const PEN = { start: 0.12, end: 1.6, hop: 0.06, dur: 1.8 };

/**
 * Timing for one mode: each box draws in a time proportional to its perimeter (linear, so the stroke front
 * and the pen tip move together), and the pen visits the same corners the wobble path passes through.
 */
function penPlan(rects: Rect[]) {
  const per = rects.map(([, , w, h]) => 2 * (w + h));
  const total = per.reduce((a, b) => a + b, 0);
  const avail = PEN.end - PEN.start - PEN.hop * (rects.length - 1);
  const draws: { t0: number; d: number }[] = [];
  const pts: { t: number; x: number; y: number }[] = [];
  let t = PEN.start;
  rects.forEach(([x, y, w, h], k) => {
    const d = (avail * per[k]) / total;
    const at = (f: number) => t + d * f;
    const P = per[k];
    pts.push(
      { t: at(0), x: x + 2, y },
      { t: at(w / P), x: x + w, y: y + 1 },
      { t: at((w + h) / P), x: x + w - 1, y: y + h },
      { t: at((2 * w + h) / P), x, y: y + h - 1 },
      { t: at(1), x: x + 1, y: y + 3 },
    );
    draws.push({ t0: t, d });
    t += d + PEN.hop;
  });
  return { pts, draws };
}

const PLANS = Object.fromEntries(Object.entries(LAYOUT).map(([id, rects]) => [id, penPlan(rects)]));

/** One @keyframes per mode for the pen (translate in % of the 320 x 330 content area). */
const PEN_CSS = Object.entries(PLANS)
  .map(([id, { pts }]) => {
    const f = (n: number) => +n.toFixed(2);
    const stop = (p: { x: number; y: number }) => `transform:translate(${f((p.x / 320) * 100)}%,${f((p.y / 330) * 100)}%)`;
    const frames = pts.map((p) => `${f((p.t / PEN.dur) * 100)}%{${stop(p)}}`).join("");
    return `@keyframes hlPen-${id}{0%{${stop(pts[0])}}${frames}100%{${stop(pts[pts.length - 1])}}}`;
  })
  .join("");

/* ---------------- Build beat: the code behind each mode (decorative, no figures) ---------------- */

const CODE: Record<string, { file: string; lines: string[] }> = {
  saas: { file: "signup.ts", lines: ["await auth.signUp(user)", "await billing.subscribe(plan)", 'deploy({ env: "production" })'] },
  ai: { file: "assistant.ts", lines: ["ai.reply({ question, docs })", "  .then(sendToCustomer)", 'deploy({ env: "production" })'] },
  sales: { file: "pipeline.ts", lines: ['leads.on("new", followUp)', 'await crm.move(lead, "won")', 'deploy({ env: "production" })'] },
  payments: { file: "checkout.ts", lines: ["checkout.create({ plan })", 'webhooks.on("paid", activate)', 'deploy({ env: "production" })'] },
};

/** Minimal highlighter: keywords, strings, calls and punctuation get their own colour. */
const TOKEN = /("[^"]*"|\b(?:await|const|async|function|return)\b|[A-Za-z_]\w*(?=\()|[{}()[\].,:;=]|\s+|[^\s{}()[\].,:;="]+)/g;
const tokenClass = (s: string) =>
  s.startsWith('"') ? "hl-tk-s" : /^(await|const|async|function|return)$/.test(s) ? "hl-tk-k" : /^[{}()[\].,:;=]$/.test(s) ? "hl-tk-p" : "";

const CHECK = <path d="M5 12.5l4.5 4.5L19 7.5" />;

const Svg = ({ children, size = 24, sw = 2 }: { children: ReactNode; size?: number | string; sw?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);

const ICONS: Record<string, ReactNode> = {
  saas: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <path d="M3 9h18M8 9v11" />
    </>
  ),
  ai: (
    <>
      <path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4 4v-4A2 2 0 0 1 4 14z" />
      <path d="M12 7.5l.9 1.9 1.9.9-1.9.9-.9 1.9-.9-1.9-1.9-.9 1.9-.9z" />
    </>
  ),
  sales: (
    <>
      <path d="M4 19h16" />
      <path d="M5 15l4.5-4.5 3.5 3L19 7" />
      <path d="M15 7h4v4" />
    </>
  ),
  payments: (
    <>
      <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
      <path d="M3 10h18M7 14.5h3" />
    </>
  ),
};

const FLOAT_S = ["5s", "6.5s", "7.2s", "8s"];

/** Comet: [dash length, class]; every layer shares the same front, so trail + head travel together. */
const COMET: [number, string][] = [
  [0.2, "hl-cm1"],
  [0.09, "hl-cm2"],
  [0.012, "hl-cm3"],
];

/* ---------------- Window content ---------------- */

/** A UI block that fades in during the Build beat; `i` sets its place in the 80ms stagger. */
function B({ r, i, className = "", children }: { r: Rect; i: number; className?: string; children?: ReactNode }) {
  return (
    <div className={`hl-b ${className}`} style={{ ...pos(r), ...vars({ "--i": i }) }}>
      {children}
    </div>
  );
}

/** Text that "types" in: a cover over each line steps away to the right. `cps` = seconds per character. */
function Typed({ lines, at, cps = 0.014 }: { lines: string[]; at: number; cps?: number }) {
  const starts = lines.map((_, k) => lines.slice(0, k).reduce((s, l) => s + l.length * cps + 0.04, at));
  return (
    <>
      {lines.map((l, k) => (
        <span key={l} className="hl-ty" style={vars({ "--n": l.length, "--c": `${cps}s`, "--t": `${starts[k].toFixed(2)}s` })}>
          {l}
        </span>
      ))}
    </>
  );
}

/** Small trend line with a gradient fill; `draw` animates it during the Launch beat. */
const Spark = ({ d, id }: { d: string; id: string }) => (
  <svg className="hl-tsp" viewBox="0 0 64 30" preserveAspectRatio="none">
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#8AA4FF" stopOpacity=".55" />
        <stop offset="1" stopColor="#8AA4FF" stopOpacity="0" />
      </linearGradient>
    </defs>
    <path className="hl-tsp-a" d={`${d}L64 30L0 30Z`} fill={`url(#${id})`} />
    <path className="hl-tsp-l" d={d} pathLength={1} />
  </svg>
);

const Row = ({ ini, a, b, tag }: { ini: string; a: string; b: string; tag?: string }) => (
  <span className="hl-row">
    <i className="hl-ini">{ini}</i>
    <span className="hl-row-t">
      <span>{a}</span>
      <span className="hl-mut">{b}</span>
    </span>
    {tag && <span className="hl-tag">{tag}</span>}
  </span>
);

function SaasUI() {
  return (
    <>
      <B r={[10, 10, 30, 262]} i={0} className="hl-card hl-irail">
        <i className="hl-on" />
        <i />
        <i />
        <i />
        <i />
      </B>
      <B r={[50, 10, 260, 26]} i={1} className="hl-head">
        <span className="hl-h">Overview</span>
        <span className="hl-badge">Pro plan</span>
      </B>
      <B r={[50, 44, 82, 96]} i={2} className="hl-card hl-tile">
        <span className="hl-mut">Sign-ups</span>
        <Spark id="hl-sg-a" d="M0 25L10 22L20 23L30 16L40 17L50 9L64 5" />
      </B>
      <B r={[138, 44, 82, 96]} i={3} className="hl-card hl-tile">
        <span className="hl-mut">Active plans</span>
        <span className="hl-bars hl-grow">
          <i style={{ height: "42%" }} />
          <i style={{ height: "60%" }} />
          <i style={{ height: "52%" }} />
          <i style={{ height: "86%" }} />
        </span>
      </B>
      <B r={[226, 44, 84, 96]} i={4} className="hl-card hl-tile">
        <span className="hl-mut">Renewals</span>
        <Spark id="hl-sg-b" d="M0 22L12 24L22 18L34 19L44 12L54 13L64 6" />
      </B>
      <B r={[50, 150, 260, 122]} i={5} className="hl-card hl-list">
        <Row ini="A" a="New sign-up" b="Pro plan" tag="Active" />
        <Row ini="M" a="Plan upgraded" b="Pro plan" tag="Active" />
        <Row ini="J" a="Subscription renewed" b="Pro plan" tag="Active" />
      </B>
    </>
  );
}

function AiUI() {
  return (
    <>
      <B r={[10, 10, 300, 34]} i={0} className="hl-card hl-chat-h">
        <i className="hl-bot" />
        <span>Assistant · Online</span>
        <i className="hl-live-dot" />
      </B>
      <div className="hl-bub hl-ub" style={{ right: pct(10, 320), top: pct(56, 330) }}>
        <Typed lines={["How do I reset my password?"]} at={3.65} />
      </div>
      <div className="hl-bub hl-typing" style={{ left: pct(10, 320), top: pct(100, 330) }}>
        <i />
        <i />
        <i />
      </div>
      <div className="hl-bub hl-ab" style={{ left: pct(10, 320), top: pct(100, 330) }}>
        <Typed lines={["Go to Settings, then Security,", "then Reset. Want me to send", "you the link?"]} at={4.6} />
      </div>
      <div className="hl-chip2 hl-handoff" style={{ left: pct(10, 320), top: pct(178, 330) }}>
        <Svg size="1.1em">
          <path d="M16 11a4 4 0 1 0-8 0M4 20a8 8 0 0 1 16 0" />
        </Svg>
        Hand off to team
      </div>
      <B r={[10, 232, 300, 34]} i={1} className="hl-card hl-input">
        <span className="hl-mut">Ask a question</span>
        <i className="hl-send">
          <Svg size="60%" sw={2.4}>
            <path d="M5 12h13M13 6l6 6-6 6" />
          </Svg>
        </i>
      </B>
    </>
  );
}

const LeadCard = ({ ini, a, b, className = "" }: { ini: string; a: string; b: string; className?: string }) => (
  <span className={`hl-lead ${className}`}>
    <i className="hl-ini">{ini}</i>
    <span>{a}</span>
    <span className="hl-mut">{b}</span>
  </span>
);

function SalesUI() {
  const cols: [string, [string, string, string], [string, string, string]][] = [
    ["New", ["R", "Web form", "Inbound"], ["T", "Referral", "Partner"]],
    ["Contacted", ["M", "Demo set", "Email"], ["S", "Call back", "Phone"]],
    ["Won", ["K", "Signed", "Annual"], ["L", "Upgraded", "Monthly"]],
  ];
  return (
    <>
      {cols.map(([name, c1, c2], k) => (
        <B key={name} r={[10 + 102 * k, 10, 96, 262]} i={k} className="hl-col">
          <span className="hl-colh">
            <i />
            {name}
          </span>
          <span className="hl-slot" />
          <LeadCard ini={c1[0]} a={c1[1]} b={c1[2]} />
          <LeadCard ini={c2[0]} a={c2[1]} b={c2[2]} />
        </B>
      ))}
      <B r={[14, 40, 88, 48]} i={3} className="hl-movew">
        <span className="hl-move">
          <LeadCard ini="A" a="New lead" b="WhatsApp" className="hl-lead-m" />
        </span>
      </B>
      <div className="hl-chip2 hl-fsent" style={{ left: pct(216, 320), top: pct(94, 330) }}>
        <Svg size="1.1em" sw={2.6}>
          {CHECK}
        </Svg>
        Follow-up sent
      </div>
    </>
  );
}

function PayUI() {
  return (
    <>
      <B r={[30, 8, 260, 228]} i={0} className="hl-card" />
      <B r={[44, 20, 232, 34]} i={1} className="hl-phead">
        <span className="hl-h">Pro plan</span>
        <span className="hl-mut">Monthly</span>
      </B>
      <B r={[44, 62, 232, 50]} i={2} className="hl-pm">
        <span className="hl-mut">Payment method</span>
        <span className="hl-pills">
          <i className="hl-pill hl-pill-on">
            <Svg size="60%">
              <rect x="3" y="6" width="18" height="12" rx="2" />
              <path d="M3 10h18" />
            </Svg>
          </i>
          <i className="hl-pill">
            <Svg size="60%">
              <path d="M4 8h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H4z" />
              <path d="M4 8l11-3v3M16 13.5h.01" />
            </Svg>
          </i>
          <i className="hl-pill">
            <Svg size="60%">
              <rect x="7" y="3" width="10" height="18" rx="2" />
              <path d="M11 17.5h2" />
            </Svg>
          </i>
        </span>
      </B>
      <B r={[44, 120, 232, 52]} i={3} className="hl-field">
        <span className="hl-mut">Card details</span>
        <span className="hl-inp">
          <Typed lines={["•••• •••• •••• ••••"]} at={3.75} cps={0.03} />
        </span>
      </B>
      <B r={[44, 184, 232, 38]} i={4}>
        <span className="hl-pay">
          <span className="hl-pay-l">Pay</span>
          <span className="hl-pay-c">
            <Svg size="100%" sw={2.6}>
              {CHECK}
            </Svg>
          </span>
          <i className="hl-pay-r" />
        </span>
      </B>
    </>
  );
}

const UI: Record<string, () => ReactNode> = { saas: SaasUI, ai: AiUI, sales: SalesUI, payments: PayUI };

type SceneProps = {
  modeId: string;
  toast: string;
  run: boolean;
  exiting?: boolean;
  onAnimationEnd?: (e: AnimationEvent<HTMLDivElement>) => void;
};

/** Arrow pointer used by the stylus-free presence cursors. */
const POINTER = <path d="M3 2l15 7.2-6.4 1.8L8.6 17z" />;

function Scene({ modeId, toast, run, exiting, onAnimationEnd }: SceneProps) {
  const layout = LAYOUT[modeId];
  const { draws } = PLANS[modeId];
  const Ui = UI[modeId];
  return (
    <div className={`hl-scene${exiting ? " hl-exit" : ""}`} data-run={run ? "" : undefined} onAnimationEnd={onAnimationEnd}>
      <span className="hl-live">
        <span className="hl-dep">
          <i className="hl-spin" />
          Deploying
        </span>
        <span className="hl-live-p">
          <i className="hl-live-r" />
          <i className="hl-live-d" />
          Live
        </span>
      </span>
      {/* Launch: deploy progress under the title bar */}
      <i className="hl-depl" />
      <div className="hl-content">
        <div className="hl-sketch">
          <svg className="hl-sk" viewBox="0 0 320 330" preserveAspectRatio="none">
            {layout.map((r, k) => (
              <path
                key={k}
                d={wobble(r, k)}
                pathLength={1}
                style={vars({ "--t0": `${draws[k].t0.toFixed(3)}s`, "--dd": `${draws[k].d.toFixed(3)}s` })}
              />
            ))}
          </svg>
          <span className="hl-skc">Your idea</span>
        </div>
        {/* Idea: the stylus that draws the sketch (path in PEN_CSS) */}
        <span className="hl-pen" style={vars({ "--pen": `hlPen-${modeId}` })}>
          <span className="hl-pen-i">
            <svg viewBox="0 0 24 24">
              <path className="hl-pen-sh" d="M4 23l3.4-8.6L18.6 3.2l4.4 4.4L11.8 18.8z" />
              <path className="hl-pen-b" d="M2.6 21.4l3.4-8.6L17.2 1.6l4.4 4.4L10.4 17.2z" />
              <path className="hl-pen-n" d="M2.6 21.4l3.4-8.6 4.4 4.4z" />
              <circle className="hl-pen-t" cx="2.6" cy="21.4" r="2.4" />
            </svg>
          </span>
        </span>
        <div className="hl-skel">
          <svg viewBox="0 0 320 330" preserveAspectRatio="none">
            {layout.map(([x, y, w, h], k) => (
              <rect key={k} x={x} y={y} width={w} height={h} rx={8} />
            ))}
          </svg>
          <i className="hl-shim" />
        </div>
        <div className="hl-ui">
          <Ui />
        </div>
        <div className="hl-spark" style={pos([10, 282, 76, 40])}>
          <svg viewBox="0 0 70 30" preserveAspectRatio="none">
            <defs>
              <linearGradient id="hl-spk" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#8AA4FF" stopOpacity=".5" />
                <stop offset="1" stopColor="#8AA4FF" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path className="hl-spa" d="M2 26L13 21L23 23L34 15L45 17L56 9L67 4L67 30L2 30Z" fill="url(#hl-spk)" />
            <path className="hl-spl" pathLength={1} d="M2 26L13 21L23 23L34 15L45 17L56 9L67 4" />
          </svg>
          <i className="hl-spe" />
        </div>
        <div className="hl-toast" style={pos([92, 280, 218, 42])}>
          <span className="hl-ti">
            <Svg size="58%" sw={2.8}>
              {CHECK}
            </Svg>
            {Array.from({ length: 12 }, (_, k) => (
              <i key={k} className="hl-p" style={{ transform: `rotate(${k * 30}deg)` }}>
                <b />
              </i>
            ))}
          </span>
          <span className="hl-tt">{toast}</span>
        </div>
        {/* Customers: live presence cursors moving through the product; the first one clicks */}
        <span className="hl-cur hl-cur-a">
          <span className="hl-cur-i">
            <svg viewBox="0 0 20 20">{POINTER}</svg>
            <b>Customer</b>
            <i className="hl-click" />
          </span>
        </span>
        <span className="hl-cur hl-cur-b">
          <span className="hl-cur-i">
            <svg viewBox="0 0 20 20">{POINTER}</svg>
            <b>Visitor</b>
          </span>
        </span>
      </div>
      {/* Launch: a glass reflection sweeps across the window as it goes live */}
      <i className="hl-sheen" />
    </div>
  );
}

/** Build beat: a floating editor that types this mode's code, then reports the build. Remounts per sequence. */
function Code({ modeId, run }: { modeId: string; run: boolean }) {
  const { file, lines } = CODE[modeId];
  const cps = 0.016;
  const starts = lines.map((_, k) => lines.slice(0, k).reduce((s, l) => s + l.length * cps + 0.06, 2.0));
  return (
    <div className="hl-code" data-run={run ? "" : undefined} aria-hidden="true">
      <div className="hl-code-h">
        <i />
        <i />
        <i />
        <span className="hl-code-f">{file}</span>
        <span className="hl-code-st">
          <span className="hl-code-b1">
            <i className="hl-spin" />
            Building
          </span>
          <span className="hl-code-b2">
            <Svg size="1.15em" sw={3}>
              {CHECK}
            </Svg>
            Built
          </span>
        </span>
      </div>
      <div className="hl-code-body">
        {lines.map((l, k) => {
          const toks = l.match(TOKEN) ?? [l];
          return (
            <span key={l} className="hl-ty" style={vars({ "--n": l.length, "--c": `${cps}s`, "--t": `${starts[k].toFixed(2)}s` })}>
              {toks.map((s, j) => (
                <span key={j} className={toks[j + 1] === "(" && /^[A-Za-z_]/.test(s) ? "hl-tk-f" : tokenClass(s) || undefined}>
                  {s}
                </span>
              ))}
            </span>
          );
        })}
      </div>
    </div>
  );
}

function Track({ run }: { run: boolean }) {
  return (
    <div className="hl-track" data-run={run ? "" : undefined} aria-hidden="true">
      <div className="hl-tl">
        <i className="hl-tf" />
      </div>
      <ol>
        {BEATS.map((b, i) => (
          <li key={b} className="hl-node" style={vars({ "--d": `${BEAT_STARTS[i] / 1000}s` })}>
            <span className="hl-dot">
              <i className="hl-dot-c" />
              <i className="hl-dot-k" />
              <i className="hl-dot-r" />
              <i className="hl-dot-d">
                <Svg size="100%" sw={3.4}>
                  {CHECK}
                </Svg>
              </i>
            </span>
            <span className="hl-lab">
              <span>{b}</span>
              <span className="hl-lab-c">{b}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ---------------- Component ---------------- */

const tabId = (id: string) => `hl-tab-${id}`;
const outId = (id: string) => `hl-out-${id}`;
const PANEL = "hl-panel";
/** Entrance accents length (globals.css, `[data-in]`); the sequence never starts before they end. */
const ENTRANCE_MS = 1000;
/** Share of the stage that must be on screen before the entrance and loop start. */
const START_RATIO = 0.35;
/** Wide layout (orbit with connectors); below it phones and small tablets get chips above the window. */
const WIDE = "(min-width: 768px)";

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Cur = { key: number; mode: number };
type Geo = { w: number; h: number; links: { d: string; p: [number, number]; q: [number, number] }[] };

export default function HeroLaunchScene() {
  /** key 0 = the server-rendered static "built" state; every later key is a running sequence. */
  const [cur, setCur] = useState<Cur>({ key: 0, mode: 0 });
  const [prev, setPrev] = useState<Cur | null>(null);
  const [auto, setAuto] = useState(true);
  const [play, setPlay] = useState(false);
  const [entered, setEntered] = useState(false);
  const [geo, setGeo] = useState<Geo | null>(null);
  const curRef = useRef(cur);
  const playRef = useRef(false);
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  const links = useRef<SVGSVGElement>(null);
  const sats = useRef<HTMLDivElement>(null);
  const center = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const mode = HERO_MODES[cur.mode];

  /**
   * Start a fresh sequence of mode `m`, crossfading out the current one. The outgoing scene only stays
   * while playing: before that (and with reduced motion) nothing animates it out, so the swap is instant.
   */
  const go = useCallback((m: number) => {
    const c = curRef.current;
    const next = { key: c.key + 1, mode: m };
    curRef.current = next;
    setPrev(playRef.current ? c : null);
    setCur(next);
  }, []);

  // Entrance + sequence start the first time the stage is at least 35% visible; the sequence waits for the
  // entrance and an idle moment. Everything pauses while off-screen or in a hidden tab.
  useEffect(() => {
    const el = root.current;
    const st = stage.current;
    if (!el || !st) return;
    const reduce = reducedMotion();
    let inView = false;
    let started = false;
    let timer = 0;
    let idleId = 0;
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    // Scroll reveal fallback: only arm it (hide the stage) when CSS can't do it and the stage is still below.
    const fallback = !reduce && !CSS.supports("animation-timeline: view()");
    if (fallback && st.getBoundingClientRect().top > window.innerHeight) el.dataset.rv = "";
    const start = () => {
      if (reduce || started) return;
      started = true;
      setEntered(true);
      timer = window.setTimeout(() => {
        const run = () => {
          playRef.current = true;
          setPlay(true);
          if (curRef.current.key === 0) go(curRef.current.mode);
        };
        idleId = w.requestIdleCallback ? w.requestIdleCallback(run, { timeout: 1500 }) : window.setTimeout(run, 200);
      }, ENTRANCE_MS);
    };
    const sync = () => {
      if (!inView || document.hidden) el.dataset.paused = "";
      else delete el.dataset.paused;
    };
    const io = new IntersectionObserver(
      ([e]) => {
        inView = e.isIntersecting;
        if (inView && el.dataset.rv === "") el.dataset.rv = "in";
        sync();
        // A stage taller than the viewport can never reach 35%; then start once it fills most of the screen.
        const need = Math.min(START_RATIO, (window.innerHeight * 0.8) / Math.max(1, e.boundingClientRect.height));
        if (inView && e.intersectionRatio >= need - 0.001) start();
      },
      { threshold: [0, 0.1, 0.2, 0.3, START_RATIO, 0.5, 0.75, 1] },
    );
    io.observe(st);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      clearTimeout(timer);
      if (w.cancelIdleCallback) w.cancelIdleCallback(idleId);
      else clearTimeout(idleId);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [go]);

  // Connector geometry and spotlight offsets, from layout boxes (offset*, so transforms don't skew them).
  useEffect(() => {
    const st = stage.current;
    const win = center.current;
    if (!st || !win) return;
    const wide = window.matchMedia(WIDE);
    const measure = () => {
      if (!wide.matches) return setGeo(null);
      const wx = win.offsetLeft, wy = win.offsetTop, ww = win.offsetWidth, wh = win.offsetHeight;
      win.style.setProperty("--ox", `${wx}px`);
      win.style.setProperty("--oy", `${wy}px`);
      const out: Geo["links"] = [];
      tabs.current.forEach((b, i) => {
        if (!b) return;
        const sx = b.offsetLeft, sy = b.offsetTop, sw = b.offsetWidth, sh = b.offsetHeight;
        b.style.setProperty("--ox", `${sx}px`);
        b.style.setProperty("--oy", `${sy}px`);
        // Left column: Launch a SaaS (0), Automate my sales (2). Right column: AI assistant (1), Get paid (3).
        const left = i % 2 === 0;
        const top = i < 2;
        // From the satellite's inner side to the window's side: a horizontal-leaning S curve.
        const p: [number, number] = [left ? sx + sw : sx, sy + sh / 2];
        const q: [number, number] = [left ? wx : wx + ww, top ? wy + wh * 0.3 : wy + wh * 0.66];
        const r = (n: number) => Math.round(n * 10) / 10;
        const mid = (p[0] + q[0]) / 2;
        out.push({ p, q, d: `M${r(p[0])} ${r(p[1])}C${r(mid)} ${r(p[1])} ${r(mid)} ${r(q[1])} ${r(q[0])} ${r(q[1])}` });
      });
      setGeo({ w: st.offsetWidth, h: st.offsetHeight, links: out });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(st);
    wide.addEventListener("change", measure);
    return () => {
      ro.disconnect();
      wide.removeEventListener("change", measure);
    };
  }, []);

  // Pointer: parallax (translate3d, max 14px) + spotlight (--mx/--my), one listener, one rAF loop.
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const wide = window.matchMedia(WIDE);
    if (!fine.matches || reducedMotion()) return;
    const MAX = 14;
    const layers: [() => HTMLElement | SVGElement | null, number][] = [
      [() => glow.current, 0.2],
      [() => links.current, 1],
      [() => sats.current, 1],
      [() => center.current, 0.4],
    ];
    let tx = 0, ty = 0, x = 0, y = 0, mx = -999, my = -999, raf = 0, dirty = false;
    const clamp = (v: number) => Math.max(-1, Math.min(1, v));
    const render = () => {
      x += (tx - x) * 0.1;
      y += (ty - y) * 0.1;
      const settled = Math.abs(tx - x) < 0.05 && Math.abs(ty - y) < 0.05;
      if (settled) {
        x = tx;
        y = ty;
      }
      for (const [get, f] of layers) {
        const el = get();
        if (el) el.style.transform = x === 0 && y === 0 ? "" : `translate3d(${(x * f).toFixed(2)}px,${(y * f).toFixed(2)}px,0)`;
      }
      if (dirty && stage.current) {
        stage.current.style.setProperty("--mx", `${mx}px`);
        stage.current.style.setProperty("--my", `${my}px`);
        dirty = false;
      }
      raf = settled && !dirty ? 0 : requestAnimationFrame(render);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(render);
    };
    const move = (e: PointerEvent) => {
      const st = stage.current;
      if (e.pointerType === "touch" || !st) return;
      if (!wide.matches || root.current?.dataset.paused !== undefined) {
        tx = ty = 0;
        mx = my = -999;
      } else {
        const r = st.getBoundingClientRect();
        tx = clamp((e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2)) * MAX;
        ty = clamp((e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2)) * MAX;
        const near = e.clientX > r.left - 240 && e.clientX < r.right + 240 && e.clientY > r.top - 240 && e.clientY < r.bottom + 240;
        mx = near ? Math.round(e.clientX - r.left) : -999;
        my = near ? Math.round(e.clientY - r.top) : -999;
      }
      dirty = true;
      kick();
    };
    const reset = () => {
      tx = ty = 0;
      mx = my = -999;
      dirty = true;
      kick();
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("mouseleave", reset);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("mouseleave", reset);
      for (const [get] of layers) {
        const el = get();
        if (el) el.style.transform = "";
      }
    };
  }, []);

  /** End of the 8s sequence: next mode while auto-cycling, otherwise replay the chosen one. */
  const onSceneEnd = (e: AnimationEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget || e.animationName !== "hlClock") return;
    const m = curRef.current.mode;
    go(auto ? (m + 1) % HERO_MODES.length : m);
  };

  const onExitEnd = (e: AnimationEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget && e.animationName === "hlExit") setPrev(null);
  };

  const select = (i: number, focus = false) => {
    setAuto(false);
    if (focus) tabs.current[i]?.focus();
    if (i === curRef.current.mode) return;
    go(i);
    track("hero_mode_select", { mode: HERO_MODES[i].label });
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const next = tabKeyTarget(e.key, i, HERO_MODES.length);
    if (next === null) return;
    e.preventDefault();
    select(next, true);
  };

  const prevMode = prev ? HERO_MODES[prev.mode] : null;

  return (
    <div
      ref={root}
      className="hls"
      data-in={entered ? "" : undefined}
      data-play={play ? "" : undefined}
      data-auto={auto ? "" : undefined}
      data-mode={mode.id}
    >
      {/* per-mode stylus paths for the Idea beat, generated from LAYOUT so pen and strokes stay in sync */}
      <style dangerouslySetInnerHTML={{ __html: PEN_CSS }} />
      <div ref={stage} className="hl-stage">
        <i className="hl-veil" aria-hidden="true" />
        <div ref={glow} className="hl-glow" aria-hidden="true">
          <i className="hl-dots" />
          <i className="hl-dots hl-dots-lit" />
          <i className="hl-grain" />
        </div>

        <svg
          ref={links}
          className="hl-links"
          viewBox={geo ? `0 0 ${geo.w} ${geo.h}` : "0 0 1 1"}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {geo?.links.map((l, k) => (
            <g key={k} className="hl-link" data-on={k === cur.mode ? "" : undefined} style={vars({ "--k": k })}>
              <defs>
                <linearGradient id={`hl-lg-${k}`} gradientUnits="userSpaceOnUse" x1={l.p[0]} y1={l.p[1]} x2={l.q[0]} y2={l.q[1]}>
                  <stop offset="0" stopColor="#fff" stopOpacity=".18" />
                  <stop offset="1" stopColor="#D4FF3F" stopOpacity=".5" />
                </linearGradient>
              </defs>
              <path className="hl-l0" d={l.d} pathLength={1} stroke={`url(#hl-lg-${k})`} />
              <path className="hl-l1" d={l.d} />
              {COMET.map(([len, cls]) => (
                <path key={cls} className={`hl-cm ${cls}`} d={l.d} pathLength={1} style={vars({ "--L": len })} />
              ))}
              <circle className="hl-nd" cx={l.q[0]} cy={l.q[1]} r={4} />
            </g>
          ))}
        </svg>

        <div ref={center} className="hl-center">
          {/* data-cam alternates per sequence so the camera move (globals.css hlCamA / hlCamB) restarts with it */}
          <div
            className="hl-win"
            role="tabpanel"
            id={PANEL}
            aria-labelledby={tabId(mode.id)}
            aria-describedby={outId(mode.id)}
            data-cam={cur.key % 2 ? "a" : "b"}
          >
            <div className="hl-chrome" aria-hidden="true">
              <div className="hl-bar">
                <i></i>
                <i></i>
                <i></i>
                <span>Your product</span>
              </div>
              {prev && prevMode && (
                <Scene key={`s-${prev.key}`} modeId={prevMode.id} toast={prevMode.toast} run={prev.key > 0} exiting onAnimationEnd={onExitEnd} />
              )}
              <Scene key={`s-${cur.key}`} modeId={mode.id} toast={mode.toast} run={cur.key > 0} onAnimationEnd={onSceneEnd} />
            </div>
          </div>
          <Code key={`c-${cur.key}`} modeId={mode.id} run={cur.key > 0} />
        </div>

        <div ref={sats} className="hl-sats" role="tablist" aria-label="What do you want to build?">
          {HERO_MODES.map((m, i) => (
            <button
              key={m.id}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={tabId(m.id)}
              className={`hl-sat hl-sat-${i}`}
              aria-selected={i === cur.mode}
              aria-controls={PANEL}
              tabIndex={i === cur.mode ? 0 : -1}
              onClick={() => select(i)}
              onFocus={() => select(i)}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") select(i);
              }}
              onKeyDown={(e) => onKeyDown(e, i)}
              style={vars({ "--fd": FLOAT_S[i] })}
            >
              <span className="hl-sat-in">
                <span className="hl-sat-ic">
                  <Svg size="56%">{ICONS[m.id]}</Svg>
                </span>
                <span className="hl-sat-l">{m.label}</span>
                <i className="hl-sat-m" aria-hidden="true" />
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="hl-meta">
        <Track key={`t-${cur.key}`} run={cur.key > 0} />
        <div className="hl-outs">
          {HERO_MODES.map((m, i) => (
            <p key={m.id} id={outId(m.id)} className="hl-out" data-on={i === cur.mode ? "" : undefined}>
              {m.outcome}
            </p>
          ))}
        </div>
        <p className="hl-cap mono">Illustrative preview of what I build</p>
        <HireButton
          source={SCENE_SOURCE}
          defaultService={mode.service}
          heroChoice={mode.label}
          className="hl-start"
          onClick={() => track("hero_plan_click", { mode: mode.label })}
        >
          Start with this →
        </HireButton>
      </div>
    </div>
  );
}
