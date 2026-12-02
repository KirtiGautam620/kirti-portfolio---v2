/* Site-wide constants. Edit here, not in the components. */

export const NAME = "Kirti Gautam";

/* Drop the PDF at public/Kirti-Gautam-Resume.pdf and this just works. */
export const RESUME = "/Kirti-Gautam-Resume.pdf";

/* The hero plate decodes this into ASCII. It wants a background-removed PNG —
   the plate cuts the background itself, but a real cut-out is far cleaner.
   public/profile.png is tried first, then this path. */
export const PROFILE_IMAGE = "/profile.png";

export const EMAIL = "gautamkirti620@gmail.com";
export const GITHUB_USER = "KirtiGautam620";
export const GITHUB = "https://github.com/KirtiGautam620";
export const LINKEDIN_USER = "kirtigautam620";
export const LINKEDIN = "https://www.linkedin.com/in/kirtigautam620/";
export const X_USER = "@KGautam24697";
export const X = "https://x.com/KGautam24697";
export const LEETCODE_USER = "Ignitia620";
export const LEETCODE = "https://leetcode.com/u/Ignitia620/";
export const CODEFORCES_USER = "Ignitia620";
export const CODEFORCES = "https://codeforces.com/profile/Ignitia620";

/* The four numbered lines in the strip above the hero. */
export const HERO_INDEX = [
  { n: "01", text: "B.TECH AI/ML · CGPA 8.42 · CLASS OF 2028" },
  { n: "02", text: "MATHURA, UP · STUDYING IN PUNE" },
  { n: "03", text: "GAUTAMKIRTI620@GMAIL.COM" },
  { n: "04", text: "OPEN TO INTERNSHIPS · REMOTE OK" },
];

/* The strip under the hero: a few claims, each linking to the proof for it.
   `href` is an on-page anchor; #project-NN opens that project's card.
   {solved} and {reviews} are filled from the exported practice data. */
export const HERO_CLAIMS = [
  {
    n: "01",
    claim: "Builds backends that survive simultaneous users.",
    proof:
      "Ten buyers hit the last item at once and exactly one order succeeds. Proven by a test against real Postgres, not just described.",
    cta: "WATCH THE RACE",
    href: "#project-01",
  },
  {
    n: "02",
    claim: "Practises on a schedule, with data to show it.",
    proof:
      "{reviews} revisions across {solved} problems, timed by a spaced-repetition scheduler I wrote, plotted as memory curves.",
    cta: "SEE THE CURVES",
    href: "#practice",
  },
];

export const CONTACT_ROWS = [
  { k: "LINKEDIN", href: LINKEDIN, text: LINKEDIN_USER, external: true },
  { k: "GITHUB", href: GITHUB, text: GITHUB_USER, external: true },
  { k: "LEETCODE", href: LEETCODE, text: LEETCODE_USER, external: true },
  { k: "CODEFORCES", href: CODEFORCES, text: CODEFORCES_USER, external: true },
  { k: "X", href: X, text: X_USER, external: true },
  { k: "BASED", text: "Mathura, UP · Pune, MH" },
  { k: "FOCUS", text: "Agentic AI · Full-Stack" },
  { k: "TIMEZONE", text: "IST (UTC+05:30)" },
  { k: "STATUS", text: "Open to internships", ok: true },
  { k: "RESUME", href: RESUME, text: "View PDF ↗", external: true },
  { k: "DOWNLOAD", href: RESUME, text: "Save a copy ↓", download: "Kirti-Gautam-Resume.pdf" },
];

/* The handwritten note under About. `em` is the part that gets underlined and
   must appear inside `text`. */
export const THOUGHT = {
  text: "I'm walking toward work that matters, with open eyes, steady hands and a lot of questions. I don't know every turn yet, and that's the best part.",
  em: "open eyes, steady hands",
  sign: "Kirti",
};
