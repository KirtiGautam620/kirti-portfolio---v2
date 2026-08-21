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
  { n: "01", text: "B.TECH AI/ML · CLASS OF 2028" },
  { n: "02", text: "MATHURA, UP · STUDYING IN PUNE" },
  { n: "03", text: "GAUTAMKIRTI620@GMAIL.COM" },
  { n: "04", text: "OPEN TO INTERNSHIPS · REMOTE OK" },
];

export const HERO_STATS = [
  { value: "8.42", label: "CGPA" },
  { value: "05", label: "SHIPPED PROJECTS" },
  { value: "1 mo", label: "FULL-STACK INTERNSHIP @ KOGNICS" },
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
