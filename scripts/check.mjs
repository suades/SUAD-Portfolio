// Site checks against the built site: node scripts/check.mjs [--only pages,intro,theme,glass,timeline,content,buttons,legible,streams,beacon,perf,resume] [--no-build]
// Builds into .check-dist with VITE_TRACK_LOCAL=1, serves it on a local port and records beacon posts to /api/view.
import { chromium } from "@playwright/test";
import { mkdirSync, existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { execSync } from "node:child_process";
import http from "node:http";
import { inflateSync } from "node:zlib";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, ".check-dist");
const shots = join(root, "design", "mockups", "shots");
mkdirSync(shots, { recursive: true });
const only = process.argv.includes("--only") ? process.argv[process.argv.indexOf("--only") + 1].split(",") : null;
const want = (k) => !only || only.includes(k);
const failures = [];
const fail = (m) => { failures.push(m); console.log("FAIL " + m); };

if (!process.argv.includes("--no-build")) execSync("npx vite build --outDir .check-dist --emptyOutDir --logLevel error", { cwd: root, stdio: "inherit", env: { ...process.env, VITE_TRACK_LOCAL: "1" } });
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".jpg": "image/jpeg", ".png": "image/png", ".pdf": "application/pdf", ".svg": "image/svg+xml", ".json": "application/json" };
const beacons = [];
const server = http.createServer((req, res) => {
  const u = new URL(req.url, "http://x");
  if (u.pathname === "/api/view") {
    if (req.method !== "POST") { res.writeHead(404).end(); return; }
    let body = ""; req.on("data", (c) => { body += c; }); req.on("end", () => { try { beacons.push(JSON.parse(body)); } catch { beacons.push({ bad: body }); } res.writeHead(204).end(); });
    return;
  }
  let f = normalize(join(out, decodeURIComponent(u.pathname === "/" ? "/index.html" : u.pathname)));
  if (!f.startsWith(out) || !existsSync(f) || statSync(f).isDirectory()) { res.writeHead(404).end("not found"); return; }
  res.writeHead(200, { "content-type": types[extname(f)] || "application/octet-stream" }).end(readFileSync(f));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}/`;
const url = (p) => base + p;

async function launch() {
  if (process.env.CHROME_PATH) return chromium.launch({ executablePath: process.env.CHROME_PATH });
  try { return await chromium.launch(); } catch (err) {
    const cache = join(homedir(), "Library/Caches/ms-playwright");
    const dirs = existsSync(cache) ? readdirSync(cache).filter((d) => d.startsWith("chromium_headless_shell-")).sort().reverse() : [];
    for (const d of dirs) for (const sub of readdirSync(join(cache, d))) {
      const exe = join(cache, d, sub, "chrome-headless-shell");
      if (existsSync(exe)) return chromium.launch({ executablePath: exe });
    }
    throw err;
  }
}
const browser = await launch();

async function open(path, opts = {}) {
  const ctx = await browser.newContext({ viewport: opts.vp || { width: 1440, height: 900 }, colorScheme: opts.scheme || "light", reducedMotion: opts.reduce ? "reduce" : "no-preference", isMobile: !!opts.touch, hasTouch: !!opts.touch });
  if (opts.blockStorage) await ctx.addInitScript(() => { Object.defineProperty(window, "localStorage", { get() { throw new Error("blocked"); } }); Object.defineProperty(window, "sessionStorage", { get() { throw new Error("blocked"); } }); });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  pg.on("pageerror", (e) => errors.push(String(e)));
  const t0 = Date.now();
  await pg.goto(url(path), { waitUntil: "load" });
  return { ctx, pg, errors, t0 };
}
async function settle(pg) {
  await pg.waitForFunction(() => window.__introDone > 0, null, { timeout: 8000 }).catch(() => {});
  await pg.evaluate(async () => {
    document.documentElement.style.scrollBehavior = "auto";
    const H = document.documentElement.scrollHeight;
    for (let y = 0; y < H; y += innerHeight * 0.6) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
    scrollTo(0, 0);
  });
  await pg.waitForTimeout(1100);
}

const legibility = () => {
  const parse = (c) => {
    if (!c) return null;
    let m = c.match(/^rgba?\(([^)]+)\)/);
    if (m) { const v = m[1].split(/[\s,/]+/).filter(Boolean).map(Number); return [v[0], v[1], v[2], v[3] ?? 1]; }
    m = c.match(/^color\(srgb ([^)]+)\)/);
    if (m) { const v = m[1].split(/[\s/]+/).filter(Boolean).map(Number); return [v[0] * 255, v[1] * 255, v[2] * 255, v[3] ?? 1]; }
    return null;
  };
  const over = (t, b) => { const a = t[3]; return [t[0] * a + b[0] * (1 - a), t[1] * a + b[1] * (1 - a), t[2] * a + b[2] * (1 - a), 1]; };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const root = getComputedStyle(document.documentElement);
  const accent = parse(getComputedStyle(document.querySelector(".nav .btn.primary") || document.body).backgroundColor);
  const monoOp = parseFloat(root.getPropertyValue("--mono-op")) || 0;
  const bgOf = (el, worst) => {
    const chain = []; for (let n = el; n && n.nodeType === 1; n = n.parentElement) chain.push(n);
    let bg = parse(getComputedStyle(document.body).backgroundColor) || [255, 255, 255, 1];
    if (bg[3] === 0) bg = [255, 255, 255, 1];
    if (worst && accent && monoOp) bg = over([accent[0], accent[1], accent[2], monoOp], bg);
    for (const n of chain.reverse()) { const cs = getComputedStyle(n); if (cs.backgroundImage.includes("url(")) return null; const c = parse(cs.backgroundColor); if (c && c[3] > 0) bg = over(c, bg); }
    return bg;
  };
  const bad = [], seen = new Set();
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const text = w.currentNode.textContent.trim(); if (!text) continue;
    const el = w.currentNode.parentElement; if (!el || seen.has(el)) continue; seen.add(el);
    if (el.closest("script, style, .sr, [hidden], .backdrop, [aria-hidden='true'].pop")) continue;
    const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1) continue;
    const cs = getComputedStyle(el); if (cs.visibility === "hidden" || cs.display === "none") continue;
    let op = 1; for (let n = el; n; n = n.parentElement) op *= parseFloat(getComputedStyle(n).opacity);
    if (op < 0.05) continue;
    const size = parseFloat(cs.fontSize);
    if (size < 12) bad.push(`${size}px "${text.slice(0, 30)}"`);
    const fg0 = parse(el.closest("svg") ? cs.fill : cs.color); if (!fg0) continue;
    const big = size >= 24 || (size >= 18.66 && parseInt(cs.fontWeight) >= 700);
    const need = big ? 3 : 4.5;
    let got = Infinity;
    for (const worst of [false, !!el.closest(".glass")]) { const bg = bgOf(el, worst); if (!bg) continue; got = Math.min(got, ratio(over([fg0[0], fg0[1], fg0[2], fg0[3] * op], bg), bg)); }
    if (got === Infinity) continue;
    if (got < need) bad.push(`${got.toFixed(2)}:1 (need ${need}) "${text.slice(0, 30)}"`);
  }
  return bad;
};

const pages = ["index.html", "project.html?p=amazon-sde", "project.html?p=venting-diary", "project.html?p=jetson-gestures"];
const sizes = [{ width: 375, height: 812, tag: "phone" }, { width: 1440, height: 900, tag: "desktop" }];

if (want("pages") || want("legible")) {
  for (const p of pages) for (const s of sizes) for (const scheme of ["light", "dark"]) {
    const label = `${p} ${s.tag} ${scheme}`;
    const { ctx, pg, errors } = await open(p, { vp: { width: s.width, height: s.height }, scheme });
    await settle(pg);
    if (want("pages")) {
      const over = await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (over > 0) fail(`${label}: horizontal scroll by ${over}px`);
      const hidden = await pg.evaluate(() => document.querySelectorAll("[data-reveal]:not(.in)").length);
      if (hidden) fail(`${label}: ${hidden} panel(s) never revealed`);
      if (errors.length) fail(`${label}: console errors: ${errors.join(" | ").slice(0, 300)}`);
      const name = p.replace(".html", "").replace("?p=", "-");
      await pg.screenshot({ path: join(shots, `${name}-${s.tag}-${scheme}.png`), fullPage: true });
    }
    if (want("legible")) {
      const bad = await pg.evaluate(legibility);
      if (bad.length) fail(`${label}: ${bad.length} legibility issue(s): ${bad.slice(0, 5).join("; ")}`);
      const glass = await pg.evaluate(() => [...document.querySelectorAll(".panel.glass")].map((el) => { const cs = getComputedStyle(el); const m = cs.backgroundColor.match(/[\d.]+/g) || []; return { a: m.length > 3 ? +m[3] : 1, blur: (cs.backdropFilter || cs.webkitBackdropFilter || "").includes("blur") }; }));
      const ground = await pg.evaluate(() => (getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g) || []).slice(0, 3).map(Number));
      if (Math.max(...ground) - Math.min(...ground) < 6) fail(`${label}: ground ${ground} is plain grey/white/black`);
    }
    console.log("ok   " + label);
    await ctx.close();
  }
}

if (want("intro")) {
  for (const vp of [{ width: 375, height: 812 }, { width: 1440, height: 900 }]) {
    const label = `intro ${vp.width}px`;
    const { ctx, pg, t0 } = await open("index.html", { vp });
    await pg.waitForTimeout(900);
    const mid = await pg.evaluate(() => ({ typed: document.querySelectorAll("#hero-name .ch.t").length, total: document.querySelectorAll("#hero-name .ch").length, lede: getComputedStyle(document.getElementById("lede")).opacity }));
    if (!(mid.typed > 0 && mid.typed < mid.total)) fail(`${label}: not typing (${mid.typed}/${mid.total})`);
    if (mid.lede !== "0") fail(`${label}: one-liner visible before the name finished`);
    // while the intro plays the rest of the page stays hidden, the page cannot scroll and the nav is not clickable
    await pg.mouse.move(vp.width / 2, vp.height / 2); await pg.mouse.wheel(0, 700); await pg.keyboard.press("End"); await pg.evaluate(() => scrollBy(0, 600)); await pg.waitForTimeout(250);
    const lock = await pg.evaluate(() => {
      const seen = (el) => { for (let n = el; n && n.nodeType === 1; n = n.parentElement) { const cs = getComputedStyle(n); if (cs.visibility === "hidden" || cs.display === "none" || parseFloat(cs.opacity) < 0.05) return false; } return true; };
      const a = document.querySelector(".nav ul a, .nav a"), r = a.getBoundingClientRect(), hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return { done: document.body.classList.contains("done"), y: scrollY, about: seen(document.querySelector("#about .panel")), footer: seen(document.querySelector("footer") || document.body), navClick: !!hit && !!hit.closest(".nav") && getComputedStyle(hit).pointerEvents !== "none" && seen(hit) };
    });
    if (lock.done) fail(`${label}: intro already finished before the lock check`);
    if (lock.y !== 0) fail(`${label}: page scrolled during the intro (scrollY ${lock.y})`);
    if (lock.about) fail(`${label}: About visible during the intro`);
    if (lock.navClick) fail(`${label}: nav clickable during the intro`);
    if (!lock.y && !lock.about && !lock.navClick) console.log(`     ${label}: page locked while the intro plays`);
    // while the full name types out it must fit the screen and must not widen the page (phones)
    for (const at of [0, 1000]) {
      if (at) await pg.waitForTimeout(at);
      const fit = await pg.evaluate(() => { const r = document.getElementById("hero-name").getBoundingClientRect(); return { right: Math.round(r.right), vw: document.documentElement.clientWidth, sw: document.documentElement.scrollWidth, typed: document.querySelectorAll("#hero-name .ch.t").length }; });
      if (fit.right > fit.vw || fit.sw > fit.vw) fail(`${label}: full name overflows while typing (${fit.typed} letters, right ${fit.right}, page ${fit.sw} > ${fit.vw})`);
      else if (at) console.log(`     ${label}: full name fits while typing (${fit.typed} letters, right edge ${fit.right}/${fit.vw})`);
    }
    try { await pg.waitForFunction(() => window.__introDone > 0, null, { timeout: 5000 - (Date.now() - t0) }); console.log(`     ${label}: done ${Date.now() - t0}ms`); }
    catch { fail(`${label}: did not finish within 5s`); }
    // once it is done the page scrolls normally and About reveals
    await pg.mouse.wheel(0, 900); await pg.waitForTimeout(1200);
    const free = await pg.evaluate(() => ({ y: scrollY, about: parseFloat(getComputedStyle(document.querySelector("#about .panel")).opacity), vis: getComputedStyle(document.querySelector("#about .panel")).visibility }));
    if (free.y < 100 || free.about < 0.9 || free.vis !== "visible") fail(`${label}: page not usable after the intro (scrollY ${free.y}, About opacity ${free.about}, ${free.vis})`);
    else console.log(`     ${label}: scrolls and reveals About after the intro`);
    await pg.evaluate(() => scrollTo(0, 0));
    await pg.waitForTimeout(1000);
    const st = await pg.evaluate(() => {
      const name = document.getElementById("hero-name");
      const visible = [...name.children].filter((c) => { const cs = getComputedStyle(c), r = c.getBoundingClientRect(); return cs.display !== "none" && parseFloat(cs.opacity) > 0.5 && r.width > 1; }).map((c) => c.textContent).join("").trim();
      const op = (id) => getComputedStyle(document.getElementById(id)).opacity;
      const dock = document.getElementById("dock");
      return { visible, lede: op("lede"), dock: op("dock"), nav: op("nav"), heroText: document.querySelector(".hero").innerText,
        resume: !!dock.querySelector('a[data-ev="resume"][href="resume.pdf"]'), links: dock.querySelectorAll('a[href^="https://"]').length, fits: name.getBoundingClientRect().right <= innerWidth };
    });
    if (st.visible !== "S.U.A.D") fail(`${label}: ends on "${st.visible}"`);
    if (st.lede !== "1" || st.dock !== "1" || st.nav !== "1") fail(`${label}: one-liner/dock/nav not shown (${st.lede}/${st.dock}/${st.nav})`);
    if (!st.resume || st.links < 2) fail(`${label}: dock lacks résumé download or links`);
    if (/\d/.test(st.heroText)) fail(`${label}: hero contains numbers: ${st.heroText.match(/.{0,20}\d.{0,20}/)[0]}`);
    if (!st.fits) fail(`${label}: name overflows`);
    await pg.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; scrollTo(0, document.getElementById("work").offsetTop - 40); });
    await pg.waitForTimeout(700);
    const bg = await pg.evaluate(() => {
      const n = document.getElementById("hero-name"), r = n.getBoundingClientRect();
      let op = 1; for (let x = n; x; x = x.parentElement) op *= parseFloat(getComputedStyle(x).opacity);
      return { inView: r.bottom > 0 && r.top < innerHeight && r.width > 50, op, lede: parseFloat(getComputedStyle(document.getElementById("lede")).opacity), extra: document.querySelectorAll(".backdrop, .backdrop span").length };
    });
    if (!bg.inView || bg.op < 0.3) fail(`${label}: S.U.A.D not visible behind the page after scrolling ${JSON.stringify(bg)}`);
    if (bg.lede > 0.1) fail(`${label}: one-liner did not fade on scroll (${bg.lede})`);
    if (bg.extra) fail(`${label}: old background letters still present`);
    await ctx.close();
  }
  const { ctx, pg } = await open("index.html", { vp: { width: 375, height: 812 }, reduce: true });
  const done = await pg.evaluate(() => window.__introDone || 0);
  if (!(done > 0)) fail("reduced motion: intro not instant");
  await pg.mouse.move(187, 400); await pg.mouse.wheel(0, 600); await pg.waitForTimeout(300);
  const rm = await pg.evaluate(() => ({ y: scrollY, locked: document.documentElement.classList.contains("intro"), about: document.querySelector("#about .panel").classList.contains("in") }));
  if (rm.locked || rm.y < 100 || !rm.about) fail(`reduced motion: page not usable right away (${JSON.stringify(rm)})`);
  await ctx.close();
}

if (want("glass")) {
  for (const p of ["index.html", "project.html?p=amazon-sde"]) for (const scheme of ["light", "dark"]) for (const vp of [{ width: 1440, height: 900 }, { width: 375, height: 812 }]) {
    const label = `glass ${p} ${scheme} ${vp.width}`;
    const { ctx, pg } = await open(p, { vp, scheme });
    await settle(pg);
    const r = await pg.evaluate(() => {
      const num = (s) => (s.match(/[\d.]+/g) || []).map(Number);
      const ground = getComputedStyle(document.body).backgroundImage;
      const panels = [...document.querySelectorAll(".panel.glass")].map((el) => {
        const cs = getComputedStyle(el), bf = cs.backdropFilter || cs.webkitBackdropFilter || "";
        const fill = num(cs.backgroundColor), blur = /blur\(([\d.]+)px\)/.exec(bf);
        const after = getComputedStyle(el, "::after"), before = getComputedStyle(el, "::before");
        return { a: fill.length > 3 ? fill[3] : 1, blur: blur ? +blur[1] : null, url: /url\(/.test(bf), refracting: el.classList.contains("is-refracting"),
          sheen: after.content !== "none" && after.backgroundImage.includes("gradient"), rim: before.content !== "none" && before.backgroundImage.includes("gradient"), shadow: cs.boxShadow.includes("rgba(0, 0, 0") };
      });
      return { ground, panels };
    });
    if (!/linear-gradient/.test(r.ground)) fail(`${label}: ground is not a gradient (${r.ground.slice(0, 40)})`);
    if (!r.panels.length) fail(`${label}: no glass panels`);
    r.panels.forEach((g, i) => {
      const bad = [];
      if (g.a < 0.38 || g.a > 0.46) bad.push(`tint ${g.a}`);
      if (g.blur === null || g.blur < 8 || g.blur > 18) bad.push(`blur ${g.blur}`);
      if (!g.sheen) bad.push("no sheen"); if (!g.rim) bad.push("no rim"); if (!g.shadow) bad.push("no shadow");
      if (!g.refracting || !g.url) bad.push(`not refracting (${g.refracting}/${g.url})`);
      if (bad.length) fail(`${label}: panel ${i}: ${bad.join(", ")}`);
    });
    console.log(`ok   ${label}: ${r.panels.length} panels`);
    await ctx.close();
  }
}

if (want("theme")) {
  for (const blockStorage of [false, true]) {
    const tag = blockStorage ? "theme (storage blocked)" : "theme";
    const { ctx, pg, errors } = await open("index.html", { scheme: "light", blockStorage });
    await pg.waitForFunction(() => window.__introDone > 0);
    const bg = () => pg.evaluate(() => getComputedStyle(document.body).backgroundColor);
    const th = () => pg.evaluate(() => document.documentElement.dataset.theme || "unset");
    const light = await bg();
    await pg.click("#theme");
    const dark = await bg();
    if ((await th()) !== "dark" || dark === light) fail(`${tag}: toggle did not switch to dark`);
    await pg.reload({ waitUntil: "load" });
    if ((await th()) !== "dark" || (await bg()) !== dark) fail(`${tag}: dark lost on reload`);
    await pg.waitForFunction(() => window.__introDone > 0);
    await pg.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; document.getElementById("work").scrollIntoView(); });
    await pg.waitForTimeout(800);
    await Promise.all([pg.waitForURL(/project\.html/), pg.locator("#tl .ev-link").first().click()]);
    if ((await th()) !== "dark") fail(`${tag}: dark lost on the project page`);
    await Promise.all([pg.waitForURL(/index\.html/), pg.locator('a.btn[href*="index.html#work"]').first().click()]);
    if ((await th()) !== "dark") fail(`${tag}: dark lost coming back to home`);
    await pg.waitForFunction(() => window.__introDone > 0);
    await pg.click("#theme");
    await pg.reload({ waitUntil: "load" });
    if ((await th()) !== "light") fail(`${tag}: switching back to light did not stick`);
    if (errors.length) fail(`${tag}: console errors ${errors.join(" | ").slice(0, 200)}`);
    console.log(`     ${tag}: persists across reload and pages`);
    await ctx.close();
  }
}

if (want("timeline")) {
  const { ctx, pg } = await open("index.html");
  await settle(pg);
  const order = await pg.evaluate(() => {
    const dom = [...document.querySelectorAll("#tl .ev")].map((li) => li.dataset.slug);
    const want = [...SUAD.entries].sort((a, b) => a.start.localeCompare(b.start)).map((x) => x.slug);
    return { dom, want, last: document.querySelector("#tl li:last-child").className };
  });
  if (order.dom[0] !== "venting-diary") fail(`timeline: first entry is ${order.dom[0]}, not venting-diary`);
  if (order.dom.join() !== order.want.join()) fail("timeline: not in chronological order");
  if (order.last !== "today") fail("timeline: does not end with a Today marker");
  const visible = () => pg.evaluate(() => [...document.querySelectorAll("#tl .ev:not([hidden])")].map((li) => li.dataset.slug));
  const expect = (fn) => pg.evaluate(fn);
  await pg.click('#kindSeg button[data-k="research"]');
  let got = await visible(), exp = await expect(() => SUAD.entries.filter((x) => x.kind === "research").map((x) => x.slug));
  if (got.sort().join() !== exp.sort().join()) fail(`timeline: research filter shows ${got}`);
  const ui = await pg.evaluate(() => ({ areaOpts: document.querySelectorAll("#area option").length - 1, skillTag: document.getElementById("skill").tagName, skillOpts: document.querySelectorAll("#skill option").length - 1, kindOpts: document.querySelectorAll("#kindSeg button").length - 1, search: document.querySelectorAll('input[type="search"], datalist').length }));
  if (ui.areaOpts !== 3) fail(`timeline: ${ui.areaOpts} area options, want 3`);
  if (ui.kindOpts !== 3) fail(`timeline: ${ui.kindOpts} type options, want 3`);
  if (ui.skillTag !== "SELECT" || ui.search || ui.skillOpts > 20 || ui.skillOpts < 5) fail(`timeline: skill filter is not a short dropdown ${JSON.stringify(ui)}`);
  await pg.click("#clear");
  await pg.selectOption("#area", "backend");
  got = await visible(); exp = await expect(() => SUAD.entries.filter((x) => x.areas.includes("backend")).map((x) => x.slug));
  if (got.sort().join() !== exp.sort().join()) fail(`timeline: area filter shows ${got}`);
  await pg.click("#clear");
  await pg.selectOption("#skill", "Docker / Kubernetes");
  got = await visible(); exp = await expect(() => SUAD.entries.filter((x) => x.skills.includes("Docker") || x.skills.includes("Kubernetes")).map((x) => x.slug));
  if (!got.length || got.sort().join() !== exp.sort().join()) fail(`timeline: skill filter shows ${got}`);
  await pg.click("#clear");
  if ((await visible()).length !== order.want.length) fail("timeline: clear did not restore every entry");
  const link = pg.locator("#tl .ev-link").nth(10);
  await link.scrollIntoViewIfNeeded(); await link.hover(); await pg.waitForTimeout(400);
  const pv = await pg.evaluate(() => { const p = document.getElementById("pop"); const r = p.getBoundingClientRect(); return { show: p.classList.contains("show"), img: !!p.querySelector("svg.cover, img.cover"), tags: p.querySelectorAll(".tags span").length, text: p.innerText, onScreen: r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth, top: Math.round(r.top) }; });
  const ten = order.want[10];
  const one = await pg.evaluate((s) => SUAD.entries.find((x) => x.slug === s).oneLiner, ten);
  if (!pv.show || !pv.img || pv.tags < 3 || !pv.text.includes(one)) fail(`timeline: hover preview incomplete ${JSON.stringify({ ...pv, text: pv.text.slice(0, 40) })}`);
  if (!pv.onScreen) fail(`timeline: hover preview opened off screen (top ${pv.top}px)`);
  await pg.screenshot({ path: join(shots, "timeline-hover-desktop.png") });
  await Promise.all([pg.waitForURL(/project\.html\?p=/), link.click()]);
  if (!pg.url().includes("p=" + ten)) fail(`timeline: click opened ${pg.url()}`);
  await pg.waitForFunction(() => window.__introDone > 0);
  const h1 = await pg.locator("h1").innerText();
  const title = await pg.evaluate((s) => SUAD.entries.find((x) => x.slug === s).title, ten);
  if (!h1.includes(title.replace(" · ", " at "))) fail(`timeline: project page h1 "${h1}" != ${title}`);
  console.log("     timeline order, filters, hover, click ok");
  await ctx.close();
  // the dot on the line works like its card: hover previews, click opens
  {
    const d = await open("index.html");
    await settle(d.pg);
    const dot = d.pg.locator("#tl .ev .dotm").nth(5), five = order.want[5];
    await dot.scrollIntoViewIfNeeded(); await dot.hover(); await d.pg.waitForTimeout(400);
    const one5 = await d.pg.evaluate((s) => SUAD.entries.find((x) => x.slug === s).oneLiner, five);
    const dv = await d.pg.evaluate(() => ({ show: document.getElementById("pop").classList.contains("show"), text: document.getElementById("pop").innerText, hot: document.querySelectorAll("#tl .ev.hot").length, scale: getComputedStyle(document.querySelectorAll("#tl .ev .dotm")[5]).transform }));
    if (!dv.show || !dv.text.includes(one5) || dv.hot !== 1 || dv.scale === "none") fail(`timeline: dot hover did not preview ${five} ${JSON.stringify({ ...dv, text: dv.text.slice(0, 40) })}`);
    await d.pg.screenshot({ path: join(shots, "timeline-dot-hover-desktop.png") });
    await Promise.all([d.pg.waitForURL(new RegExp("project\\.html\\?p=" + five)), dot.click()]);
    console.log("     timeline dot hover + click ok");
    await d.ctx.close();
  }
  // touch: first tap previews inline, second tap opens
  const t = await open("index.html", { vp: { width: 375, height: 812 }, touch: true });
  await settle(t.pg);
  const tl0 = t.pg.locator("#tl .ev-link").first();
  await tl0.scrollIntoViewIfNeeded(); await tl0.tap(); await t.pg.waitForTimeout(300);
  const open1 = await t.pg.evaluate(() => !!document.querySelector("#tl .ev.open .inline svg.cover") && location.href.includes("index.html"));
  if (!open1) fail("timeline touch: first tap did not show the inline preview");
  await t.pg.screenshot({ path: join(shots, "timeline-tap-phone.png") });
  await Promise.all([t.pg.waitForURL(/project\.html\?p=venting-diary/), tl0.tap()]);
  await t.ctx.close();
}

if (want("resume")) {
  // the served PDF: one page, no local paths, TeX metadata or phone number
  const pdf = Buffer.from(await (await fetch(url("resume.pdf"))).arrayBuffer());
  const latin = pdf.toString("latin1");
  if (pdf.length < 50000) fail(`resume: resume.pdf is only ${pdf.length} bytes`);
  if (/\/Users\/|[A-Z]:\\|PTEX\.|MiKTeX|\/CreationDate|\.tex\b/.test(latin)) fail("resume: resume.pdf carries local paths or TeX metadata");
  // no phone number anywhere, including inside the compressed page streams
  const streams = [latin];
  for (const m of latin.matchAll(/stream\r?\n([\s\S]*?)endstream/g)) { try { streams.push(inflateSync(Buffer.from(m[1], "latin1")).toString("latin1")); } catch {} }
  if (streams.some((t) => /\d{3}\)?[-. ]\d{3}[-.]\d{4}|tel:/.test(t))) fail("resume: resume.pdf contains a phone number");
  for (const vp of [{ width: 1440, height: 900, tag: "desktop" }, { width: 375, height: 812, tag: "phone" }]) for (const scheme of ["light", "dark"]) {
    const label = `resume ${vp.tag} ${scheme}`;
    const { ctx, pg, errors } = await open("index.html", { vp, scheme });
    await settle(pg);
    await pg.locator("#cvPage").scrollIntoViewIfNeeded();
    await pg.waitForFunction(() => { const i = document.querySelector("#cvPage img"); return i.complete && i.naturalWidth > 0; }, null, { timeout: 8000 }).catch(() => {});
    const st = await pg.evaluate(() => { const f = document.getElementById("cvPage"), i = f.querySelector("img"), r = f.getBoundingClientRect(); return { ok: i.complete && i.naturalWidth > 0, w: Math.round(r.width), h: Math.round(r.height), alt: i.alt.length, src: i.currentSrc.split("/").pop(), over: document.documentElement.scrollWidth > innerWidth }; });
    if (!st.ok || st.alt < 40) fail(`${label}: preview image missing ${JSON.stringify(st)}`);
    if (vp.tag === "desktop" && (st.w < 640 || st.w > 690 || st.h < 400 || st.h > 460)) fail(`${label}: preview is ${st.w}x${st.h}, want ~680x440`);
    if (st.over) fail(`${label}: horizontal scroll`);
    await pg.locator("#cvPage").screenshot({ path: join(shots, `resume-${vp.tag}-${scheme}.png`) });
    await pg.click("#cvMore"); await pg.waitForTimeout(700);
    const full = await pg.evaluate(() => ({ h: Math.round(document.getElementById("cvPage").getBoundingClientRect().height), img: Math.round(document.querySelector("#cvPage img").getBoundingClientRect().height), exp: document.getElementById("cvMore").getAttribute("aria-expanded") }));
    if (full.exp !== "true" || Math.abs(full.h - full.img) > 2) fail(`${label}: "Show the whole page" did not reveal the page ${JSON.stringify(full)}`);
    if (vp.tag === "desktop" && scheme === "light") await pg.locator("#resume .panel").screenshot({ path: join(shots, "resume-desktop-full.png") });
    if (errors.length) fail(`${label}: console errors ${errors.join(" | ").slice(0, 200)}`);
    console.log(`     ${label}: ${st.w}x${st.h} (${st.src}), expands to ${full.h}px`);
    await ctx.close();
  }
}

if (want("buttons")) {
  for (const p of ["index.html", "project.html?p=venting-diary", "project.html?p=amazon-sde"]) for (const vp of [{ width: 1440, height: 900 }, { width: 375, height: 812 }]) {
    const { ctx, pg } = await open(p, { vp });
    await settle(pg);
    const bad = await pg.evaluate(() => [...document.querySelectorAll("main a, footer button, main button")].filter((a) => !a.closest(".txt p, .bul, nav")).flatMap((a) => {
      const r = a.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return [];
      const cs = getComputedStyle(a), bg = (cs.backgroundColor.match(/[\d.]+/g) || []).map(Number), border = parseFloat(cs.borderTopWidth) > 0 && cs.borderTopStyle !== "none";
      const filled = bg.length === 3 || (bg.length === 4 && bg[3] > 0.05);
      const shadow = cs.boxShadow !== "none";
      return r.height < 40 || !(filled || border || shadow || a.closest(".seg")) ? [`"${a.textContent.trim().slice(0, 24)}" ${Math.round(r.height)}px`] : [];
    }));
    if (bad.length) fail(`buttons ${p} ${vp.width}px: not button-like: ${bad.slice(0, 6).join("; ")}`);
    await ctx.close();
  }
  console.log("     buttons checked");
}

if (want("content")) {
  const { ctx, pg } = await open("index.html");
  const probs = await pg.evaluate(() => SUAD.entries.flatMap((x) => {
    const p = [];
    if (!SUAD.kinds[x.kind]) p.push("kind"); if (!x.areas.length || x.areas.some((a) => !SUAD.areas[a])) p.push("areas");
    if (x.skills.length < 4 || x.skills.length > 10) p.push(`${x.skills.length} skills (want 4-10)`); if (!x.oneLiner) p.push("one-liner"); if (x.bullets.length < 3) p.push("bullets");
    return p.length ? [`${x.slug}: ${p.join(", ")}`] : [];
  }));
  probs.forEach((p) => fail("content " + p));
  const chips = await pg.evaluate(() => document.querySelectorAll("#cloud button").length);
  if (chips > 20 || chips < 5) fail(`content: skills section shows ${chips} skills`);
  const slugs = await pg.evaluate(() => SUAD.entries.map((x) => x.slug));
  await ctx.close();
  for (const s of slugs) {
    const r = await open(`project.html?p=${s}`);
    await r.pg.waitForFunction(() => window.__introDone > 0);
    const c = await r.pg.evaluate((slug) => { const x = SUAD.entries.find((e) => e.slug === slug); return { bullets: document.querySelectorAll("#bullets li").length, want: x.bullets.length, metrics: document.querySelectorAll("#metrics .metric b").length, wantM: x.metrics.length, note: !!document.querySelector("#metrics .note"), tags: document.querySelectorAll("#tags a").length, wantT: x.skills.length }; }, s);
    if (c.bullets !== c.want || c.tags !== c.wantT || (c.wantM ? c.metrics !== c.wantM : !c.note)) fail(`content project ${s}: ${JSON.stringify(c)}`);
    if (r.errors.length) fail(`content project ${s}: console errors ${r.errors.join(" | ").slice(0, 200)}`);
    await r.ctx.close();
  }
  console.log(`     content ok for ${slugs.length} entries`);
}

if (want("streams")) {
  const stat = (pg) => pg.evaluate(() => { const c = document.getElementById("streams"); if (!c) return null; const cs = getComputedStyle(c); return { ...c.dataset, z: cs.zIndex, pos: cs.position, pe: cs.pointerEvents, first: document.body.firstElementChild === c }; });
  for (const scheme of ["light", "dark"]) for (const vp of [{ width: 1440, height: 900, tag: "desktop" }, { width: 375, height: 812, tag: "phone" }]) {
    const label = `streams ${scheme} ${vp.tag}`;
    const { ctx, pg, errors } = await open("index.html", { vp, scheme });
    await pg.waitForFunction(() => window.__introDone > 0, null, { timeout: 8000 }).catch(() => {});
    await pg.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; });
    await pg.waitForTimeout(2500);
    const s0 = await stat(pg);
    if (!s0) { fail(`${label}: no #streams canvas`); await ctx.close(); continue; }
    if (s0.pos !== "fixed" || s0.z !== "-1" || s0.pe !== "none" || !s0.first) fail(`${label}: canvas not fixed behind the page ${JSON.stringify(s0)}`);
    const sides = Object.fromEntries((s0.sides || "").split(",").map((kv) => kv.split(":")).map(([k, v]) => [k, +v]));
    if (!(sides.left > 0) || sides.left === sides.right) fail(`${label}: paths not asymmetric (${s0.sides})`);
    if (s0.state !== "running") fail(`${label}: state ${s0.state}`);
    const counts = [Number(s0.packets)], cover = [Number(s0.coverage || 0)];
    await pg.screenshot({ path: join(shots, `streams-${vp.tag}-${scheme}-000.png`) });
    for (const pct of [25, 50, 75, 100]) {
      await pg.evaluate((q) => scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * q / 100), pct);
      await pg.waitForTimeout(3000);
      const st = await stat(pg);
      counts.push(Number(st.packets)); cover.push(Number(st.coverage));
      await pg.screenshot({ path: join(shots, `streams-${vp.tag}-${scheme}-${String(pct).padStart(3, "0")}.png`) });
    }
    if (counts[0] !== 0) fail(`${label}: ${counts[0]} packets before scrolling (want none on the first screen)`);
    for (let i = 1; i < counts.length; i++) if (!(counts[i] > counts[i - 1])) fail(`${label}: packets did not grow at step ${i}: ${counts.join(" → ")}`);
    if (counts[4] < 40) fail(`${label}: only ${counts[4]} packets at the bottom`);
    if (!(cover[4] >= 0.6)) fail(`${label}: bit coverage at the contact section ${cover[4]} (want an almost continuous flow, >= 0.6)`);
    await pg.evaluate(() => { Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true }); document.dispatchEvent(new Event("visibilitychange")); });
    if ((await stat(pg)).state !== "paused") fail(`${label}: did not pause when hidden`);
    if (errors.length) fail(`${label}: console errors ${errors.join(" | ").slice(0, 200)}`);
    console.log(`     ${label}: sides ${s0.sides}; packets ${counts.join(" → ")}; coverage ${cover.join(" → ")}`);
    await ctx.close();
  }
  const r = await open("index.html", { vp: { width: 1440, height: 900 }, reduce: true });
  await r.pg.waitForTimeout(800);
  await r.pg.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await r.pg.waitForTimeout(600);
  const rs = await stat(r.pg);
  if (!rs || rs.state !== "static" || rs.packets !== "0") fail(`streams reduced motion: ${JSON.stringify(rs)}`);
  await r.ctx.close();
  const pj = await open("project.html?p=amazon-sde", { vp: { width: 1440, height: 900 }, scheme: "dark" });
  await pj.pg.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await pj.pg.waitForTimeout(3000);
  const ps = await stat(pj.pg);
  if (!ps || !(Number(ps.packets) > 0)) fail(`streams project page: ${JSON.stringify(ps)}`);
  await pj.pg.screenshot({ path: join(shots, "streams-project-dark.png") });
  if (pj.errors.length) fail(`streams project page: console errors ${pj.errors.join(" | ").slice(0, 200)}`);
  await pj.ctx.close();
}

