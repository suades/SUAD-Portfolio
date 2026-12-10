# S.U.A.D — Portfolio

**My corner of the internet, built like an operating system for my work.**

Live at **[suad-portfolio.netlify.app](https://suad-portfolio.netlify.app)**.

A Liquid Glass portfolio: my full name types itself out and folds into **S.U.A.D**, data
streams flow into the letters as you scroll, and every project opens into its own page with
the story, the numbers and the code. No framework, no tracking pixels, no CMS, just a
hand-tuned static site that loads fast and works on a phone.

---

## Features

- **Name-to-monogram intro.** "Shlok Urvee Amit Desai" types out, then the initials slide
  together into S.U.A.D. It scales to fit any screen and respects reduced motion.
- **Data streams.** A canvas behind the glass panels draws asymmetric bus lines that carry
  trains of bits (lit 1s, dim 0s) into the monogram. Nothing moves on the first screen; the
  flow starts when you scroll and is almost continuous by the contact section.
  Deterministic seeds, a third of the rate on phones, and it pauses when the tab is hidden.
- **Interactive timeline.** 18 projects, research and roles on one line. Hover a card or its
  dot for a preview, click for the full write-up on `project.html?p=<slug>`.
- **Readable résumé.** A real one-page preview in the résumé section (lossless 16-grey WebP,
  `srcset` for phones and retina) with download and full-size buttons.
- **Liquid Glass UI.** Frosted panels with refraction at the rims, light and dark themes that
  remember your choice, and a sticky glass nav.
- **Private by design.** A tiny first-party view counter (a Netlify Function, rate limited,
  bots dropped). No cookies, no third parties, and nothing is recorded when Global Privacy
  Control is on.
- **Fast.** About 65 KB of JavaScript, zero long tasks while scrolling, immutable caching
  for hashed assets.

---

## Stack

| Layer | Tech |
|---|---|
| Pages | Hand-written HTML + CSS (Liquid Glass tokens), classic scripts in `public/js` |
| Build | Vite 8 (two entry pages: `index.html`, `project.html`) |
| Background | Canvas 2D bezier paths, seeded PRNG, scroll-driven flow model (`src/bg`) |
| Functions | Netlify Functions v2 + Netlify Blobs (`netlify/functions/view.mjs`) |
| Tests | Vitest (node + jsdom) and a Playwright check script |
| Hosting | Netlify, Node 22 |

---

## Quick start

```bash
git clone https://github.com/suades/SUAD-Portfolio.git
cd SUAD-Portfolio
npm install
npm run dev          # http://localhost:5173
```

## Commands

```bash
npm run dev          # local dev server
npm run build        # production build to dist/
npm run preview      # serve the build on :4173
npm test             # 93 unit tests (streams math, flow, beacon, ingest)
npm run check        # Playwright checks: pages at 375/1440 in light and dark,
                     # intro, timeline hover, résumé, streams density, perf
```

`npm run check -- --only streams,perf` runs a subset.

---

## Layout

```
index.html, project.html   the two pages
public/js/timeline.js      every project, role and paper on the timeline
public/resume.pdf          the downloadable résumé
src/bg/                    data-stream canvas (paths, flow, bit trains)
src/styles/glass.css       Liquid Glass tokens and components
src/track/                 the view counter beacon
netlify/                   the view function and its validation
scripts/check.mjs          browser checks
```

---

## License

[MIT](LICENSE).
