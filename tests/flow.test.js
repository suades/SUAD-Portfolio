import { describe, it, expect } from "vitest";
import { progress, intensity, spawnRate, activePathCount, createFlow } from "../src/bg/flow.js";

const fakePaths = (n) => Array.from({ length: n }, (_, i) => ({ id: i }));
const constRng = (v) => () => v;
const seq = (vals) => { let i = 0; return () => vals[i++ % vals.length]; };

describe("progress", () => {
  it("is scrollY over the scrollable height, clamped to 0..1", () => {
    expect(progress(0, 3000, 1000)).toBe(0);
    expect(progress(500, 3000, 1000)).toBe(0.25);
    expect(progress(2000, 3000, 1000)).toBe(1);
    expect(progress(2600, 3000, 1000)).toBe(1);
    expect(progress(-40, 3000, 1000)).toBe(0);
  });
  it("is 0 when the page does not scroll", () => {
    expect(progress(0, 800, 800)).toBe(0);
    expect(progress(10, 700, 800)).toBe(0);
  });
});

describe("intensity", () => {
  it("is 0 at the top, then 0.03 + 0.97 * p^1.5, clamped", () => {
    expect(intensity(0)).toBe(0);
    expect(intensity(0.001)).toBeCloseTo(0.03 + 0.97 * 0.001 ** 1.5, 12);
    expect(intensity(1)).toBeCloseTo(1, 12);
    expect(intensity(0.25)).toBeCloseTo(0.03 + 0.97 * 0.125, 12);
    expect(intensity(-1)).toBe(0);
    expect(intensity(2)).toBeCloseTo(1, 12);
  });
  it("rises at every quarter", () => {
    const v = [0, 0.25, 0.5, 0.75, 1].map(intensity);
    for (let i = 1; i < v.length; i++) expect(v[i]).toBeGreaterThan(v[i - 1]);
  });
});

describe("spawnRate and activePathCount", () => {
  it("spawnRate is 0 with no intensity, else 0.5 + 90 * I^2 packets per second", () => {
    expect(spawnRate(0)).toBe(0);
    expect(spawnRate(1)).toBeCloseTo(90.5, 12);
    expect(spawnRate(0.5)).toBeCloseTo(23, 12);
  });
  it("activePathCount opens more paths as intensity grows, at least 2, at most total", () => {
    expect(activePathCount(0.03, 18)).toBe(5);
    expect(activePathCount(1, 18)).toBe(18);
    expect(activePathCount(0.03, 4)).toBe(2);
    expect(activePathCount(0.5, 18)).toBe(11);
  });
});

describe("createFlow", () => {
  it("starts empty", () => {
    const f = createFlow({ paths: fakePaths(18), rng: constRng(0.5) });
    expect(f.packets).toEqual([]);
    expect(f.arrivals).toBe(0);
  });

  it("spawns by accumulating spawnRate * dt and gives packets speed and size from rng", () => {
    const f = createFlow({ paths: fakePaths(18), rng: constRng(0.5) });
    // I = 1 -> 90.5 per second; dt 0.1 -> 9.05 -> 9 spawned, 0.05 carried
    const r = f.step(0.1, 1);
    expect(r.spawned).toBe(9);
    expect(f.packets).toHaveLength(9);
    const p = f.packets[0];
    expect(p.path).toBe(9); // floor(0.5 * activePathCount(1, 18) = 18)
    expect(p.speed).toBeCloseTo(0.18 + 0.5 * 0.24, 12);
    expect(p.size).toBeCloseTo(1.2 + 0.5 * 1.4, 12);
    expect(p.t).toBe(0);
    const r2 = f.step(0.1, 1); // 0.05 + 9.05 = 9.1 -> 9 more
    expect(r2.spawned).toBe(9);
  });

  it("rate scales how many packets spawn", () => {
    const f = createFlow({ paths: fakePaths(18), rng: constRng(0.5), rate: 0.35 });
    expect(f.step(0.1, 1).spawned).toBe(3); // 90.5 * 0.35 * 0.1 = 3.17
  });

  it("spawns nothing at zero intensity (the first screen)", () => {
    const f = createFlow({ paths: fakePaths(18), rng: constRng(0.5) });
    for (let i = 0; i < 100; i++) f.step(0.1, 0);
    expect(f.packets).toHaveLength(0);
  });

  it("only picks among the first activePathCount paths", () => {
    const f = createFlow({ paths: fakePaths(18), rng: seq([0.99]) });
    f.step(0.1, 0.03); // nothing yet (0.5/s * 0.1)
    for (let i = 0; i < 40; i++) f.step(0.1, 0.03);
    expect(f.packets.length).toBeGreaterThan(0);
    for (const p of f.packets) expect(p.path).toBeLessThan(5);
  });

  it("advances packets by speed * dt and counts arrivals at t >= 1", () => {
    const f = createFlow({ paths: fakePaths(18), rng: constRng(0) }); // speed 0.18
    f.step(0.1, 1); // spawns 9 at t = 0 (spawned packets are not advanced in the step that creates them)
    expect(f.packets.every((p) => p.t === 0)).toBe(true);
    f.step(0.05, 0); // advance 0.009
    expect(f.packets[0].t).toBeCloseTo(0.009, 12);
    let arrived = 0;
    for (let i = 0; i < 80; i++) arrived += f.step(0.1, 0).arrived;
    expect(arrived).toBeGreaterThanOrEqual(4);
    expect(f.arrivals).toBe(arrived);
    expect(f.packets.every((p) => p.t < 1)).toBe(true);
  });

  it("clamps dt to 0.1 s (a background tab coming back does not burst)", () => {
    const f = createFlow({ paths: fakePaths(18), rng: constRng(0.5) });
    const r = f.step(5, 1);
    expect(r.spawned).toBe(9);
  });

  it("never holds more than maxPackets and drops the backlog when full", () => {
    const f = createFlow({ paths: fakePaths(18), rng: constRng(0.01), maxPackets: 10 });
    for (let i = 0; i < 20; i++) f.step(0.1, 1);
    expect(f.packets.length).toBeLessThanOrEqual(10);
  });

  it("holds more packets at every quarter of the scroll (steady state)", () => {
    const counts = [0, 0.25, 0.5, 0.75, 1].map((p) => {
      let x = 1;
      const rng = () => { x = (x * 16807) % 2147483647; return (x - 1) / 2147483646; };
      const f = createFlow({ paths: fakePaths(18), rng });
      for (let i = 0; i < 300; i++) f.step(0.1, intensity(p));
      return f.packets.length;
    });
    for (let i = 1; i < counts.length; i++) expect(counts[i]).toBeGreaterThan(counts[i - 1]);
    expect(counts[0]).toBeLessThanOrEqual(5);
    expect(counts[4]).toBeGreaterThan(80);
  });
});
