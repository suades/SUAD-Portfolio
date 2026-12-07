import { pointAt } from "./paths.js";

/**
 * A packet is a train of bits (lit = 1, dim = 0). Trains get longer as the
 * page fills: 4-7 bits near the top, up to 17 at the bottom, so the streams
 * close into an almost continuous flow by the contact section.
 * @param {() => number} rng
 * @param {number} I intensity in [0, 1]
 * @returns {{kind:"bits", bits:number[]}}
 */
export function makeDeco(rng, I = 0) {
  const c = Math.min(Math.max(I, 0), 1);
  const n = 4 + Math.floor(rng() * 4) + Math.round(c * 10);
  const bits = [1];
  for (let i = 1; i < n; i++) bits.push(rng() < 0.5 ? 1 : 0);
  return { kind: "bits", bits };
}

/** Approximate length of a bezier path in px (polyline through `samples` points). */
export function pathLength(path, samples = 32) {
  let len = 0, prev = pointAt(path, 0);
  for (let i = 1; i <= samples; i++) {
    const pt = pointAt(path, i / samples);
    len += Math.hypot(pt.x - prev.x, pt.y - prev.y);
    prev = pt;
  }
  return len;
}
