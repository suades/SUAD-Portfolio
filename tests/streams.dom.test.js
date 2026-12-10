import { describe, it, expect, beforeEach, vi } from "vitest";

window.__streamsManual = true;
const { start, readTargets } = await import("../src/bg/streams.js");

function fakeCtx() {
  const calls = {};
  const handler = { get: (_t, k) => (k in _t ? _t[k] : (calls[k] = calls[k] || 0, (...a) => { calls[k]++; })), set: (t, k, v) => { t[k] = v; return true; } };
  return { ctx: new Proxy({}, handler), calls };
}
function fakeWin({ w = 1440, h = 900, scrollY = 0 } = {}) {
  const listeners = {};
  return {
    innerWidth: w, innerHeight: h, scrollY, devicePixelRatio: 2,
    addEventListener: (t, f) => { (listeners[t] = listeners[t] || []).push(f); },
    removeEventListener: (t, f) => { listeners[t] = (listeners[t] || []).filter((x) => x !== f); },
    fire: (t) => (listeners[t] || []).forEach((f) => f(new Event(t))),
    listeners,
    getComputedStyle: () => ({ getPropertyValue: (k) => ({ "--stream-a": "#0062cc", "--stream-b": "#7a4dd8", "--stream-c": "#0f9d8a", "--stream-d": "#d9488b", "--stream-alpha": "0.55" })[k] || "" }),
  };
}
function setup(opts = {}) {
  const win = fakeWin(opts);
  Object.defineProperty(document.documentElement, "scrollHeight", { value: opts.scrollHeight ?? 4000, configurable: true });
  const { ctx, calls } = fakeCtx();
  const raf = vi.fn(() => 7), caf = vi.fn();
  const c = start({ win, doc: document, getContext: () => ctx, raf, caf, reduced: !!opts.reduced });
  return { c, win, calls, raf, caf };
}

beforeEach(() => {
  document.body.innerHTML = '<main><p>hi</p></main>';
  Object.defineProperty(document, "visibilityState", { value: "visible", configurable: true });
});

