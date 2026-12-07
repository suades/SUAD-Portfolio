import { describe, it, expect } from "vitest";
import { mulberry32 } from "../src/bg/rng.js";
import { makeDeco, pathLength } from "../src/bg/glyphs.js";

describe("packets are trains of bits", () => {
  it("is deterministic for a seed", () => {
    const a = mulberry32(42), b = mulberry32(42);
    for (let i = 0; i < 50; i++) expect(makeDeco(a, 0.5)).toEqual(makeDeco(b, 0.5));
  });

  it("only ever makes bits: no words, hex or labels", () => {
    const rng = mulberry32(7);
    for (let i = 0; i < 2000; i++) {
      const d = makeDeco(rng, i / 2000);
      expect(d.kind).toBe("bits");
      expect(Object.keys(d)).toEqual(["kind", "bits"]);
      expect(d.bits[0]).toBe(1);
      for (const b of d.bits) expect([0, 1]).toContain(b);
    }
  });

  it("trains are 4..7 bits at the top and 14..17 at the bottom", () => {
    const rng = mulberry32(3);
    for (let i = 0; i < 300; i++) {
      const lo = makeDeco(rng, 0).bits.length, hi = makeDeco(rng, 1).bits.length;
      expect(lo).toBeGreaterThanOrEqual(4); expect(lo).toBeLessThanOrEqual(7);
      expect(hi).toBeGreaterThanOrEqual(14); expect(hi).toBeLessThanOrEqual(17);
    }
  });

  it("measures a bezier path's length", () => {
    const straight = { start: { x: 0, y: 0 }, c1: { x: 10, y: 0 }, c2: { x: 20, y: 0 }, end: { x: 30, y: 0 } };
    expect(pathLength(straight)).toBeCloseTo(30, 1);
    const bent = { start: { x: 0, y: 0 }, c1: { x: 0, y: 100 }, c2: { x: 100, y: 100 }, end: { x: 100, y: 0 } };
    expect(pathLength(bent)).toBeGreaterThan(190);
    expect(pathLength(bent)).toBeLessThan(205);
  });
});
