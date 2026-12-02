import React, { useEffect, useMemo, useRef, useState } from "react";
import Section from "./Section";
import data from "../data/practice.json";
import { DUE_LEVEL, buildPractice, fmtDay, monthStarts, todayDay } from "../lib/practiceModel";
import { GITHUB } from "../data/site";
import "../styles/Practice.css";

const REPO = `${GITHUB}/daily-dsa-practice`;
const PAD = { l: 40, r: 14, t: 26, b: 26 };
const TAIL = 4; // days of empty axis after "today"

/* Width of an element, kept current — the charts are drawn at real pixel size
   so their text stays readable on a phone. */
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

const path = (pts, fx, fy) =>
  pts.map((p, i) => `${i ? "L" : "M"}${fx(p.day).toFixed(1)},${fy(p).toFixed(1)}`).join("");

function Axis({ x, from, to, y }) {
  return monthStarts(from, to).map((m) => (
    <text key={m.day} x={x(m.day)} y={y + 16} className="p-tick">
      {m.label}
    </text>
  ));
}

/* ---------- 1. memory curves ---------- */
function MemoryCurves({ model, today, sel, onSelect, width }) {
  const H = 320;
  const end = today + TAIL;
  const x = (d) => PAD.l + ((d - model.start) / (end - model.start)) * (width - PAD.l - PAD.r);
  const bottom = H - PAD.b;

  /* Reviews land on schedule, so recall rarely falls far. Zoom the vertical
     axis to the range the data actually uses instead of wasting it on 0–50%. */
  const lowest = Math.min(...model.items.flatMap((i) => i.points.map((p) => p.r)));
  const yMin = Math.min(0.8, Math.floor(lowest * 10) / 10);
  const yr = (r) => PAD.t + ((1 - r) / (1 - yMin)) * (bottom - PAD.t);
  const ticks = [];
  for (let r = 1; r >= yMin - 1e-9; r -= 0.1) ticks.push(Math.round(r * 10) / 10);

  const ordered = [...model.items].sort((a, b) => (a.id === sel ? 1 : b.id === sel ? -1 : 0));

  return (
    <svg
      className="p-svg"
      width={width}
      height={H}
      role="img"
      aria-label={`Recall curves for ${model.items.length} problems. Average recall today is ${Math.round(
        model.stats.averageNow * 100
      )} percent; ${model.stats.due} are due for review.`}
    >
      {ticks.map((r) => (
        <g key={r}>
          <line x1={PAD.l} x2={width - PAD.r} y1={yr(r)} y2={yr(r)} className={r === DUE_LEVEL ? "p-due-line" : "p-grid"} />
          <text x={PAD.l - 6} y={yr(r) + 3} className="p-tick" textAnchor="end">
            {Math.round(r * 100)}%
          </text>
        </g>
      ))}
      <text x={PAD.l} y={PAD.t - 3} className="p-axis-title">recall · dashed line = 90%</text>
      <Axis x={x} from={model.start} to={end} y={bottom} />

      {ordered.map((it) => {
        const active = it.id === sel;
        const halo = active ? (
          <path key={`${it.id}-halo`} d={path(it.points, (d) => x(d), (p) => yr(p.r))} className="p-halo" />
        ) : null;
        const cls = `p-curve ${it.state} ${active ? "sel" : sel ? "dim" : ""}`;
        return (
          <React.Fragment key={it.id}>
            {halo}
            <path d={path(it.points, (d) => x(d), (p) => yr(p.r))} className={cls} />
            <path
              d={path(it.points, (d) => x(d), (p) => yr(p.r))}
              className="p-hit"
              onMouseEnter={() => onSelect(it.id)}
              onClick={() => onSelect(it.id)}
            />
          </React.Fragment>
        );
      })}

      <path d={path(model.average, (d) => x(d), (p) => yr(p.r))} className="p-avg" />

      <line x1={x(today)} x2={x(today)} y1={PAD.t} y2={bottom} className="p-today" />
      <text x={x(today) - 5} y={PAD.t + 9} className="p-today-label" textAnchor="end">
        TODAY
      </text>
      {model.items
        .filter((i) => i.state === "due")
        .map((i) => (
          <circle key={i.id} cx={x(today)} cy={yr(i.recall)} r={3.5} className="p-due-dot" />
        ))}
    </svg>
  );
}

