import { describe, it, expect } from "vitest";
import { mulberry32, hashSeed } from "../src/bg/rng.js";
import { makePaths, pointAt, isMirrored, sideQuotas } from "../src/bg/paths.js";

const targets = [
  { x: 100, y: 300, w: 120, h: 160 },
  { x: 300, y: 300, w: 120, h: 160 },
  { x: 500, y: 300, w: 120, h: 160 },
  { x: 700, y: 300, w: 120, h: 160 },
];
const W = 1440, H = 900;

describe("rng", () => {
  it("mulberry32 is deterministic and in [0, 1)", () => {
    const a = mulberry32(42), b = mulberry32(42);
    const xs = Array.from({ length: 200 }, () => a());
    expect(xs).toEqual(Array.from({ length: 200 }, () => b()));
    expect(xs.every((x) => x >= 0 && x < 1)).toBe(true);
    expect(new Set(xs).size).toBeGreaterThan(190);
  });
  it("mulberry32 matches the reference values for seed 1", () => {
    const r = mulberry32(1);
    expect(r()).toBeCloseTo(0.6270739405881613, 12);
    expect(r()).toBeCloseTo(0.002735721180215478, 12);
  });
  it("hashSeed is FNV-1a 32-bit", () => {
    expect(hashSeed("")).toBe(2166136261);
    expect(hashSeed("a")).toBe(3826002220);
    expect(hashSeed("S.U.A.D")).toBe(hashSeed("S.U.A.D"));
    expect(hashSeed("1440x900")).not.toBe(hashSeed("375x812"));
  });
});

describe("sideQuotas", () => {
  it("splits by 0.34 / 0.22 / 0.16 with the rest at the bottom", () => {
    expect(sideQuotas(18)).toEqual({ left: 6, right: 4, top: 3, bottom: 5 });
    expect(sideQuotas(11)).toEqual({ left: 4, right: 2, top: 2, bottom: 3 });
  });
});

describe("makePaths", () => {
  const make = (seed, count = 18) => makePaths({ width: W, height: H, targets, count, rng: mulberry32(seed) });

  it("returns count paths with the side quotas, so left and right differ", () => {
    for (const count of [11, 18]) {
      const ps = make(7, count);
      expect(ps).toHaveLength(count);
      const n = { left: 0, right: 0, top: 0, bottom: 0 };
      ps.forEach((p) => n[p.side]++);
      expect(n).toEqual(sideQuotas(count));
      expect(n.left).not.toBe(n.right);
    }
  });

  it("does not list all of one side first (sides are shuffled)", () => {
    const sides = make(3).map((p) => p.side);
    const firstSix = sides.slice(0, 6);
    expect(new Set(firstSix).size).toBeGreaterThan(1);
  });

  it("starts each path 20px outside its edge, within 5%..95% along it", () => {
    for (const p of make(11)) {
      if (p.side === "left") { expect(p.start.x).toBe(-20); expect(p.start.y).toBeGreaterThanOrEqual(H * 0.05); expect(p.start.y).toBeLessThanOrEqual(H * 0.95); }
      if (p.side === "right") { expect(p.start.x).toBe(W + 20); expect(p.start.y).toBeGreaterThanOrEqual(H * 0.05); expect(p.start.y).toBeLessThanOrEqual(H * 0.95); }
      if (p.side === "top") { expect(p.start.y).toBe(-20); expect(p.start.x).toBeGreaterThanOrEqual(W * 0.05); expect(p.start.x).toBeLessThanOrEqual(W * 0.95); }
      if (p.side === "bottom") { expect(p.start.y).toBe(H + 20); expect(p.start.x).toBeGreaterThanOrEqual(W * 0.05); expect(p.start.x).toBeLessThanOrEqual(W * 0.95); }
    }
  });

  it("ends each path inside the middle 20%..80% of one of the targets", () => {
    for (const p of make(5)) {
      const inside = targets.some((t) => p.end.x >= t.x + t.w * 0.2 - 1e-9 && p.end.x <= t.x + t.w * 0.8 + 1e-9 && p.end.y >= t.y + t.h * 0.2 - 1e-9 && p.end.y <= t.y + t.h * 0.8 + 1e-9);
      expect(inside).toBe(true);
    }
  });

  it("uses more than one target and gives colours 0..3 and widths 0.6..1.8", () => {
    const ps = make(9);
    const ends = new Set(ps.map((p) => targets.findIndex((t) => p.end.x >= t.x && p.end.x <= t.x + t.w)));
    expect(ends.size).toBeGreaterThan(1);
    for (const p of ps) {
      expect([0, 1, 2, 3]).toContain(p.color);
      expect(p.width).toBeGreaterThanOrEqual(0.6);
      expect(p.width).toBeLessThanOrEqual(1.8);
    }
  });

  it("bends: control points are not on the straight line", () => {
    const ps = make(13);
    const bent = ps.filter((p) => {
      const dx = p.end.x - p.start.x, dy = p.end.y - p.start.y, len = Math.hypot(dx, dy);
      const dist = Math.abs((p.c1.x - p.start.x) * dy - (p.c1.y - p.start.y) * dx) / len;
      return dist > 1;
    });
    expect(bent.length).toBeGreaterThan(ps.length / 2);
  });

  it("never contains a mirrored pair (tolerance 3% of width)", () => {
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const ps = make(seed);
      for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) expect(isMirrored(ps[i], ps[j], W, 0.03)).toBe(false);
    }
  });

  it("is deterministic per seed and differs across seeds", () => {
    expect(make(21)).toEqual(make(21));
    expect(make(21)).not.toEqual(make(22));
  });

  it("works with a single target", () => {
    const ps = makePaths({ width: 375, height: 812, targets: [targets[0]], count: 11, rng: mulberry32(1) });
    expect(ps).toHaveLength(11);
  });
});

describe("isMirrored", () => {
  const P = (x, y) => ({ side: "left", start: { x, y }, c1: { x, y }, c2: { x, y }, end: { x, y }, color: 0, width: 1 });
  it("detects a start point mirrored across the vertical centre line", () => {
    expect(isMirrored(P(-20, 400), P(1460, 405), 1440, 0.03)).toBe(true);
    expect(isMirrored(P(-20, 400), P(1460, 500), 1440, 0.03)).toBe(false);
    expect(isMirrored(P(300, -20), P(1140, -20), 1440, 0.03)).toBe(true);
  });
});

describe("pointAt", () => {
  const p = { side: "left", start: { x: 0, y: 0 }, c1: { x: 0, y: 100 }, c2: { x: 100, y: 100 }, end: { x: 100, y: 0 }, color: 0, width: 1 };
  it("is the cubic Bezier point", () => {
    expect(pointAt(p, 0)).toEqual({ x: 0, y: 0 });
    expect(pointAt(p, 1)).toEqual({ x: 100, y: 0 });
    const m = pointAt(p, 0.5);
    expect(m.x).toBeCloseTo(50, 9);
    expect(m.y).toBeCloseTo(75, 9);
  });
});