if (want("beacon")) {
  beacons.length = 0;
  const { ctx, pg, errors } = await open("index.html?r=Nvidia", { vp: { width: 1440, height: 900 } });
  await pg.waitForFunction(() => window.__introDone > 0, null, { timeout: 8000 }).catch(() => {});
  await pg.waitForTimeout(300);
  const types = () => beacons.map((b) => b.type);
  const view = beacons.find((b) => b.type === "view");
  if (!view) fail("beacon: no view on load");
  else {
    if (view.tag !== "nvidia") fail(`beacon: tag ${view.tag}`);
    if (!/^s_[a-z0-9]{12}$/.test(view.sid) || !/^v_[a-z0-9]{12}$/.test(view.vid)) fail(`beacon: bad ids ${view.sid} ${view.vid}`);
    const keys = Object.keys(view).join(",");
    if (keys !== "type,sid,vid,path,slug,ref,href,ms,lang,tz,sw,sh,tag") fail(`beacon: keys ${keys}`);
  }
  const [dl] = await Promise.all([pg.waitForEvent("download", { timeout: 5000 }).catch(() => null), pg.click("#dock a[data-ev='resume']")]);
  if (!dl) fail("beacon: résumé button did not download");
  await pg.waitForTimeout(300);
  if (!types().includes("resume")) fail(`beacon: no resume event (${types()})`);
  await pg.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; document.getElementById("work").scrollIntoView(); });
  await pg.waitForTimeout(800);
  await Promise.all([pg.waitForURL(/project\.html/), pg.locator("#tl .ev-link").first().click()]);
  await pg.waitForTimeout(500);
  const proj = beacons.find((b) => b.type === "project"), pview = beacons.filter((b) => b.type === "view")[1];
  if (!proj || proj.slug !== "venting-diary") fail(`beacon: project click ${JSON.stringify(proj)}`);
  if (!pview || pview.slug !== "venting-diary" || pview.path !== "/project.html" || pview.sid !== view?.sid || pview.tag !== "nvidia") fail(`beacon: project page view ${JSON.stringify(pview)}`);
  await pg.waitForTimeout(400);
  await pg.evaluate(() => { Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true }); document.dispatchEvent(new Event("visibilitychange")); });
  await pg.waitForTimeout(400);
  const leave = beacons.find((b) => b.type === "leave");
  if (!leave || !(leave.ms > 0)) fail(`beacon: leave ${JSON.stringify(leave)}`);
  if (errors.length) fail(`beacon: console errors ${errors.join(" | ").slice(0, 200)}`);
  console.log(`     beacon events: ${types().join(", ")}`);
  await ctx.close();
  beacons.length = 0;
  const g = await browser.newContext();
  await g.addInitScript(() => Object.defineProperty(navigator, "globalPrivacyControl", { value: true }));
  const gp = await g.newPage();
  await gp.goto(url("index.html"), { waitUntil: "load" });
  await gp.waitForTimeout(1500);
  if (beacons.length) fail(`beacon: sent ${beacons.length} event(s) under Global Privacy Control`);
  await g.close();
}

