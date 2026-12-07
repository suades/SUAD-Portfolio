---
id: T003
title: Stream canvas, loop and drawing
depends: T001, T002
test: npx vitest run tests/streams.dom.test.js
protected: tests/streams.dom.test.js
scope: src/bg/streams.js
context: src/bg/paths.js, src/bg/flow.js, src/bg/rng.js
review: every listener removed in stop; no work while hidden; reduced motion never animates; null 2D context safe; draws cheap (no per-frame allocation storms, no getComputedStyle per frame)
---
## Goal
The ES module entry that puts the data streams on screen: a fixed canvas behind the page, paths into the S.U.A.D letters, packets that get denser as the reader scrolls down, paused when the tab is hidden, static for reduced motion.

## Interface
```js
// src/bg/streams.js
import { mulberry32, hashSeed } from "./rng.js";
import { makePaths, pointAt, sideQuotas } from "./paths.js";
import { progress, intensity, activePathCount, createFlow } from "./flow.js";

export function readTargets(doc, win)   // [{x,y,w,h}] in viewport pixels
export function start({ win, doc, getContext, raf, caf, reduced } = {})
// returns { canvas, tick(now), stop() }
// defaults: win = window, doc = document, getContext = (c) => c.getContext("2d"),
//   raf = (f) => win.requestAnimationFrame(f), caf = (id) => win.cancelAnimationFrame(id),
//   reduced = !!(win.matchMedia && win.matchMedia("(prefers-reduced-motion: reduce)").matches)

// at the very bottom of the file:
if (typeof window !== "undefined" && !window.__streamsManual) start();
```

## Skeleton
```js
export function start(opts = {}) {
  const win = opts.win ?? window, doc = opts.doc ?? document;
  /* resolve getContext, raf, caf, reduced defaults as in Interface */
  const canvas = doc.createElement("canvas");
  canvas.id = "streams"; canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none";
  doc.body.prepend(canvas);
  const ctx = getContext(canvas); // may be null: then skip every drawing call
  let paths = [], flow = null, colors = [], alpha = 0.6, rafId = null, last = null, frame = 0, lastBuild = 0, pulses = [];

  function readColors() { /* win.getComputedStyle(doc.documentElement).getPropertyValue("--stream-a".."--stream-d") trimmed; alpha = parseFloat("--stream-alpha") || 0.6 */ }
  function build() {
    const w = win.innerWidth, h = win.innerHeight, dpr = Math.min(win.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    const count = w < 640 ? 11 : 18;
    paths = makePaths({ width: w, height: h, targets: readTargets(doc, win), count, rng: mulberry32(hashSeed(w + "x" + h)) });
    const q = sideQuotas(count);
    canvas.dataset.sides = `left:${q.left},right:${q.right},top:${q.top},bottom:${q.bottom}`;
    if (!flow) flow = createFlow({ paths, rng: mulberry32(hashSeed("flow")) }); // keep packets across rebuilds
  }
  function draw(I, withPackets) { /* see Acceptance: Drawing */ }
  function tick(now) {
    const dt = last === null ? 0 : (now - last) / 1000; last = now;
    const I = intensity(progress(win.scrollY, doc.documentElement.scrollHeight, win.innerHeight));
    flow.step(dt, I);
    draw(I, true);
    canvas.dataset.state = "running";
    canvas.dataset.intensity = I.toFixed(3);
    canvas.dataset.packets = String(flow.packets.length);
    canvas.dataset.paths = String(activePathCount(I, paths.length));
    rafId = raf(tick);
  }
  /* listeners: win "resize" (debounced 150 ms: build), doc "visibilitychange", and in reduced mode win "scroll" (passive) */
  readColors(); build();
  if (reduced) { drawStatic(); } else { rafId = raf(tick); }
  return { canvas, tick, stop };
}
```

