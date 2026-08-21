<p align="center">
  <img src="https://img.icons8.com/color/48/000000/source-code.png"/>
</p>
<h1 align="center">
  kirti-portfolio - v2
</h1>
<p align="center">
  The second iteration of <a href="https://kirti-portfolio-v2.vercel.app/" target="_blank">kirti-portfolio-v2.vercel.app</a>, built with Vite and React 19, no UI framework — a technical spec-sheet layout with a canvas hero that decodes a portrait into its own luminance values (0–9).
</p>
<p align="center">
  <img src="src/assets/view.png" width="100%" alt="https://kirti-portfolio-v2.vercel.app/"/>
</p>

## 🛠 set-up

1. Install the dependencies

   ```sh
   npm install
   ```

2. Start the development server

   ```sh
   npm run dev
   ```

   Runs on [http://localhost:5173](http://localhost:5173). Node 20+ recommended.

## 🚀 build and run for production

1. Generate a full static production build

   ```sh
   npm run build
   ```

2. Preview the build locally

   ```sh
   npm run preview
   ```

Deployed on [Vercel](https://kirti-portfolio-v2.vercel.app/) — pushing to `main` triggers a new deployment.

## 📁 structure

```
.
├── index.html                     # page shell, <title>, font imports
├── vite.config.js
├── eslint.config.js
├── public/                        # served as-is at the site root
│   ├── profile.png                # ← your photo for the hero plate
│   ├── Kirti-Gautam-Resume.pdf    # ← your CV; the CV buttons point here
│   ├── certificates/
│   ├── favicon.svg
│   └── robots.txt
└── src/
    ├── main.jsx                   # entry point
    ├── App.jsx                    # composes every section, in order
    ├── index.css                  # document reset
    ├── components/                # one file per section
    ├── styles/                    # one stylesheet per component
    ├── data/                      # ← all the text/content lives here
    ├── hooks/                     # useReveal, useScrollProgress, useClock
    ├── lib/                       # canvas helpers
    └── assets/                    # images imported from JS
```

## ✏️ editing content

All copy lives in `src/data/` — the components never hard-code text.

| File             | What it holds                                    |
| ---------------- | ------------------------------------------------ |
| `site.js`        | name, email, résumé path, every social handle    |
| `work.js`        | projects                                         |
| `experience.js`  | roles and timelines                              |
| `education.js`   | degrees and coursework                           |
| `skills.js`      | skill groups                                     |
| `achievements.js`| awards and certificates                          |

## 🎨 color codes

| Color   | Hex                                                                | Variable  |
| ------- | ------------------------------------------------------------------ | --------- |
| Black   | ![#0B0C10](https://placehold.co/15/0B0C10/0B0C10.png) `#0B0C10` | `--bg`    |
| Panel   | ![#0E1017](https://placehold.co/15/0E1017/0E1017.png) `#0E1017` | `--panel` |
| Dim     | ![#787F91](https://placehold.co/15/787F91/787F91.png) `#787F91` | `--dim`   |
| Body    | ![#B9B7B2](https://placehold.co/15/B9B7B2/B9B7B2.png) `#B9B7B2` | `--body`  |
| Ink     | ![#E9E7E1](https://placehold.co/15/E9E7E1/E9E7E1.png) `#E9E7E1` | `--ink`   |
| Accent  | ![#D8A047](https://placehold.co/15/D8A047/D8A047.png) `#D8A047` | `--acc`   |
