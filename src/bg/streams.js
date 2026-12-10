import { mulberry32, hashSeed } from "./rng.js";
import { makePaths, pointAt, sideQuotas } from "./paths.js";
import { progress, intensity, activePathCount, createFlow } from "./flow.js";
import { makeDeco, pathLength } from "./glyphs.js";

/**
 * Read target rectangles from the page.
 * @param {Document} doc
 * @param {Window} win
 * @returns {{x:number,y:number,w:number,h:number}[]}
 */
export function readTargets(doc, win) {
  // (1) #hero-name .ch.ini with non-zero rect
  const inis = doc.querySelectorAll("#hero-name .ch.ini");
  if (inis.length > 0) {
    const targets = [];
    for (const el of inis) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        targets.push({ x: r.left, y: r.top, w: r.width, h: r.height });
      }
    }
    if (targets.length > 0) return targets;
  }
  // (2) first .mono with non-zero rect: split into four equal boxes
  const mono = doc.querySelector(".mono");
  if (mono) {
    const r = mono.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      return [0, 1, 2, 3].map((i) => ({
        x: r.left + i * r.width / 4,
        y: r.top,
        w: r.width / 4,
        h: r.height,
      }));
    }
  }
  // (3) fallback: one centred box
  return [{ x: win.innerWidth * 0.25, y: win.innerHeight * 0.35, w: win.innerWidth * 0.5, h: win.innerHeight * 0.3 }];
}

/**
 * Start the stream canvas animation.
 * @param {{win?:Window, doc?:Document, getContext?:(c:HTMLCanvasElement)=>CanvasRenderingContext2D|null, raf?:(f:Function)=>number, caf?:(id:number)=>void, reduced?:boolean}} opts
 * @returns {{canvas:HTMLCanvasElement, tick:(now:number)=>void, stop:()=>void}}
 */