/* ---------- 2. position and velocity ---------- */
function Velocity({ model, today, width }) {
  const H = 330;
  const end = today + TAIL;
  const x = (d) => PAD.l + ((d - model.start) / (end - model.start)) * (width - PAD.l - PAD.r);

  const A = { top: 14, bottom: 140 };
  const B = { top: 196, bottom: 296 };
  const nMax = Math.max(...model.cumulative.map((c) => c.n));
  const wMax = Math.max(...model.weeks.map((w) => w.solves), 1);
  const ya = (n) => A.bottom - (n / nMax) * (A.bottom - A.top);
  const yb = (n) => B.bottom - (n / wMax) * (B.bottom - B.top);

  /* f(t) as a step line: it only rises on the days something was solved. */
  const steps = model.cumulative
    .map((c, i) => {
      const prev = model.cumulative[i - 1];
      return prev && prev.n !== c.n
        ? `L${x(c.day).toFixed(1)},${ya(prev.n).toFixed(1)}L${x(c.day).toFixed(1)},${ya(c.n).toFixed(1)}`
        : i
        ? `L${x(c.day).toFixed(1)},${ya(c.n).toFixed(1)}`
        : `M${x(c.day).toFixed(1)},${ya(c.n).toFixed(1)}`;
    })
    .join("");

  const bw = Math.max(2, (x(model.start + 7) - x(model.start)) * 0.62);
  const mid = (w) => x(w.start + 3.5);

  return (
    <svg
      className="p-svg"
      width={width}
      height={H}
      role="img"
      aria-label={`${model.stats.solved} problems solved since ${fmtDay(model.start, true)}, plotted as a running total and per week.`}
    >
      {/* f(t) */}
      <text x={PAD.l} y={A.top - 2} className="p-axis-title">total solved</text>
      {[0, nMax].map((n) => (
        <g key={n}>
          <line x1={PAD.l} x2={width - PAD.r} y1={ya(n)} y2={ya(n)} className="p-grid" />
          <text x={PAD.l - 6} y={ya(n) + 3} className="p-tick" textAnchor="end">{n}</text>
        </g>
      ))}
      <Axis x={x} from={model.start} to={end} y={A.bottom} />
      <path d={steps} className="p-step" />
      <text x={x(today) - 6} y={ya(nMax) - 6} className="p-end-label" textAnchor="end">{nMax}</text>

      {/* f'(t) */}
      <text x={PAD.l} y={B.top - 12} className="p-axis-title">solved per week</text>
      {[0, wMax].map((n) => (
        <g key={n}>
          <line x1={PAD.l} x2={width - PAD.r} y1={yb(n)} y2={yb(n)} className="p-grid" />
          <text x={PAD.l - 6} y={yb(n) + 3} className="p-tick" textAnchor="end">{n}</text>
        </g>
      ))}
      <Axis x={x} from={model.start} to={end} y={B.bottom} />
      {model.weeks.map((w) => (
        <rect
          key={w.start}
          x={mid(w) - bw / 2}
          y={yb(w.solves)}
          width={bw}
          height={Math.max(0, B.bottom - yb(w.solves))}
          className={`p-bar ${w.partial ? "partial" : ""}`}
        />
      ))}
      <line x1={x(today)} x2={x(today)} y1={B.top} y2={B.bottom} className="p-today" />
    </svg>
  );
}

