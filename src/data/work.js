/* Selected work. Add a project by appending an object — nothing else to change.
   `links` renders as a row of buttons in the expanded card; omit it or leave it
   empty and the row simply doesn't appear. */

export const WORK = [
    {
    n: "01",
    year: "2026",
    title: "Reneo",
    kind: "Multi-Seller Commerce Platform",
    tags: ["TypeScript", "Express", "PostgreSQL", "Supabase", "Next.js", "Vitest"],
    body: [
      "Multi-seller commerce backend built for correctness under concurrency — two buyers hitting the last unit at the same instant cannot both succeed.",
      "Order creation lives in a plpgsql function that checks stock, decrements it and writes the order atomically, closing the read-then-write window an application-level check leaves open. Proved with concurrent Vitest tests that fail against the naive path.",
      "Row Level Security on every table for buyer/seller isolation, a transactional outbox worker so side effects survive crashes, and keyset pagination for stable ordering under concurrent inserts.",
    ],
    links: [
      { label: "LIVE SITE", href: "https://reneo-delta.vercel.app/" },
      { label: "CODE", href: "https://github.com/KirtiGautam620/reneo" },
    ],
  },
  {
    n: "02",
    year: "2026",
    title: "MedusaAI",
    kind: "Agentic AI Research Assistant",
    tags: ["LangGraph", "FastAPI", "React", "Groq", "Tavily", "Supabase"],
    body: [
      "Autonomous research assistant that plans, searches, filters, summarises and validates sources through a multi-step LangGraph agent workflow — not single-shot RAG.",
      "Owned the full stack: React/Vite front end, FastAPI service layer, Supabase auth and storage, Tavily search integration.",
      "Follow-up question generation plus PDF and Markdown export. Deployed on Vercel.",
    ],
    links: [
      { label: "LIVE SITE", href: "https://medusa-ai-v2.vercel.app/" },
      { label: "CODE", href: "https://github.com/KirtiGautam620/MedusaAI_V2" },
    ],
  },
  {
    n: "03",
    year: "2025",
    title: "Telesana",
    kind: "Telemedicine Platform",
    tags: ["Next.js", "React", "Supabase", "JWT"],
    body: [
      "Responsive login and signup flows with full form validation and JWT-based authentication.",
      "Loading states and comprehensive error handling across every auth path.",
      "Deployed on Vercel with serverless API routes.",
    ],
    links: [
      { label: "LIVE SITE", href: "https://telesana-rho.vercel.app/" },
      { label: "CODE", href: "https://github.com/KirtiGautam620/Telesana" },
    ],
  },
  {
    n: "04",
    year: "2026",
    title: "Loan Analytics & Credit Risk",
    kind: "Ten-View Tableau Dashboard",
    tags: ["Tableau", "SQL", "Feature Engineering"],
    body: [
      "Engineered fields including risk_score and loan_income_ratio over raw lending data.",
      "Tracks default rate, high-risk borrower share and loan-to-income ratio across loan grades.",
      "Built to surface which segments actually drive portfolio risk, not just describe it.",
    ],
    links: [
      {
        label: "VIEW DASHBOARD",
        href: "https://public.tableau.com/app/profile/kirti.gautam8010/viz/dashboard1_17774421417280/Dashboard1",
      },
    ],
  },
  {
    n: "05",
    year: "2025",
    title: "Attendance Calculator",
    kind: "Cross-Platform Mobile Tracker",
    tags: ["React Native", "JavaScript"],
    body: [
      "Daily attendance marking with automatic percentage calculation.",
      "Instant feedback on exactly how many classes can still be missed.",
      "Component-based UI shipped for both platforms from one codebase.",
    ],
    links: [
      {
        label: "DEMO VIDEO",
        href: "https://drive.google.com/file/d/120KERs_uqruE6xrrzJo-DfCa4fwM2lAB/view",
      },
      { label: "CODE", href: "https://github.com/KirtiGautam620/Attendence_calculator-" },
    ],
  },
  {
    n: "06",
    year: "2026",
    title: "Himalayan Feeds",
    kind: "Brand Concept — Built on Spec",
    tags: ["Next.js", "TypeScript", "Framer Motion", "Tailwind"],
    body: [
      "A full rebrand and website built unpaid and unsolicited, to show a company what a rebuild of their web presence could look like.",
      "Motion-led design system in Framer Motion — page transitions, scroll-triggered reveals, and interaction states built from scratch, not a template.",
      "The one pure frontend/design piece in this list — everything else here is backend or agent-heavy.",
    ],
    links: [
      { label: "LIVE SITE", href: "https://himalayan-eight.vercel.app/" },
      { label: "CODE", href: "https://github.com/KirtiGautam620/Himalayan" },
    ],
  },
];
