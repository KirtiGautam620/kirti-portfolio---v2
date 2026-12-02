/* Export "when I build": how many of my commits land in each hour of the day.

     npm run sync:rhythm                 # scans your home folder
     npm run sync:rhythm -- /some/root   # or a folder you name

   Finds git repos under the root whose origin is on my own GitHub account
   (company and classmates' repos are left out), counts my commits by hour in
   IST, and writes src/data/rhythm.json. Only the 24 hour-counts and a couple
   of totals are stored — no repo names, no messages, no code. */

import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(process.argv[2] ?? homedir());
const out = join(here, "..", "src", "data", "rhythm.json");

const OWNER = /github\.com[:/]KirtiGautam620\//i;
const AUTHOR = "Kirti"; // matches how my commits are signed
const IST = 5.5 * 3600;
const SKIP = new Set(["node_modules", "Library", ".git", ".npm", ".cache", ".Trash", "Applications", "Movies", "Music", "Pictures", ".cargo", ".rustup", ".nvm", ".claude"]);

function findRepos(dir, depth = 0, found = []) {
  if (depth > 5) return found;
  let names;
  try {
    names = readdirSync(dir);
  } catch {
    return found;
  }
  /* Keep descending after a hit: a folder can be a repo and still hold others
     (even the home folder can be one). The same commit seen twice is deduped below. */
  if (names.includes(".git")) found.push(dir);
  for (const n of names) {
    if (SKIP.has(n) || n.startsWith(".")) continue;
    const p = join(dir, n);
    try {
      if (statSync(p).isDirectory()) findRepos(p, depth + 1, found);
    } catch {
      /* unreadable — skip */
    }
  }
  return found;
}

const git = (cwd, args) => execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });

const seen = new Set(); // the same commit can sit in several clones
const hours = Array(24).fill(0);
let repos = 0;
let first = Infinity;
let last = 0;

for (const dir of findRepos(root)) {
  if (!existsSync(join(dir, ".git"))) continue;
  let remote = "";
  try {
    remote = git(dir, ["remote", "get-url", "origin"]).trim();
  } catch {
    continue;
  }
  if (!OWNER.test(remote)) continue;

  let log = "";
  try {
    log = git(dir, ["log", "--all", `--author=${AUTHOR}`, "--format=%H %at"]);
  } catch {
    continue;
  }
  let counted = 0;
  for (const line of log.split("\n")) {
    const [sha, at] = line.split(" ");
    if (!sha || seen.has(sha)) continue;
    seen.add(sha);
    const t = Number(at);
    hours[Math.floor((((t + IST) % 86400) + 86400) % 86400 / 3600)]++;
    first = Math.min(first, t);
    last = Math.max(last, t);
    counted++;
  }
  if (counted) repos++;
}

const total = hours.reduce((a, b) => a + b, 0);
const day = (t) => new Date(t * 1000).toISOString().slice(0, 10);
writeFileSync(
  out,
  JSON.stringify({ exported: new Date().toISOString().slice(0, 10), tz: "IST", total, repos, first: day(first), last: day(last), hours }, null, 2) + "\n"
);
console.log(`${total} commits across ${repos} repos, ${day(first)} → ${day(last)}`);
console.log(hours.map((n, h) => `${String(h).padStart(2, "0")}:${n}`).join(" "));
