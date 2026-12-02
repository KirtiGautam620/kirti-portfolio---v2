/* Discrete-event model of N buyers racing for the same inventory row.

   This is a model of *interleaving*, not a database. It reproduces the two
   shapes of the bug and the fix from Reneo:

     NAIVE   SELECT quantity  ->  (app code checks it)  ->  UPDATE quantity = quantity - 1
             Two round trips; every buyer that reads before the first write
             lands sees stale stock and passes the check.

     ATOMIC  UPDATE inventory SET quantity = quantity - 1 WHERE quantity >= 1
             One statement. Postgres takes the row lock, so statements queue
             and each one re-checks the *current* quantity when it runs.

   Both lanes replay the same random arrival pattern (same seed), so the only
   difference between them is the strategy. Everything is virtual time in ms,
   so a run is instant and reproducible. */

/* Small seeded PRNG — same seed, same race. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const between = (r, lo, hi) => lo + r() * (hi - lo);

/* Per-buyer timings, drawn once and shared by both strategies. */
function drawBuyers(buyers, seed) {
  const r = mulberry32(seed);
  return Array.from({ length: buyers }, (_, id) => ({
    id,
    start: between(r, 0, 30), // when the click lands (the "simultaneous" window)
    net: between(r, 4, 10),   // one network + query round trip
    think: between(r, 3, 12), // app-side work between the SELECT and the UPDATE
  }));
}

/* Apply events in time order; ties break by buyer id so runs are stable. */
const byTime = (a, b) => a.t - b.t || a.buyer - b.buyer;

export function runNaive({ buyers, stock, seed }) {
  const people = drawBuyers(buyers, seed);

  /* Phase 1: every SELECT, in time order, so each sees the stock as it is then. */
  const steps = [];
  for (const p of people) steps.push({ t: p.start + p.net, buyer: p.id, kind: "read" });
  steps.sort(byTime);

  /* Writes depend on what each buyer read, so schedule them as reads resolve,
     then merge both streams into one ordered pass. */
  let qty = stock;
  const readValue = new Map();
  const pending = [...steps];
  const events = [];
  const results = new Map();

  while (pending.length) {
    pending.sort(byTime);
    const s = pending.shift();
    const p = people[s.buyer];

    if (s.kind === "read") {
      readValue.set(s.buyer, qty);
      events.push({ t: s.t, buyer: s.buyer, type: "read", seen: qty, stock: qty });
      pending.push({ t: s.t + p.think + p.net, buyer: s.buyer, kind: "write" });
    } else {
      const seen = readValue.get(s.buyer);
      if (seen >= 1) {
        qty -= 1; // UPDATE quantity = quantity - 1  (no guard — the check was last round trip)
        results.set(s.buyer, "ORDER");
        events.push({ t: s.t, buyer: s.buyer, type: "write", seen, stock: qty });
      } else {
        results.set(s.buyer, "REJECTED");
        events.push({ t: s.t, buyer: s.buyer, type: "reject", seen, stock: qty });
      }
    }
  }

  return summarise("naive", stock, events, results, people);
}

export function runAtomic({ buyers, stock, seed }) {
  const people = drawBuyers(buyers, seed);
  const SERVICE = 1.5; // time the row lock is held per statement

  const arrivals = people
    .map((p) => ({ t: p.start + p.net, buyer: p.id }))
    .sort(byTime);

  let qty = stock;
  let lockFreeAt = 0;
  const events = [];
  const results = new Map();

  for (const a of arrivals) {
    events.push({ t: a.t, buyer: a.buyer, type: "arrive", stock: qty });
    const execAt = Math.max(a.t, lockFreeAt); // wait for the row lock if held
    lockFreeAt = execAt + SERVICE;
    if (qty >= 1) {
      qty -= 1; // WHERE quantity >= 1 re-checked against the *current* row
      results.set(a.buyer, "ORDER");
      events.push({ t: execAt, buyer: a.buyer, type: "exec_ok", waited: execAt - a.t, stock: qty });
    } else {
      results.set(a.buyer, "REJECTED");
      events.push({ t: execAt, buyer: a.buyer, type: "exec_fail", waited: execAt - a.t, stock: qty });
    }
  }

  events.sort(byTime);
  return summarise("atomic", stock, events, results, people);
}

function summarise(strategy, startStock, events, results, people) {
  const created = [...results.values()].filter((v) => v === "ORDER").length;
  const finalStock = events.length ? events[events.length - 1].stock : startStock;
  /* Oversold = orders accepted beyond what was actually in stock. */
  const oversold = Math.max(0, created - startStock);
  return {
    strategy,
    events,
    results: people.map((p) => results.get(p.id)),
    duration: events.length ? events[events.length - 1].t : 0,
    created,
    rejected: people.length - created,
    finalStock,
    oversold,
    broke: oversold > 0 || finalStock < 0,
  };
}

export function runBoth(config) {
  return { naive: runNaive(config), atomic: runAtomic(config) };
}

/* How often does each strategy break across many independent races? */
export function monteCarlo({ buyers, stock }, runs = 1000, baseSeed = 1) {
  let naiveBroke = 0;
  let atomicBroke = 0;
  for (let i = 0; i < runs; i++) {
    const cfg = { buyers, stock, seed: baseSeed + i * 7919 };
    if (runNaive(cfg).broke) naiveBroke++;
    if (runAtomic(cfg).broke) atomicBroke++;
  }
  return { runs, naiveBroke, atomicBroke };
}
