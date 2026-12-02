import React, { useEffect, useMemo, useRef, useState } from "react";
import { WORK } from "../data/work";
import "../styles/ProjectMap.css";

/* "Which of my projects fits your problem?" — a hand-placed map of the work.
   Pick a need (or drag the marker); the nearest project lights up and can be
   opened below. Distance is plain Euclidean distance on the 0–1 map. */

const NEEDS = [
  { label: "An AI agent", at: { x: 0.5, y: 0.9 } },
  { label: "A reliable backend", at: { x: 0.74, y: 0.22 } },
  { label: "A polished front end", at: { x: 0.14, y: 0.2 } },
  { label: "Data & analytics", at: { x: 0.78, y: 0.56 } },
];

const PAD = { l: 14, r: 14, t: 16, b: 38 };
const clamp = (v) => Math.min(1, Math.max(0, v));

function useWidth() {
  const ref = useRef(null);
  const [w, setW] = useState(720);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.floor(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w];
}

export default function ProjectMap({ onOpen }) {
  const [at, setAt] = useState(NEEDS[0].at);
  const [need, setNeed] = useState(NEEDS[0].label);
  const [ref, W] = useWidth();
  const svgRef = useRef(null);
  const dragging = useRef(false);

  const H = Math.round(Math.min(260, Math.max(220, W * 0.4)));
  const x0 = PAD.l, x1 = W - PAD.r, y0 = PAD.t, y1 = H - PAD.b;
  const narrow = W < 540;
  const px = (x) => x0 + x * (x1 - x0);
  const py = (y) => y1 - y * (y1 - y0);

  const nearest = useMemo(() => {
    let best = null;
    for (const p of WORK) {
      const d = Math.hypot(p.pos.x - at.x, p.pos.y - at.y);
      if (!best || d < best.d) best = { p, d };
    }
    return best.p;
  }, [at]);

  const place = (e) => {
    const r = svgRef.current.getBoundingClientRect();
    setAt({
      x: clamp((e.clientX - r.left - x0) / (x1 - x0)),
      y: clamp(1 - (e.clientY - r.top - y0) / (y1 - y0)),
    });
    setNeed(null);
  };

  const onKey = (e) => {
    const step = 0.05;
    const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }[e.key];
    if (!d) return;
    e.preventDefault();
    setAt((a) => ({ x: clamp(a.x + d[0]), y: clamp(a.y + d[1]) }));
    setNeed(null);
  };

  return (
    <div className="pm" ref={ref}>
      <div className="pm-head">
        <h3>Which project fits your problem?</h3>
        <p>Pick what you need, or drag the marker anywhere on the map.</p>
      </div>

      <div className="pm-needs">
        <span className="pm-k">I NEED</span>
        {NEEDS.map((n) => (
          <button
            type="button"
            key={n.label}
            className={need === n.label ? "on" : ""}
            onClick={() => {
              setAt(n.at);
              setNeed(n.label);
            }}
          >
            {n.label}
          </button>
        ))}
      </div>

      <svg
        ref={svgRef}
        className="pm-svg"
        width={W}
        height={H}
        role="group"
        aria-label="Map of my projects. Horizontal axis: interfaces to data and systems. Vertical axis: no AI to agentic AI."
        onPointerDown={(e) => {
          dragging.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          place(e);
        }}
        onPointerMove={(e) => dragging.current && place(e)}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
      >
        <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} className="pm-frame" />
        <line x1={px(0.5)} x2={px(0.5)} y1={y0} y2={y1} className="pm-cross" />
        <line x1={x0} x2={x1} y1={py(0.5)} y2={py(0.5)} className="pm-cross" />

        <text x={x0 + 8} y={y0 + 16} className="pm-axis">▲ AGENTIC AI</text>
        <text x={x0 + 8} y={y1 - 8} className="pm-axis">NO AI</text>
        <text x={x0} y={H - 12} className="pm-axis">◀ INTERFACES</text>
        <text x={x1} y={H - 12} className="pm-axis" textAnchor="end">DATA &amp; SYSTEMS ▶</text>

        <line
          x1={px(at.x)}
          y1={py(at.y)}
          x2={px(nearest.pos.x)}
          y2={py(nearest.pos.y)}
          className="pm-link"
        />

        {WORK.map((p) => {
          const on = p.n === nearest.n;
          const cx = px(p.pos.x);
          const cy = py(p.pos.y);
          /* Wide: label to the side. Narrow: label above, kept inside the frame. */
          const anchor = narrow
            ? cx < x0 + 44 ? "start" : cx > x1 - 44 ? "end" : "middle"
            : cx > x1 - 120 ? "end" : "start";
          const lx = narrow ? (anchor === "start" ? cx - 5 : anchor === "end" ? cx + 5 : cx) : cx + (anchor === "end" ? -12 : 12);
          const ly = narrow ? cy - 13 : cy + 4;
          return (
            <g key={p.n} className={`pm-dot ${on ? "on" : ""}`}>
              <circle cx={cx} cy={cy} r={on ? 7 : 5} />
              <text x={lx} y={ly} textAnchor={anchor}>
                {p.short}
              </text>
            </g>
          );
        })}

        <g
          className="pm-you"
          tabIndex={0}
          role="img"
          aria-label={`Your need, at ${Math.round(at.x * 100)} percent toward data and systems and ${Math.round(
            at.y * 100
          )} percent toward agentic AI. Use arrow keys to move. Closest project: ${nearest.title}.`}
          onKeyDown={onKey}
        >
          <circle cx={px(at.x)} cy={py(at.y)} r={11} className="pm-halo" />
          <rect x={px(at.x) - 5} y={py(at.y) - 5} width={10} height={10} transform={`rotate(45 ${px(at.x)} ${py(at.y)})`} />
        </g>
      </svg>

      <div className="pm-result" aria-live="polite">
        <div>
          <span className="pm-k">CLOSEST</span>
          <b>{nearest.title}</b>
          <em>{nearest.kind}</em>
        </div>
        <button type="button" onClick={() => onOpen(nearest.n)}>
          OPEN THE PROJECT ↓
        </button>
      </div>

      <p className="pm-note">
        I placed these by hand from what each project is. It is my own judgement, not a trained
        model.
      </p>
    </div>
  );
}