if (want("perf")) {
  let bytes = 0;
  const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (f.endsWith(".js")) bytes += statSync(p).size; } };
  walk(out);
  const inline = readFileSync(join(out, "index.html"), "utf8").match(/<script>[\s\S]*?<\/script>/g)?.join("").length ?? 0;
  const kb = (bytes + inline) / 1024;
  if (kb > 120) fail(`perf: ${kb.toFixed(1)} KB of JS shipped (max 120)`);
  for (const vp of [{ width: 1440, height: 900 }, { width: 375, height: 812 }]) {
    const { ctx, pg } = await open("index.html", { vp });
    await pg.waitForFunction(() => window.__introDone > 0, null, { timeout: 8000 }).catch(() => {});
    await pg.waitForTimeout(800);
    const longs = await pg.evaluate(async () => {
      const seen = [];
      const po = new PerformanceObserver((l) => l.getEntries().forEach((e) => seen.push(Math.round(e.duration))));
      po.observe({ type: "longtask" });
      document.documentElement.style.scrollBehavior = "auto";
      const H = document.documentElement.scrollHeight - innerHeight;
      for (let i = 0; i <= 40; i++) { scrollTo(0, H * i / 40); await new Promise((r) => setTimeout(r, 100)); }
      await new Promise((r) => setTimeout(r, 1500));
      po.disconnect();
      return seen;
    });
    const worst = Math.max(0, ...longs);
    if (worst > 50) fail(`perf ${vp.width}px: long task ${worst} ms while scrolling (${longs.join(", ")})`);
    console.log(`     perf ${vp.width}px: ${longs.length} long tasks, worst ${worst} ms; JS ${kb.toFixed(1)} KB`);
    await ctx.close();
  }
}

await browser.close();
server.close();
if (failures.length) { console.log(`\n${failures.length} check(s) failed`); process.exit(1); }
console.log("\nall checks passed");