describe("streams canvas", () => {
  it("prepends a fixed, hidden-from-AT canvas behind everything", () => {
    const { c } = setup();
    const cv = document.body.firstElementChild;
    expect(cv).toBe(c.canvas);
    expect(cv.tagName).toBe("CANVAS");
    expect(cv.id).toBe("streams");
    expect(cv.getAttribute("aria-hidden")).toBe("true");
    expect(cv.style.position).toBe("fixed");
    expect(cv.style.zIndex).toBe("-1");
    expect(cv.style.pointerEvents).toBe("none");
    c.stop();
  });

  it("sizes the backing store by devicePixelRatio (capped at 2)", () => {
    const { c } = setup({ w: 1440, h: 900 });
    expect(c.canvas.width).toBe(2880);
    expect(c.canvas.height).toBe(1800);
    c.stop();
  });

  it("builds 18 paths on desktop and 11 on phones, with uneven sides", () => {
    let { c } = setup({ w: 1440, h: 900 });
    expect(c.canvas.dataset.sides).toBe("left:6,right:4,top:3,bottom:5");
    c.stop();
    ({ c } = setup({ w: 375, h: 812 }));
    expect(c.canvas.dataset.sides).toBe("left:4,right:2,top:2,bottom:3");
    c.stop();
  });

  it("requests animation frames and reports state, intensity and packets", () => {
    const { c, win, raf, calls } = setup();
    expect(raf).toHaveBeenCalled();
    c.tick(1000); c.tick(1100);
    expect(c.canvas.dataset.state).toBe("running");
    expect(Number(c.canvas.dataset.intensity)).toBe(0);
    expect(Number(c.canvas.dataset.packets)).toBe(0);
    win.scrollY = 3100; // bottom: scrollHeight 4000 - innerHeight 900
    for (let t = 1200; t < 12000; t += 100) c.tick(t);
    expect(Number(c.canvas.dataset.intensity)).toBeCloseTo(1, 3);
    expect(Number(c.canvas.dataset.packets)).toBeGreaterThan(60);
    expect(Number(c.canvas.dataset.paths)).toBe(18);
    expect(calls.bezierCurveTo).toBeGreaterThan(0);
    // Packets look like data: square bits, monospace labels, dashed bus lines
    expect(calls.fillRect).toBeGreaterThan(0);
    expect(calls.fillText).toBeUndefined(); // bits only, no words
    expect(Number(c.canvas.dataset.coverage)).toBeGreaterThan(0.6); // near-continuous at the bottom
    expect(calls.setLineDash).toBeGreaterThan(0);
    c.stop();
  });

  it("has far fewer packets at the top than at the bottom", () => {
    const top = setup();
    for (let t = 1000; t < 11000; t += 100) top.c.tick(t);
    const nTop = Number(top.c.canvas.dataset.packets);
    top.c.stop();
    const bottom = setup({ scrollY: 3100 });
    for (let t = 1000; t < 11000; t += 100) bottom.c.tick(t);
    const nBottom = Number(bottom.c.canvas.dataset.packets);
    bottom.c.stop();
    expect(nTop).toBe(0);
    expect(nBottom).toBeGreaterThan(100);
  });

  it("reduced motion: no animation loop, static paths, zero packets", () => {
    const top = setup({ reduced: true });
    expect(top.calls.bezierCurveTo).toBeUndefined(); // nothing on the first screen
    top.c.stop();
    const { c, raf, calls } = setup({ reduced: true, scrollY: 1500 });
    expect(raf).not.toHaveBeenCalled();
    expect(c.canvas.dataset.state).toBe("static");
    expect(c.canvas.dataset.packets).toBe("0");
    expect(calls.bezierCurveTo).toBeGreaterThan(0);
    c.stop();
  });

  it("pauses while the tab is hidden and resumes when visible", () => {
    const { c, raf, caf } = setup();
    Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
    expect(c.canvas.dataset.state).toBe("paused");
    expect(caf).toHaveBeenCalled();
    const before = raf.mock.calls.length;
    Object.defineProperty(document, "visibilityState", { value: "visible", configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
    expect(raf.mock.calls.length).toBeGreaterThan(before);
    c.tick(5000);
    expect(c.canvas.dataset.state).toBe("running");
    c.stop();
  });

  it("stop removes the canvas, cancels the frame and its listeners", () => {
    const { c, win, caf } = setup();
    c.stop();
    expect(document.getElementById("streams")).toBeNull();
    expect(caf).toHaveBeenCalled();
    expect((win.listeners.resize || []).length).toBe(0);
    expect((win.listeners.scroll || []).length).toBe(0);
  });

  it("still works without a 2D context (draws nothing, keeps counting)", () => {
    const win = fakeWin();
    Object.defineProperty(document.documentElement, "scrollHeight", { value: 4000, configurable: true });
    const c = start({ win, doc: document, getContext: () => null, raf: () => 1, caf: () => {}, reduced: false });
    c.tick(1000); c.tick(1100);
    expect(c.canvas.dataset.state).toBe("running");
    c.stop();
  });
});

describe("readTargets", () => {
  const rect = (x, y, w, h) => () => ({ left: x, top: y, width: w, height: h, right: x + w, bottom: y + h, x, y });
  it("uses the four S.U.A.D initials on the home page", () => {
    document.body.innerHTML = '<div id="hero-name"><span class="ch ini">S</span><span class="ch">h</span><span class="ch ini">U</span><span class="ch ini">A</span><span class="ch ini">D</span></div>';
    const ini = document.querySelectorAll("#hero-name .ch.ini");
    ini.forEach((el, i) => { el.getBoundingClientRect = rect(100 + i * 200, 300, 120, 160); });
    const t = readTargets(document, { innerWidth: 1440, innerHeight: 900 });
    expect(t).toEqual([0, 1, 2, 3].map((i) => ({ x: 100 + i * 200, y: 300, w: 120, h: 160 })));
  });
  it("splits the .mono monogram into four equal boxes on project pages", () => {
    document.body.innerHTML = '<div class="mono" aria-hidden="true"></div>';
    document.querySelector(".mono").getBoundingClientRect = rect(200, 250, 800, 300);
    const t = readTargets(document, { innerWidth: 1440, innerHeight: 900 });
    expect(t).toEqual([0, 1, 2, 3].map((i) => ({ x: 200 + i * 200, y: 250, w: 200, h: 300 })));
  });
  it("falls back to one centred box", () => {
    document.body.innerHTML = "<p>nothing</p>";
    expect(readTargets(document, { innerWidth: 1000, innerHeight: 800 })).toEqual([{ x: 250, y: 280, w: 500, h: 240 }]);
  });
  it("ignores zero-size initials (hidden) and falls back", () => {
    document.body.innerHTML = '<div id="hero-name"><span class="ch ini">S</span></div>';
    document.querySelector(".ini").getBoundingClientRect = rect(0, 0, 0, 0);
    expect(readTargets(document, { innerWidth: 1000, innerHeight: 800 })).toEqual([{ x: 250, y: 280, w: 500, h: 240 }]);
  });
});

describe("phone address bar", () => {
  it("keeps the same paths when only the height changes by an address bar (up to 200px)", () => {
    vi.useFakeTimers();
    const { c, win } = setup({ w: 390, h: 700 });
    const before = { w: c.canvas.width, h: c.canvas.height, css: c.canvas.style.height };
    expect(before.css).toBe("700px");
    win.innerHeight = 780; win.fire("resize"); vi.advanceTimersByTime(300);
    win.innerHeight = 640; win.fire("resize"); vi.advanceTimersByTime(300);
    expect({ w: c.canvas.width, h: c.canvas.height, css: c.canvas.style.height }).toEqual(before);
    c.stop(); vi.useRealTimers();
  });

  it("rebuilds when the width changes (rotation) or the height changes a lot", () => {
    vi.useFakeTimers();
    const { c, win } = setup({ w: 390, h: 700 });
    win.innerWidth = 844; win.innerHeight = 390; win.fire("resize"); vi.advanceTimersByTime(300);
    expect(c.canvas.width).toBe(1688);
    expect(c.canvas.style.height).toBe("390px");
    win.innerHeight = 700; win.fire("resize"); vi.advanceTimersByTime(300);
    expect(c.canvas.style.height).toBe("700px");
    c.stop(); vi.useRealTimers();
  });
});
