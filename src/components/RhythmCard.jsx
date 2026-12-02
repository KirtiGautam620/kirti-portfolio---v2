import React, { useMemo, useState } from "react";
import rhythm from "../data/rhythm.json";
import "../styles/RhythmCard.css";

/* "When I build": my commits by hour of day (IST) as a 24-hour clock, midnight
   at the top. Each bar is one hour; its length is how many commits landed then.
   Data comes from scripts/export-rhythm.mjs — hour counts only. */

const R0 = 0.34; // inner radius, where the bars start
const LEN = 0.5; // longest bar
const STEP = (Math.PI * 2) / 24;

const hh = (h) => String(((h % 24) + 24) % 24).padStart(2, "0");

/* A bar as a small annular sector, from radius a to b around hour h. */
function sector(h, a, b, half) {
  const c = (h + 0.5) * STEP - Math.PI / 2;
  const pt = (r, t) => `${(Math.cos(t) * r).toFixed(4)},${(Math.sin(t) * r).toFixed(4)}`;
  return `M${pt(a, c - half)}L${pt(b, c - half)}L${pt(b, c + half)}L${pt(a, c + half)}Z`;
}

/* After 10pm and before 4am. */
const NIGHT = [22, 23, 0, 1, 2, 3];

/* Busiest run of `span` consecutive hours, wrapping past midnight. */
function bestWindow(hours, span) {
  let best = null;
  for (let s = 0; s < 24; s++) {
    const idx = Array.from({ length: span }, (_, i) => (s + i) % 24);
    const sum = idx.reduce((n, i) => n + hours[i], 0);
    if (!best || sum > best.sum) best = { start: s, sum, idx };
  }
  return best;
}

export default function RhythmCard() {
  const { hours, total, repos, first, last } = rhythm;
  const [hover, setHover] = useState(null);

  const { max, main, night } = useMemo(
    () => ({
      max: Math.max(...hours),
      main: bestWindow(hours, 3),
      night: Math.round((NIGHT.reduce((n, h) => n + hours[h], 0) / total) * 100),
    }),
    [hours, total]
  );

  const label = (w) => `${hh(w.start)}:00–${hh(w.start + 3)}:00`;
  const from = first.slice(0, 4);
  const to = last.slice(0, 4);

  return (
    <figure className="rh">
      <header>
        <span className="rh-title">
          <i /> WHEN I BUILD
        </span>
        <span className="rh-sub">commits by hour · IST</span>
      </header>

      <svg
        viewBox="-1 -1 2 2"
        role="img"
        aria-label={`My ${total} commits by hour of day. Busiest ${label(main)}, and ${night} percent land after 10pm.`}
        onPointerLeave={() => setHover(null)}
      >
        {Array.from({ length: 24 }, (_, h) => {
          const t = h * STEP - Math.PI / 2;
          const major = h % 6 === 0;
          const a = major ? 0.88 : 0.9;
          return (
            <line
              key={h}
              x1={Math.cos(t) * a}
              y1={Math.sin(t) * a}
              x2={Math.cos(t) * 0.93}
              y2={Math.sin(t) * 0.93}
              className={`rh-mark ${major ? "major" : ""}`}
            />
          );
        })}
        <circle r={R0} className="rh-ring" />
        <circle r={R0 + LEN} className="rh-ring out" />

        {hours.map((n, h) => {
          const len = (n / max) * LEN;
          const kind = main.idx.includes(h) ? "peak" : NIGHT.includes(h) ? "night" : "";
          return (
            <g key={h}>
              <path
                d={sector(h, R0 + 0.015, R0 + 0.015 + Math.max(0.012, len), STEP * 0.3)}
                className={`rh-bar ${kind} ${hover === h ? "on" : ""}`}
              />
              <path
                d={sector(h, R0, 1, STEP * 0.5)}
                className="rh-hit"
                onPointerEnter={() => setHover(h)}
                onPointerDown={() => setHover(h)}
              />
            </g>
          );
        })}

        {[[0, "12am"], [6, "6am"], [12, "12pm"], [18, "6pm"]].map(([h, name]) => {
          const t = h * STEP - Math.PI / 2;
          return (
            <text key={h} x={Math.cos(t) * 1.05} y={Math.sin(t) * 1.05 + 0.025} className="rh-tick" textAnchor="middle">
              {name}
            </text>
          );
        })}

        <text y={hover === null ? -0.02 : -0.07} className="rh-center-n" textAnchor="middle">
          {hover === null ? total : hours[hover]}
        </text>
        <text y={hover === null ? 0.1 : 0.05} className="rh-center-l" textAnchor="middle">
          {hover === null ? "COMMITS" : `AT ${hh(hover)}:00–${hh(hover + 1)}:00`}
        </text>
        {hover === null && (
          <text y={0.18} className="rh-center-s" textAnchor="middle">
            {repos} REPOS · {from}–{to}
          </text>
        )}
      </svg>

      <figcaption>
        <p>
          <i className="k peak" /> Busiest <b>{label(main)}</b>
          <br />
          <i className="k night" /> <b>{night}%</b> of my commits land after 10pm
        </p>
        <small>Counted from my own GitHub repos. Hover a bar for the hour.</small>
      </figcaption>
    </figure>
  );
}