export function start(opts = {}) {
  const win = opts.win ?? window;
  const doc = opts.doc ?? document;
  const getContext = opts.getContext ?? ((c) => c.getContext("2d"));
  const raf = opts.raf ?? ((f) => win.requestAnimationFrame(f));
  const caf = opts.caf ?? ((id) => win.cancelAnimationFrame(id));
  const reduced = opts.reduced ?? !!(win.matchMedia && win.matchMedia("(prefers-reduced-motion: reduce)").matches);

  const canvas = doc.createElement("canvas");
  canvas.id = "streams";
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;z-index:-1;pointer-events:none";
  doc.body.prepend(canvas);

  const ctx = getContext(canvas);

  let paths = [];
  let flow = null;
  let colors = [];
  let alpha = 0.6;
  const decoRng = mulberry32(hashSeed("deco"));
  let rafId = null;
  let last = null;
  let frame = 0;
  let lastBuild = 0;
  let pulses = [];
  let currentTargets = null;
  let resizeTimer = null;
  let observer = null;
  let size = { w: 0, h: 0 };

  /* Phones change innerHeight as the address bar slides in and out while scrolling.
     The canvas takes the tallest (address bar hidden) height when the browser can
     report it, and only rebuilds for a new width or a height change of more than
     200px, so the paths, and the bits on them, stay put. */
  function viewHeight() {
    let tall = 0;
    try {
      const probe = doc.createElement("div");
      probe.style.cssText = "position:fixed;top:0;height:100lvh;width:0;visibility:hidden;pointer-events:none";
      doc.body.appendChild(probe);
      tall = probe.getBoundingClientRect().height;
      probe.remove();
    } catch {}
    return Math.round(Math.max(win.innerHeight, tall || 0));
  }

  function readColors() {
    const cs = win.getComputedStyle(doc.documentElement);
    colors = ["--stream-a", "--stream-b", "--stream-c", "--stream-d"].map(
      (v) => cs.getPropertyValue(v).trim()
    );
    const a = parseFloat(cs.getPropertyValue("--stream-alpha"));
    alpha = a || 0.6;
  }

  function build() {
    const w = win.innerWidth, h = viewHeight();
    size = { w, h };
    const dpr = Math.min(win.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.height = h + "px";
    const count = w < 640 ? 11 : 18;
    currentTargets = readTargets(doc, win);
    paths = makePaths({ width: w, height: h, targets: currentTargets, count, rng: mulberry32(hashSeed(w + "x" + h)) });
    for (const p of paths) p.len = pathLength(p);
    const q = sideQuotas(count);
    canvas.dataset.sides = `left:${q.left},right:${q.right},top:${q.top},bottom:${q.bottom}`;
    // phones have fewer, shorter paths: a third of the rate keeps the bits apart
    if (!flow) flow = createFlow({ paths, rng: mulberry32(hashSeed("flow")), rate: w < 640 ? 0.35 : 1 });
    lastBuild = performance.now();
  }

  /* Packets are drawn as data on a bus: dashed trace lines and trains of square
     bits (lit = 1, dim = 0) that lengthen as the reader scrolls. */
  function draw(I, withPackets, now = 0) {
    if (!ctx) return;
    const dpr = Math.min(win.devicePixelRatio || 1, 2);
    const { w, h } = size;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    canvas.dataset.coverage = "0";
    // nothing on the first screen until the reader scrolls (packets already in flight drain out)
    if (!(I > 0) && !(withPackets && flow && flow.packets.length)) { ctx.globalAlpha = 1; return; }
    const n = activePathCount(I, paths.length);
    ctx.lineCap = "butt";
    ctx.setLineDash([5, 7]);
    ctx.lineDashOffset = -(now * 0.012) % 12;
    for (let i = 0; i < n; i++) {
      const p = paths[i];
      ctx.strokeStyle = colors[p.color] || colors[0];
      ctx.lineWidth = Math.max(0.8, p.width * 0.8);
      ctx.globalAlpha = alpha * (0.14 + 0.32 * I);
      ctx.beginPath();
      ctx.moveTo(p.start.x, p.start.y);
      ctx.bezierCurveTo(p.c1.x, p.c1.y, p.c2.x, p.c2.y, p.end.x, p.end.y);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    if (withPackets && flow) {
      let filled = 0;
      for (const pkt of flow.packets) {
        const path = paths[pkt.path];
        if (!path) continue;
        if (!pkt.deco) pkt.deco = makeDeco(decoRng, I);
        const color = colors[path.color] || colors[0];
        // fade in off the edge, fade out into the letter so S.U.A.D stays clean
        const fade = Math.min(1, pkt.t / 0.08, (1 - pkt.t) / 0.12);
        const side = 2 + pkt.size;
        const gap = (side + 2.5) / (path.len || 300);
        const bits = pkt.deco.bits;
        filled += bits.length * (side + 2.5);
        ctx.fillStyle = color;
        for (let k = 0; k < bits.length; k++) {
          const t = pkt.t - k * gap;
          if (t < 0) break;
          const pt = pointAt(path, t);
          ctx.globalAlpha = Math.min(1, alpha * fade * (bits[k] ? 1.25 : 0.4));
          ctx.fillRect(pt.x - side / 2, pt.y - side / 2, side, side);
        }
      }
      // share of the active paths' length covered by bits (1 = a solid stream)
      let total = 0;
      for (let i = 0; i < n; i++) total += paths[i].len || 0;
      canvas.dataset.coverage = total ? (filled / total).toFixed(2) : "0";
    }

    // arrivals: a small square ping in the stream's colour
    ctx.lineWidth = 1;
    for (const pulse of pulses) {
      const r = 2 + 8 * pulse.age / 0.6;
      ctx.strokeStyle = pulse.color || colors[0];
      ctx.globalAlpha = alpha * (1 - pulse.age / 0.6);
      ctx.strokeRect(pulse.x - r, pulse.y - r, r * 2, r * 2);
    }

    ctx.globalAlpha = 1;
  }

  function drawStatic() {
    const I = intensity(progress(win.scrollY, doc.documentElement.scrollHeight, win.innerHeight));
    draw(I, false);
    canvas.dataset.state = "static";
    canvas.dataset.packets = "0";
  }

  function onResize() {
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (win.innerWidth === size.w && Math.abs(win.innerHeight - size.h) <= 200) return;
      build();
      if (reduced) drawStatic();
    }, 150);
  }

  function onVisibility() {
    if (doc.visibilityState === "hidden") {
      if (rafId !== null) caf(rafId);
      rafId = null;
      canvas.dataset.state = "paused";
    } else if (!reduced) {
      last = null;
      rafId = raf(tick);
    }
  }

  function onScroll() {
    if (reduced) drawStatic();
  }

  function tick(now) {
    const dt = last === null ? 0 : (now - last) / 1000;
    last = now;
    frame++;

    const I = intensity(progress(win.scrollY, doc.documentElement.scrollHeight, win.innerHeight));

    // Note pulses for packets about to arrive this step
    const clampedDt = Math.min(Math.max(dt, 0), 0.1);
    for (const pkt of flow.packets) {
      if (pkt.t + pkt.speed * clampedDt >= 1) {
        const path = paths[pkt.path];
        if (path) {
          pulses.push({ x: path.end.x, y: path.end.y, age: 0, color: colors[path.color] || colors[0] });
        }
      }
    }
    if (pulses.length > 40) pulses = pulses.slice(pulses.length - 40);

    flow.step(dt, I);

    // Age and prune pulses
    for (const p of pulses) p.age += dt;
    pulses = pulses.filter((p) => p.age < 0.6);

    // Target following: every 10th frame
    if (frame % 10 === 0) {
      const newTargets = readTargets(doc, win);
      let diff = 0;
      const minLen = Math.min(newTargets.length, currentTargets.length);
      for (let i = 0; i < minLen; i++) {
        diff += Math.abs(newTargets[i].x - currentTargets[i].x) +
                Math.abs(newTargets[i].y - currentTargets[i].y) +
                Math.abs(newTargets[i].w - currentTargets[i].w) +
                Math.abs(newTargets[i].h - currentTargets[i].h);
      }
      if (diff > 24 && performance.now() - lastBuild > 500) {
        build();
      }
    }

    draw(I, true, now);
    canvas.dataset.state = "running";
    canvas.dataset.intensity = I.toFixed(3);
    canvas.dataset.packets = String(flow.packets.length);
    canvas.dataset.paths = String(activePathCount(I, paths.length));
    rafId = raf(tick);
  }

  // Attach listeners
  win.addEventListener("resize", onResize);
  if (reduced) win.addEventListener("scroll", onScroll, { passive: true });
  doc.addEventListener("visibilitychange", onVisibility);

  // MutationObserver for theme changes
  if (typeof MutationObserver !== "undefined") {
    observer = new MutationObserver(() => readColors());
    observer.observe(doc.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  }

  readColors();
  build();

  if (reduced) {
    drawStatic();
  } else {
    rafId = raf(tick);
  }

  function stop() {
    if (rafId !== null) caf(rafId);
    rafId = null;
    win.removeEventListener("resize", onResize);
    win.removeEventListener("scroll", onScroll);
    doc.removeEventListener("visibilitychange", onVisibility);
    if (observer) observer.disconnect();
    if (resizeTimer) clearTimeout(resizeTimer);
    canvas.remove();
  }

  return { canvas, tick, stop };
}

if (typeof window !== "undefined" && !window.__streamsManual) start();
