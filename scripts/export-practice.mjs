/* Export a privacy-safe snapshot of the daily-dsa-practice repo for the
   Practice section.

     npm run sync:practice                       # repo at ../daily-dsa-practice
     npm run sync:practice -- /path/to/repo      # or name it

   Reads each solution's metadata header (title, difficulty, pattern, how it
   was solved) and 00-progress/revision-state.json (solve date, revision
   history). Writes src/data/practice.json. Solution code is never read into
   the output — only the header fields and dates. */

import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(process.argv[2] ?? join(here, "..", "..", "daily-dsa-practice"));
const out = join(here, "..", "src", "data", "practice.json");

const SKIP = new Set(["scripts", "00-progress", ".git", ".github", "__pycache__", ".venv"]);

/* Must match GAPS in the repo's scripts/revision.py (the 1-3-7-15-30-60 ladder
   expressed as gaps between consecutive revisions). */
const GAPS = [1, 2, 4, 8, 15, 30];

function walk(dir) {
  const files = [];
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) files.push(...walk(full));
    else if (name.endsWith(".py")) files.push(full);
  }
  return files;
}

/* The header is the first ''' or """ block at the top of the file. */
function header(file) {
  const m = readFileSync(file, "utf8").match(/^\s*(?:'''|""")([\s\S]*?)(?:'''|""")/);
  if (!m) return null;
  const fields = {};
  for (const line of m[1].split("\n")) {
    /* Tolerate a "# " prefix on header lines — one solution file has them. */
    const kv = line.match(/^\s*#?\s*(\w+):\s*(.*)$/);
    if (kv) fields[kv[1]] = kv[2].trim();
  }
  return fields;
}

const state = JSON.parse(readFileSync(join(repo, "00-progress", "revision-state.json"), "utf8"));

const headers = new Map();
for (const file of walk(repo)) {
  const h = header(file);
  if (h?.Problem) headers.set(relative(repo, file).split("\\").join("/"), h);
}

/* The state file can hold stale aliases that point at the same solution file
   (e.g. "max-consecutive-ones" and "maximum-consecutive-ones"). Keep the
   entry with the most revision history for each file. */
const byPath = new Map();
for (const [id, p] of Object.entries(state.problems)) {
  const cur = byPath.get(p.path);
  if (!cur || p.history.length > cur[1].history.length) byPath.set(p.path, [id, p]);
}

const problems = [];
const skipped = [];
for (const [id, p] of byPath.values()) {
  const h = headers.get(p.path);
  /* A revision entry whose solution file no longer exists is not a solved
     problem on record — leave it out, as the repo's own README does. */
  if (!h) {
    skipped.push(p.path);
    continue;
  }
  problems.push({
    id,
    title: h.Problem ?? p.title,
    pattern: h.Pattern ?? null,
    difficulty: h.Difficulty ?? null,
    status: h.Status ?? null, // Independent | Hint | Solution
    solved: p.solved,
    rung: p.rung, // revisions completed on the ladder; 6 = graduated
    anchor: p.anchor, // date the next gap is measured from
    reviews: p.history.map((r) => ({ date: r.date, result: r.result, rung: r.rung_to })),
  });
}

problems.sort((a, b) => a.solved.localeCompare(b.solved) || a.title.localeCompare(b.title));

writeFileSync(
  out,
  JSON.stringify({ gaps: GAPS, exported: new Date().toISOString().slice(0, 10), problems }, null, 2) + "\n"
);

console.log(`wrote ${problems.length} problems to ${relative(process.cwd(), out)}`);
if (skipped.length) console.log(`skipped (no solution file): ${skipped.join(", ")}`);
