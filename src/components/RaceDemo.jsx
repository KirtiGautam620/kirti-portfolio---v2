import React, { useEffect, useMemo, useRef, useState } from "react";
import { runBoth } from "../lib/raceEngine";
import "../styles/RaceDemo.css";

/* A store scene inside Reneo's card: 1 item left, 10 people press BUY at once.
   Left box updates stock in two steps (the bug), right box in one (Reneo). */

const BUYERS = 10;
const STOCK = 1;
const PLAY_MS = 2600;

const TEST_URL =
  "https://github.com/KirtiGautam620/reneo/blob/main/server/tests/concurrency.test.ts";
const SQL_URL =
  "https://github.com/KirtiGautam620/reneo/blob/main/server/supabase/migrations/0007_create_order.sql";

const reduceMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/* Each buyer's decision moment, and whether it was an order that should not exist.
   Orders past the first STOCK of them (in time order) are the oversold ones. */
function decisions(run) {
  const out = new Map();
  let orders = 0;
  for (const e of run.events) {
    if (e.type === "write" || e.type === "exec_ok") {
      orders += 1;
      out.set(e.buyer, { t: e.t, status: orders > STOCK ? "oversold" : "order" });
    } else if (e.type === "reject" || e.type === "exec_fail") {
      out.set(e.buyer, { t: e.t, status: "soldout" });
    }
  }
  return out;
}

function Box({ title, line, run, decided, t, started, fixed }) {
  const shown = (id) => (started && decided.get(id) && decided.get(id).t <= t ? decided.get(id).status : "wait");
  const states = Array.from({ length: BUYERS }, (_, id) => shown(id));
  const orders = states.filter((s) => s === "order" || s === "oversold").length;
  const stock = STOCK - orders;
  const done = started && t >= run.duration;

  return (
    <div className={`rd-box ${done ? (run.broke ? "bad" : "good") : ""}`}>
      <h4>{title}</h4>
      <p className="rd-line">{line}</p>

      <div className="rd-tiles">
        {states.map((s, i) => (
          <div key={i} className={`rd-tile ${s}`}>
            <span>Buyer {i + 1}</span>
            <b>
              {s === "wait" ? "…" : s === "soldout" ? "SOLD OUT" : "ORDER"}
            </b>
          </div>
        ))}
      </div>

      <div className="rd-count">
        <span>
          Orders <b className={orders > STOCK ? "neg" : ""}>{orders}</b>
        </span>
        <span>
          Items left <b className={stock < 0 ? "neg" : fixed && done ? "ok" : ""}>{stock}</b>
        </span>
      </div>
    </div>
  );
}

export default function RaceDemo({ active }) {
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [fired, setFired] = useState(false);
  const [seed, setSeed] = useState(42);
  const raf = useRef(0);

  const sim = useMemo(() => runBoth({ buyers: BUYERS, stock: STOCK, seed }), [seed]);
  const naive = useMemo(() => decisions(sim.naive), [sim]);
  const atomic = useMemo(() => decisions(sim.atomic), [sim]);
  const horizon = Math.max(sim.naive.duration, sim.atomic.duration, 1) * 1.02;
  const t = progress * horizon;
  const finished = fired && progress >= 1;

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const fire = () => {
    cancelAnimationFrame(raf.current);
    if (fired) setSeed((s) => s + 1); // fresh timings each press: a real race every time
    setFired(true);
    if (reduceMotion()) {
      setProgress(1);
      setPlaying(false);
      return;
    }
    setProgress(0);
    setPlaying(true);
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min((now - t0) / PLAY_MS, 1);
      setProgress(p);
      if (p < 1) raf.current = requestAnimationFrame(tick);
      else setPlaying(false);
    };
    raf.current = requestAnimationFrame(tick);
  };

  const extra = sim.naive.oversold;

  return (
    /* The card toggles on click — keep presses in here from closing it. */
    <div className="rd" onClick={(e) => e.stopPropagation()}>
      <div className="rd-top">
        <p>
          <b>1 item left in stock.</b> 10 people press BUY at the same moment.
        </p>
        <button type="button" onClick={fire} disabled={playing} tabIndex={active ? 0 : -1}>
          {playing ? "RUNNING…" : fired ? "RUN AGAIN ↻" : "PRESS BUY FOR ALL 10 ▸"}
        </button>
      </div>

      <div className="rd-boxes">
        <Box
          title="Without the fix"
          line="Checks the stock, then subtracts. Two separate steps."
          run={sim.naive}
          decided={naive}
          t={t}
          started={fired}
        />
        <Box
          title="With Reneo's fix"
          line="Checks and subtracts in one step."
          run={sim.atomic}
          decided={atomic}
          t={t}
          started={fired}
          fixed
        />
      </div>

      <p className={`rd-result ${finished && extra > 0 ? "bad" : ""}`} aria-live="polite">
        {finished
          ? extra > 0
            ? `Without the fix, ${extra} ${extra === 1 ? "person" : "people"} paid for an item that doesn't exist. With Reneo's fix, exactly one person got it.`
            : "This run happened to dodge the problem. Run it again: without the fix it usually breaks."
          : "Press the button to see what happens."}
      </p>

      <p className="rd-note">
        A simulation of the request timing, not the live database. The real test is{" "}
        <a href={TEST_URL} target="_blank" rel="noreferrer" tabIndex={active ? 0 : -1}>
          concurrency.test.ts ↗
        </a>{" "}
        and the fix is{" "}
        <a href={SQL_URL} target="_blank" rel="noreferrer" tabIndex={active ? 0 : -1}>
          create_order() ↗
        </a>
      </p>
    </div>
  );
}