/* ---------- section ---------- */
export default function Practice() {
  const today = useMemo(() => todayDay(), []);
  const model = useMemo(() => buildPractice(data, today), [today]);
  const [sel, setSel] = useState(model.order[0]?.id ?? null);
  const [ref, width] = useWidth();

  const cur = model.items.find((i) => i.id === sel);
  const total = model.items.length;

  return (
    <Section index="04" label="PRACTICE">
      <div className="practice" ref={ref}>
        <p className="p-lead">
          A scheduler I wrote brings every problem back after 1, 2, 4, 8, 15 and 30 days. This is
          its real data.
        </p>

        <div className="p-stats">
          <div><b>{model.stats.solved}</b><span>problems solved</span></div>
          <div><b>{model.stats.reviews}</b><span>revisions logged</span></div>
          <div><b>{model.stats.graduated}</b><span>finished all six reviews</span></div>
          <div><b className={model.stats.due ? "ok" : ""}>{model.stats.due}</b><span>due for review today</span></div>
        </div>

        {/* 1 */}
        <h3 className="p-h">
          <i>1</i> Memory curves
        </h3>
        <p className="p-sub">
          Each line is a problem: recall fades, then resets when I revise it. Amber means due
          today. Hover a line to inspect it.
        </p>
        <MemoryCurves model={model} today={today} sel={sel} onSelect={setSel} width={width} />

        {(() => {
          const chip = (i) => (
            <button
              type="button"
              key={i.id}
              className={`p-chip ${i.state} ${i.id === sel ? "on" : ""}`}
              aria-pressed={i.id === sel}
              onClick={() => setSel(i.id)}
            >
              {i.title}
            </button>
          );
          const due = model.order.filter((i) => i.state === "due");
          return (
            <>
              {due.length > 0 && (
                <div className="p-chips">
                  <span className="k">DUE TODAY</span>
                  {due.map(chip)}
                </div>
              )}
              <details className="p-all">
                <summary>All {total} problems</summary>
                <div className="p-chips">{model.order.map(chip)}</div>
              </details>
            </>
          );
        })()}

        {cur && (
          <div className="p-detail" aria-live="polite">
            <div>
              <h4>{cur.title}</h4>
              <p>
                {[cur.pattern, cur.difficulty, cur.status && `solved ${cur.status.toLowerCase()}ly`.replace("hintly", "with a hint")]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
            <div className="p-rungs" aria-label={`${cur.rung} of 6 reviews done`}>
              {Array.from({ length: 6 }, (_, k) => (
                <i key={k} className={k < cur.rung ? "done" : ""} />
              ))}
              <span>{cur.rung}/6 reviews</span>
            </div>
            <div>
              <span className="k">RECALL NOW</span>
              <b>{Math.round(cur.recall * 100)}%</b>
            </div>
            <div>
              <span className="k">NEXT REVIEW</span>
              <b className={cur.state === "due" ? "ok" : ""}>
                {cur.graduated
                  ? "graduated"
                  : cur.state === "due"
                  ? cur.overdue ? `due · ${cur.overdue}d overdue` : "due today"
                  : fmtDay(cur.nextDue)}
              </b>
            </div>
          </div>
        )}

        {/* 2 */}
        <h3 className="p-h">
          <i>2</i> Position and velocity
        </h3>
        <p className="p-sub">
          Total solved over time, and how many per week. The flat stretches are real.
        </p>
        <Velocity model={model} today={today} width={width} />

        <p className="p-split">
          {model.split.filter((x) => x.n).map((x, i) => (
            <span key={x.key}>
              {i ? " · " : ""}
              <b>{x.n}</b> {x.key === "Hint" ? "with a hint" : x.key === "Independent" ? "on my own" : "from the solution"}
            </span>
          ))}
        </p>

        <p className="p-note">
          The curves are a model, not a measurement: they assume 90% recall on each review day.
          Dates and results come from my{" "}
          <a href={REPO} target="_blank" rel="noreferrer">daily-dsa-practice ↗</a> repo; no solution
          code is exported.
        </p>
      </div>
    </Section>
  );
}
