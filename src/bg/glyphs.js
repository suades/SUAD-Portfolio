import { pointAt } from "./paths.js";

/** Short technical tokens a few packets carry (protocol, tensor, numeric). */
export const TOKENS = ["SYN", "ACK", "GET", "200", "{ }", "[3,224,224]", "fp16", "u64", "0b1011", "λ", "Σ", "∇"];

/** One random byte as two uppercase hex digits. */
export function hexByte(rng) {
  return Math.min(255, Math.floor(rng() * 256)).toString(16).toUpperCase().padStart(2, "0");
}

/**
 * What a packet looks like: a train of bits (70%), a hex pair (20%) or a token (10%).
 * @param {() => number} rng
 * @returns {{kind:"bits", bits:number[]} | {kind:"hex"|"token", text:string}}
 */
export function makeDeco(rng) {
  const r = rng();
  if (r < 0.7) {
    const n = 4 + Math.floor(rng() * 5);
    const bits = [1];
    for (let i = 1; i < n; i++) bits.push(rng() < 0.5 ? 1 : 0);
    return { kind: "bits", bits };
  }
  if (r < 0.9) return { kind: "hex", text: hexByte(rng) + " " + hexByte(rng) };
  return { kind: "token", text: TOKENS[Math.min(TOKENS.length - 1, Math.floor(rng() * TOKENS.length))] };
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
