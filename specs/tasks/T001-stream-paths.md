---
id: T001
title: Seeded random and asymmetric stream paths
depends:
test: npx vitest run tests/paths.test.js
protected: tests/paths.test.js
scope: src/bg/rng.js, src/bg/paths.js
review: sides really are shuffled; mirror rejection retries are bounded; no Math.random anywhere
---
## Goal
Pure geometry for the background data streams: a seeded random generator and a function that makes curved paths from the screen edges into the S.U.A.D letters, deliberately uneven (more from the left and bottom, never mirrored pairs).

## Interface
```js
// src/bg/rng.js
export function mulberry32(seed) // returns () => number in [0, 1)
export function hashSeed(str)    // FNV-1a 32-bit, returns an unsigned integer

// src/bg/paths.js
/** @typedef {{x:number,y:number}} Pt */
/** @typedef {{side:"left"|"right"|"top"|"bottom", start:Pt, c1:Pt, c2:Pt, end:Pt, color:number, width:number}} Path */
export function sideQuotas(count)                                  // {left,right,top,bottom}
export function makePaths({ width, height, targets, count, rng })  // Path[]; targets: [{x,y,w,h}, ...] (at least 1)
export function pointAt(path, t)                                   // Pt on the cubic Bezier at t in [0, 1]
export function isMirrored(a, b, width, tol)                       // boolean
```

## Skeleton
```js
// rng.js (copy exactly)
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h >>> 0;
}
```

## Acceptance
- `sideQuotas(count)`: `left = Math.round(count * 0.34)`, `right = Math.round(count * 0.22)`, `top = Math.round(count * 0.16)`, `bottom = count - left - right - top`. (18 → 6/4/3/5, 11 → 4/2/2/3.)
- `makePaths`: build the list of sides from the quotas (left ones, then right, top, bottom), then shuffle it with Fisher-Yates using `rng` (`for i from n-1 down to 1: j = Math.floor(rng() * (i + 1)); swap`). Then make one path per side, in that order.
- One path for a given side:
  - start: left `{x: -20, y: height * (0.05 + 0.9 * rng())}`; right `{x: width + 20, y: same formula}`; top `{x: width * (0.05 + 0.9 * rng()), y: -20}`; bottom `{x: same formula, y: height + 20}`.
  - target: `targets[Math.floor(rng() * targets.length)]`; end `{x: t.x + t.w * (0.2 + 0.6 * rng()), y: t.y + t.h * (0.2 + 0.6 * rng())}`.
  - `dx = end.x - start.x`, `dy = end.y - start.y`, `len = Math.hypot(dx, dy)`, unit normal `n = {x: -dy / len, y: dx / len}`; `b1 = (rng() * 2 - 1) * 0.35 * len`, `b2 = (rng() * 2 - 1) * 0.25 * len`.
  - `c1 = {x: start.x + dx * 0.33 + n.x * b1, y: start.y + dy * 0.33 + n.y * b1}`, `c2 = {x: start.x + dx * 0.66 + n.x * b2, y: start.y + dy * 0.66 + n.y * b2}`.
  - `color = Math.floor(rng() * 4)`, `width = 0.6 + rng() * 1.2`.
- Mirror rejection: if the new path `isMirrored` with any path already made (tolerance 0.03), make it again (same side) up to 20 tries; after 20 keep the last one.
- `isMirrored(a, b, width, tol)`: `Math.abs(a.start.x - (width - b.start.x)) <= tol * width && Math.abs(a.start.y - b.start.y) <= tol * width`.
- `pointAt(p, t)`: standard cubic Bezier `(1-t)^3 S + 3(1-t)^2 t C1 + 3(1-t) t^2 C2 + t^3 E`, returned as a new `{x, y}`. At t = 0 and t = 1 return exactly copies of start and end.

## Edge cases
- `len` of 0 cannot happen (starts are outside the screen, ends inside), no special case needed.
- Never call `Math.random`; all randomness comes from `rng`.

## Notes
- Plain JavaScript ES modules, named exports only, JSDoc types. No DOM.
