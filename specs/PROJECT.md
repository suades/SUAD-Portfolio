# SUAD Portfolio

Shlok Desai's personal site (Liquid Glass design): typed-name intro that collapses to S.U.A.D, glass sections, one filterable experience timeline, project pages. For recruiters and engineering managers.

## Goals
- Ship the approved Liquid Glass mockup as a static Vite site on Netlify.
- Background "data streams": coloured packets flow along curved, asymmetric paths from the screen edges into the S.U.A.D letters. Almost nothing at the top of the page, more at every scroll step, a flood at the bottom.
- A small first-party beacon that records page views, project opens, résumé downloads, outbound link clicks and time on page, stored by a Netlify Function in Netlify Blobs.

## Non-goals
- No framework (React etc.), no cookies, no third-party analytics, no read API for the stored events.
- No tracking when Global Privacy Control is on, on localhost (unless the build sets VITE_TRACK_LOCAL=1), or when localStorage `suad-optout` is "1".

## Architecture (max 15 lines)
- `index.html`, `project.html`: page markup and their inline classic scripts (intro, timeline, filters, theme). Already done.
- `public/js/timeline.js`: classic script defining `window.SUAD` (all content) and `window.U` (helpers). `public/js/refraction.js`: glass lensing.
- `src/styles/glass.css`: tokens. Stream colours are `--stream-a`..`--stream-d` and `--stream-alpha`, per theme.
- `src/bg/rng.js`, `src/bg/paths.js`, `src/bg/flow.js`: pure stream logic (seeded random, path geometry, intensity and packet simulation). No DOM.
- `src/bg/streams.js`: ES module entry; creates the canvas, reads scroll and targets, runs the loop, draws.
- `src/track/payload.js`: pure event building and the "should we track" rule. `src/track/beacon.js`: ES module entry wiring DOM events to `navigator.sendBeacon("/api/view", ...)`.
- `netlify/lib/ingest.js`: pure request handler (validate, enrich with ip/geo, store). `netlify/functions/view.mjs`: thin Netlify Functions v2 wrapper at path `/api/view` using `getStore("events")` from `@netlify/blobs`.
- Tests: Vitest in `tests/` (`*.dom.test.js` run in jsdom, others in node). Browser checks: `scripts/check.mjs` (Playwright, builds into `.check-dist` and serves it).

## Key decisions
- ES modules, plain JavaScript with JSDoc, no TypeScript: matches the existing classic scripts and keeps the build trivial.
- Pure logic takes its randomness and clock as arguments (`rng`, `now`) so tests are deterministic.
- Stored event shape is a fixed contract: see tests/ingest.test.js. Never rename fields.
- The canvas sits behind everything (`position: fixed; inset: 0; z-index: -1; pointer-events: none`), first child of `<body>`.
- Reduced motion: paths drawn once, faint, no moving packets. Hidden tab: loop stops.

## How to run things
- Install: `npm install`
- Run: `npm run dev` (Vite). Build: `npm run build` (to `dist/`).
- All tests: `npx vitest run`. Browser checks: `node scripts/check.mjs --only streams,beacon`.

## Conventions
- `export function` named exports only; no default exports except the Netlify function file.
- No globals except reading `window.SUAD` / `window.U` in entry modules.
- Numbers in the task text are exact; copy them.
