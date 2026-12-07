import { describe, it, expect } from "vitest";
import { mulberry32 } from "../src/bg/rng.js";
import { makeDeco, hexByte, pathLength, TOKENS } from "../src/bg/glyphs.js";

describe("packet decorations (what each packet looks like)", () => {
  it("is deterministic for a seed", () => {
    const a = mulberry32(42), b = mulberry32(42);
    for (let i = 0; i < 50; i++) expect(makeDeco(a)).toEqual(makeDeco(b));
  });

  it("is mostly bit trains, some hex pairs, a few tokens", () => {
    const rng = mulberry32(7), n = 4000, count = { bits: 0, hex: 0, token: 0 };
    for (let i = 0; i < n; i++) count[makeDeco(rng).kind]++;
    expect(count.bits / n).toBeGreaterThan(0.62); expect(count.bits / n).toBeLessThan(0.78);
    expect(count.hex / n).toBeGreaterThan(0.14); expect(count.hex / n).toBeLessThan(0.26);
    expect(count.token / n).toBeGreaterThan(0.05); expect(count.token / n).toBeLessThan(0.15);
  });

  it("bit trains have 4..8 bits of 0/1 with a lit head", () => {
    const rng = mulberry32(3);
    for (let i = 0; i < 500; i++) {
      const d = makeDeco(rng);
      if (d.kind !== "bits") continue;
      expect(d.bits.length).toBeGreaterThanOrEqual(4); expect(d.bits.length).toBeLessThanOrEqual(8);
      expect(d.bits[0]).toBe(1);
      for (const b of d.bits) expect([0, 1]).toContain(b);
    }
  });

  it("hex packets carry two uppercase bytes; tokens come from the list", () => {
    const rng = mulberry32(11);
    for (let i = 0; i < 500; i++) {
      const d = makeDeco(rng);
      if (d.kind === "hex") expect(d.text).toMatch(/^[0-9A-F]{2} [0-9A-F]{2}$/);
      if (d.kind === "token") expect(TOKENS).toContain(d.text);
    }
  });

  it("hexByte pads to two digits", () => {
    expect(hexByte(() => 0)).toBe("00");
    expect(hexByte(() => 0.999999)).toBe("FF");
  });

  it("measures a bezier path's length", () => {
    const straight = { start: { x: 0, y: 0 }, c1: { x: 10, y: 0 }, c2: { x: 20, y: 0 }, end: { x: 30, y: 0 } };
    expect(pathLength(straight)).toBeCloseTo(30, 1);
    const bent = { start: { x: 0, y: 0 }, c1: { x: 0, y: 100 }, c2: { x: 100, y: 100 }, end: { x: 100, y: 0 } };
    expect(pathLength(bent)).toBeGreaterThan(190);
    expect(pathLength(bent)).toBeLessThan(205);
  });
});
