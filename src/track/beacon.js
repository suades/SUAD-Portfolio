import { shouldTrack, newId, cleanRef, readTag, slugFrom, cleanHref, buildEvent } from "./payload.js";

const get = (s, k) => { try { return s ? s.getItem(k) : null; } catch { return null; } };
const set = (s, k, v) => { try { if (s) s.setItem(k, v); } catch {} };

const safe = (fn) => { try { return fn(); } catch { return null; } };

export function defaultPost(nav, fetchFn) {
  return (url, body) => {
    try {
      if (typeof nav.sendBeacon === "function") {
        if (nav.sendBeacon(url, new Blob([body], { type: "application/json" }))) return;
      }
      const p = fetchFn(url, { method: "POST", body, headers: { "content-type": "application/json" }, keepalive: true });
      if (p && typeof p.catch === "function") p.catch(() => {});
    } catch {}
  };
}

export function startBeacon(opts = {}) {
  const {
    win = window,
    doc = document,
    nav = navigator,
    rng = Math.random,
    now = () => Date.now(),
    allowLocal = import.meta.env?.VITE_TRACK_LOCAL === "1",
    referrer = doc.referrer,
    post = defaultPost(nav, (u, o) => fetch(u, o)),
  } = opts;

  const local = opts.local !== undefined ? opts.local : safe(() => win.localStorage);
  const session = opts.session !== undefined ? opts.session : safe(() => win.sessionStorage);

  const search = win.location.search || "";
  if (new URLSearchParams(search).get("optout") === "1") { set(local, "suad-optout", "1"); return null; }
  const optOut = get(local, "suad-optout") === "1";
  if (!shouldTrack({ hostname: win.location.hostname, gpc: nav.globalPrivacyControl === true, optOut, allowLocal })) return null;

  let sid = get(session, "suad-sid");
  if (!sid) { sid = newId("s", rng); set(session, "suad-sid", sid); }
  let vid = get(local, "suad-vid");
  if (!vid) { vid = newId("v", rng); set(local, "suad-vid", vid); }
  let tag = readTag(search);
  if (tag) set(session, "suad-tag", tag); else tag = get(session, "suad-tag");

  const ctx = {
    sid, vid,
    path: win.location.pathname,
    slug: slugFrom(search),
    ref: cleanRef(referrer, win.location.hostname),
    lang: nav.language,
    tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
    sw: win.screen?.width ?? null,
    sh: win.screen?.height ?? null,
    tag,
  };

  const t0 = now();
  const send = (type, extra) => post("/api/view", JSON.stringify(buildEvent(type, ctx, extra)));

  const onClick = (ev) => {
    if (ev.defaultPrevented) return;
    const a = ev.target.closest && ev.target.closest("a[href]");
    if (!a) return;
    const h = a.getAttribute("href");
    if (a.matches('[data-ev="resume"]')) {
      send("resume");
    } else if (h && h.includes("project.html")) {
      const slug = slugFrom(h);
      if (slug != null) send("project", { slug });
    } else if (h && (h.startsWith("http://") || h.startsWith("https://"))) {
      try {
        if (new URL(h).hostname !== win.location.hostname) send("link", { href: cleanHref(h) });
      } catch {}
    }
  };

  const onVis = () => { if (doc.visibilityState === "hidden") send("leave", { ms: now() - t0 }); };

  doc.addEventListener("click", onClick);
  doc.addEventListener("visibilitychange", onVis);
  send("view");

  return {
    send,
    stop() {
      doc.removeEventListener("click", onClick);
      doc.removeEventListener("visibilitychange", onVis);
    },
  };
}

if (typeof window !== "undefined" && !window.__beaconManual) startBeacon();
