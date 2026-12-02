/* Turns the exported revision data into the two Practice charts.

   MEMORY CURVES
   The scheduler (daily-dsa-practice/scripts/revision.py) revisits a problem
   after a growing gap: 1, 2, 4, 8, 15, 30 days. The model assumes recall
   decays exponentially, R(t) = e^(-t/S), and that the schedule is tuned so
   recall is 90% on the day a review falls due. That fixes the stability:

        S = gap / -ln(0.9)

   Each completed review resets R to 1 and moves to the next, longer gap, so
   S grows and the curve flattens. This is a model — an assumption about how
   memory behaves — not a measurement of mine.

   VELOCITY
   f(t) is the cumulative count of problems solved; f'(t) is the number
   solved per week. Revisions per week are plotted alongside. */

const DAY = 864e5;
const LN = -Math.log(0.9);
export const DUE_LEVEL = 0.9;

/* "2026-09-21" -> whole days since the epoch (UTC, no timezone drift). */
export const dayOf = (iso) => Math.floor(Date.parse(`${iso}T00:00:00Z`) / DAY);

/* Today in the viewer's calendar, as the same kind of day number. */
export function todayDay(now = new Date()) {
  return Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / DAY);
}

export function fmtDay(day, withYear = false) {
  return new Date(day * DAY).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    ...(withYear ? { year: "numeric" } : {}),
    timeZone: "UTC",
  });
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function monthStarts(from, to) {
  const out = [];
  const d = new Date(from * DAY);
  let y = d.getUTCFullYear();
  let m = d.getUTCMonth() + 1; // first month start after `from`
  for (;;) {
    const day = Math.floor(Date.UTC(y, m, 1) / DAY);
    if (day > to) break;
    out.push({ day, label: MONTHS[new Date(day * DAY).getUTCMonth()] });
    m += 1;
    if (m > 11) {
      m = 0;
      y += 1;
    }
  }
  return out;
}

/* Recall of one problem on `day`, or null before it was solved. */
function recallAt(events, day) {
  let last = null;
  for (const e of events) {
    if (e.day <= day) last = e;
    else break;
  }
  return last ? Math.exp(-(day - last.day) / (last.gap / LN)) : null;
}

export function buildPractice(data, today) {
  const { gaps, problems } = data;
  const top = gaps.length;

  const items = problems.map((p) => {
    /* The solve starts the ladder; each review follows the gap for the rung it landed on. */
    const events = [
      { day: dayOf(p.solved), gap: gaps[0] },
      ...p.reviews.map((r) => ({ day: dayOf(r.date), gap: gaps[Math.min(r.rung, top - 1)] })),
    ].sort((a, b) => a.day - b.day);

    const graduated = p.rung >= top;
    const nextDue = graduated ? null : dayOf(p.anchor) + gaps[p.rung];
    const state = graduated ? "graduated" : nextDue <= today ? "due" : "upcoming";

    const points = [];
    for (let d = events[0].day; d <= today; d++) points.push({ day: d, r: recallAt(events, d) });

    return {
      ...p,
      events,
      graduated,
      nextDue,
      state,
      overdue: state === "due" ? today - nextDue : 0,
      points,
      recall: recallAt(events, today),
    };
  });

  const start = Math.min(...items.map((i) => i.events[0].day));

  /* Mean recall across everything solved so far, day by day. */
  const average = [];
  for (let d = start; d <= today; d++) {
    const vals = items.map((i) => recallAt(i.events, d)).filter((v) => v !== null);
    average.push({ day: d, r: vals.reduce((a, b) => a + b, 0) / vals.length });
  }

  /* Cumulative solves f(t), and weekly f'(t) with revisions alongside. */
  const solveDays = items.map((i) => i.events[0].day).sort((a, b) => a - b);
  const cumulative = [];
  for (let d = start; d <= today; d++) {
    cumulative.push({ day: d, n: solveDays.filter((s) => s <= d).length });
  }

  const weeks = [];
  for (let w = start; w <= today; w += 7) {
    const end = w + 7;
    const solves = solveDays.filter((s) => s >= w && s < end).length;
    const reviews = items.reduce(
      (n, i) => n + i.events.slice(1).filter((e) => e.day >= w && e.day < end).length,
      0
    );
    weeks.push({ start: w, solves, reviews, partial: end > today + 1 });
  }

  const reviewsTotal = items.reduce((n, i) => n + i.reviews.length, 0);
  const split = ["Independent", "Hint", "Solution"].map((k) => ({
    key: k,
    n: items.filter((i) => i.status === k).length,
  }));

  /* Most urgent first: overdue, then soonest due, then graduated. */
  const order = [...items].sort((a, b) => {
    const rank = { due: 0, upcoming: 1, graduated: 2 };
    if (rank[a.state] !== rank[b.state]) return rank[a.state] - rank[b.state];
    if (a.state === "due") return b.overdue - a.overdue;
    if (a.state === "upcoming") return a.nextDue - b.nextDue;
    return a.title.localeCompare(b.title);
  });

  return {
    items,
    order,
    start,
    average,
    cumulative,
    weeks,
    split,
    stats: {
      solved: items.length,
      reviews: reviewsTotal,
      graduated: items.filter((i) => i.graduated).length,
      due: items.filter((i) => i.state === "due").length,
      averageNow: average[average.length - 1].r,
    },
  };
}
