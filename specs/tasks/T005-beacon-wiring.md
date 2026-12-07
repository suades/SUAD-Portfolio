---
id: T005
title: Beacon wiring (view, résumé, project, link, leave)
depends: T004
test: npx vitest run tests/beacon.dom.test.js
protected: tests/beacon.dom.test.js
scope: src/track/beacon.js
context: src/track/payload.js
review: storage errors never break the page; no event before the tracking decision; prevented clicks ignored; stop removes both listeners
---
## Goal
The ES module entry that records a visit: one `view` on load, plus `resume`, `project`, `link` and `leave` events, posted to `/api/view`. Does nothing under Global Privacy Control, opt-out, or on localhost.

## Interface
```js
// src/track/beacon.js
import { shouldTrack, newId, cleanRef, readTag, slugFrom, cleanHref, buildEvent } from "./payload.js";

export function defaultPost(nav, fetchFn) // returns (url, body) => void
export function startBeacon(opts = {})    // returns null (not tracking) or { send(type, extra), stop() }
// opts and defaults: win = window, doc = document, nav = navigator,
//   local = safe(win.localStorage), session = safe(win.sessionStorage)   (safe: try/catch, null on error)
//   rng = Math.random, now = () => Date.now(), allowLocal = import.meta.env?.VITE_TRACK_LOCAL === "1",
//   referrer = doc.referrer, post = defaultPost(nav, (u, o) => fetch(u, o))

// at the very bottom of the file:
if (typeof window !== "undefined" && !window.__beaconManual) startBeacon();
```

## Skeleton
```js
const get = (s, k) => { try { return s ? s.getItem(k) : null; } catch { return null; } };
const set = (s, k, v) => { try { if (s) s.setItem(k, v); } catch {} };

export function startBeacon(opts = {}) {
  /* resolve defaults */
  const search = win.location.search || "";
  if (new URLSearchParams(search).get("optout") === "1") { set(local, "suad-optout", "1"); return null; }
  const optOut = get(local, "suad-optout") === "1";
  if (!shouldTrack({ hostname: win.location.hostname, gpc: nav.globalPrivacyControl === true, optOut, allowLocal })) return null;
  let sid = get(session, "suad-sid"); if (!sid) { sid = newId("s", rng); set(session, "suad-sid", sid); }
  let vid = get(local, "suad-vid");   if (!vid) { vid = newId("v", rng); set(local, "suad-vid", vid); }
  let tag = readTag(search); if (tag) set(session, "suad-tag", tag); else tag = get(session, "suad-tag");
  const ctx = { sid, vid, path: win.location.pathname, slug: slugFrom(search), ref: cleanRef(referrer, win.location.hostname),
    lang: nav.language, tz: Intl.DateTimeFormat().resolvedOptions().timeZone, sw: win.screen?.width ?? null, sh: win.screen?.height ?? null, tag };
  const t0 = now();
  const send = (type, extra) => post("/api/view", JSON.stringify(buildEvent(type, ctx, extra)));
  const onClick = (ev) => { /* see Acceptance */ };
  const onVis = () => { if (doc.visibilityState === "hidden") send("leave", { ms: now() - t0 }); };
  doc.addEventListener("click", onClick);          // bubble phase, NOT capture
  doc.addEventListener("visibilitychange", onVis);
  send("view");
  return { send, stop() { doc.removeEventListener("click", onClick); doc.removeEventListener("visibilitychange", onVis); } };
}
```

## Acceptance
- Order on start: opt-out param, stored opt-out, `shouldTrack`, ids, tag, then exactly one `view` event.
- Click handling (`onClick(ev)`): return if `ev.defaultPrevented`; `a = ev.target.closest && ev.target.closest("a[href]")`; return if none; `h = a.getAttribute("href")`.
  1. `a.matches('[data-ev="resume"]')` → `send("resume")`.
  2. else if `h` contains `"project.html"` and `slugFrom(h)` is not null → `send("project", { slug })`.
  3. else if `h` starts with `"http://"` or `"https://"`, and `new URL(h).hostname !== win.location.hostname` → `send("link", { href: cleanHref(h) })`.
  4. anything else (including `#work`): nothing.
- `defaultPost(nav, fetchFn)` returns `(url, body) => {...}`: if `nav.sendBeacon` is a function, call `nav.sendBeacon(url, new Blob([body], { type: "application/json" }))`; if that returns true, stop. Otherwise call `fetchFn(url, { method: "POST", body, headers: { "content-type": "application/json" }, keepalive: true })` and attach `.catch(() => {})` when it returns a promise. Wrap everything in try/catch: posting must never throw.
- Ids: `newId("s", rng)` stored in session under `suad-sid`, `newId("v", rng)` stored in local under `suad-vid`. Tag from the URL is saved to session `suad-tag` and reused on later pages.

## Edge cases
- Storage that throws on every call: ids are still generated, events still sent.
- `nav.globalPrivacyControl` missing counts as false.

## Notes
- Named exports only. Use the payload helpers; do not re-implement them.