## Acceptance
- Canvas: exactly as in the skeleton (id `streams`, `aria-hidden="true"`, fixed, z-index -1, pointer-events none), prepended to `<body>`. Backing size `round(innerWidth * dpr)` by `round(innerHeight * dpr)` with `dpr = Math.min(devicePixelRatio || 1, 2)`; drawing uses `ctx.setTransform(dpr, 0, 0, dpr, 0, 0)` so path coordinates stay in CSS pixels.
- Paths: 18 when `innerWidth >= 640`, else 11; seed `hashSeed(innerWidth + "x" + innerHeight)`. `canvas.dataset.sides` = `left:L,right:R,top:T,bottom:B` from `sideQuotas(count)`.
- `readTargets(doc, win)`: (1) the elements `#hero-name .ch.ini` whose `getBoundingClientRect()` has width > 0 and height > 0, mapped to `{x: r.left, y: r.top, w: r.width, h: r.height}`; if at least one, return them. (2) else the first `.mono` element with a non-zero rect: four equal boxes side by side `{x: r.left + i * r.width / 4, y: r.top, w: r.width / 4, h: r.height}` for i = 0..3. (3) else `[{x: innerWidth * 0.25, y: innerHeight * 0.35, w: innerWidth * 0.5, h: innerHeight * 0.3}]`.
- Targets follow the letters: every 10th frame call `readTargets`; if the summed absolute difference of all x, y, w, h versus the targets used for the current paths is > 24 and at least 500 ms passed since the last build, call `build()` again (the flow and its packets are kept; packets keep their path index and t).
- Drawing (`draw(I, withPackets)`), skipped entirely when `ctx` is null: clear the canvas; for the first `activePathCount(I, paths.length)` paths, stroke the cubic path (`moveTo(start)`, `bezierCurveTo(c1, c2, end)`) with `strokeStyle = colors[p.color]`, `lineWidth = p.width`, `globalAlpha = alpha * (0.1 + 0.25 * I)`. If `withPackets`: for each packet draw a short trail (a line through `pointAt(path, t - k * 0.02)` for k = 0..4, skipping t < 0) at `globalAlpha = alpha * 0.5`, then the head with `arc(x, y, size, 0, Math.PI * 2)` and `fill()` at `globalAlpha = alpha`. Pulses where packets arrive: in `tick`, before `flow.step`, note the path index of every packet with `p.t + p.speed * Math.min(Math.max(dt, 0), 0.1) >= 1` (it will arrive this step) and push `{ x, y, age: 0 }` at that path's `end` (keep at most 40, drop the oldest). Each frame add dt to every pulse's age, drop pulses older than 0.6 s, and draw each as an `arc` ring of radius `10 * age / 0.6` with `globalAlpha = alpha * (1 - age / 0.6)` and `stroke()`.
- Colours: read once at start and again when `<html>`'s `data-theme` attribute changes (a `MutationObserver` on `doc.documentElement`, `attributeFilter: ["data-theme"]`, when `MutationObserver` exists). Never call `getComputedStyle` inside `tick`.
- Reduced motion (`reduced` true): never call `raf`; draw the paths once with `draw(I, false)` at the current intensity, set `dataset.state = "static"`, `dataset.packets = "0"`, and redraw on window `scroll` (passive listener) and after resize.
- Visibility: on document `visibilitychange`, if `doc.visibilityState === "hidden"` call `caf(rafId)`, set `rafId = null` and `dataset.state = "paused"`; when visible again (and not reduced) set `last = null` and `rafId = raf(tick)`.
- `stop()`: `caf(rafId)`, remove every listener added (window resize and scroll, document visibilitychange), disconnect the observer, clear the resize timer, remove the canvas.

## Edge cases
- `getContext` returning null (jsdom, old browsers): everything except drawing still runs; datasets are still set.
- A rebuild must not reset `flow` (packets would vanish mid-scroll).
- Packets whose `path` index is beyond the current active count are still drawn (they finish their trip).

## Notes
- Import paths exactly as in Interface. Named exports only. No `Math.random`.
