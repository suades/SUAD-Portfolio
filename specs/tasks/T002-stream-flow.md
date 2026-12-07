---
id: T002
title: Scroll intensity and packet simulation
depends:
test: npx vitest run tests/flow.test.js
protected: tests/flow.test.js
scope: src/bg/flow.js
review: dt clamp; advance happens before spawn; backlog dropped when full; no Math.random
---
## Goal
Pure simulation for the data streams: how strong the flow is at a given scroll position, and the moving packets (spawn, advance, arrive). Sparse at the top of the page, a flood at the bottom.

## Interface
```js
// src/bg/flow.js
export function progress(scrollY, scrollHeight, innerHeight) // number in [0, 1]
export function intensity(p)                                  // number in [0.03, 1]
export function spawnRate(I)                                  // packets per second
export function activePathCount(I, total)                     // integer
export function createFlow({ paths, rng, maxPackets = 220 })
// returns { packets: Packet[], arrivals: number, step(dt, I): { spawned: number, arrived: number } }
// Packet: { path: number, t: number, speed: number, size: number }
```

## Skeleton
```js
export function createFlow({ paths, rng, maxPackets = 220 }) {
  let acc = 0;
  const flow = {
    packets: [],
    arrivals: 0,
    step(dt, I) {
      dt = Math.min(Math.max(dt, 0), 0.1);
      // 1. advance existing packets, remove the ones with t >= 1 and count them
      // 2. acc += spawnRate(I) * dt; spawn while acc >= 1 and packets.length < maxPackets
      // 3. if packets.length >= maxPackets, acc = 0
      return { spawned, arrived };
    },
  };
  return flow;
}
```

## Acceptance
- `progress`: `d = scrollHeight - innerHeight`; if `d <= 0` return 0; else `scrollY / d` clamped to [0, 1].
- `intensity(p)`: clamp p to [0, 1], return `0.03 + 0.97 * p ** 1.5`.
- `spawnRate(I)`: `0.5 + 44 * I * I`.
- `activePathCount(I, total)`: `Math.max(2, Math.min(total, Math.round(total * (0.25 + 0.75 * I))))`.
- `step(dt, I)`: clamp dt to [0, 0.1]. First advance every existing packet: `t += speed * dt`; remove packets with `t >= 1`, add their number to `flow.arrivals` and to `arrived`. Then spawn: `acc += spawnRate(I) * dt`; while `acc >= 1` and `packets.length < maxPackets`: `acc -= 1` and push `{ path: Math.floor(rng() * activePathCount(I, paths.length)), t: 0, speed: 0.18 + rng() * 0.24, size: 1.2 + rng() * 1.4 }` (call rng in exactly that order: path, speed, size). After the loop, if `packets.length >= maxPackets`, set `acc = 0`.
- `flow.packets` is the same array object for the flow's whole life (remove in place, e.g. with a write index or splice), and `flow.arrivals` is a running total.

## Edge cases
- Negative or huge dt: clamped (0 and 0.1).
- New packets are not advanced in the step that creates them (they start at t = 0).

## Notes
- Named exports, plain JavaScript, no DOM, never `Math.random`.
