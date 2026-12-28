import { defaultSteps } from "./Process";
import CurveMotion from "./process/CurveMotion";
import { curveX } from "./process/curve";
import "./process/process.css";

const N = defaultSteps.length;
// Drawn in a stretched box: x runs -1..1 across it, y is one unit per step.
const path = `M${Array.from({ length: N * 24 + 1 }, (_, i) => `${curveX(i / 24).toFixed(4)} ${(i / 24).toFixed(4)}`).join("L")}`;

const Line = ({ className }: { className: string }) => (
  <svg className={className} viewBox={`-1 0 2 ${N}`} preserveAspectRatio="none" fill="none" aria-hidden="true">
    <path d={path} vectorEffect="non-scaling-stroke" />
  </svg>
);

/** Homepage process: a winding vertical line that draws itself on scroll; each step pops out as the line reaches it. */
export default function ProcessCurve() {
  return (
    <section id="process" className="pc" aria-labelledby="process-title">
      <div className="wrap">
        <h2 id="process-title" className="disp">
          Clear steps, no surprises.
        </h2>
        <CurveMotion>
          <div className="pc-line" aria-hidden="true">
            <Line className="pc-base" />
            <Line className="pc-ink" />
            <i className="pc-ball" />
          </div>
          <ol>
            {defaultSteps.map((s) => (
              <li key={s.title} className="pc-step">
                <span className="pc-node" aria-hidden="true">
                  <svg viewBox="0 0 24 24">{s.icon}</svg>
                </span>
                <div className="pc-text">
                  <h3 className="disp">{s.title}</h3>
                  <p>{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </CurveMotion>
      </div>
    </section>
  );
}
