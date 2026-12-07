---
id: T004
title: Beacon payload rules (pure)
depends:
test: npx vitest run tests/payload.test.js
protected: tests/payload.test.js
scope: src/track/payload.js
review: nothing from the URL query or referrer leaks except the tag and origin+path; GPC always wins; inputs that are not strings do not throw
---
## Goal
Pure helpers for the visit beacon: whether to track, ids, cleaning the referrer and links, reading the application tag (`?r=nvidia`), and building the event object whose shape is a contract with the collector.

## Interface
```js
// src/track/payload.js
export const EVENT_TYPES = ["view", "project", "resume", "link", "leave"];
export function shouldTrack({ hostname, gpc, optOut, allowLocal }) // boolean
export function newId(prefix, rng)          // string
export function cleanRef(ref, ownHost)      // string | null
export function readTag(search)             // string | null
export function slugFrom(href)              // string | null
export function cleanHref(href)             // string | null
export function buildEvent(type, ctx, extra = {}) // event object
```

## Acceptance
- `shouldTrack`: false if `gpc === true`; false if `optOut` is truthy; false if hostname is local (`""`, `"localhost"`, `"127.0.0.1"`, `"::1"`, `"[::1]"`, or ends with `".local"`) unless `allowLocal` is truthy; otherwise true. GPC and opt-out win over `allowLocal`.
- `newId(prefix, rng)`: `prefix + "_" +` 12 characters, each `"0123456789abcdefghijklmnopqrstuvwxyz"[Math.floor(rng() * 36)]`.
- `cleanRef(ref, ownHost)`: parse with `new URL(ref)` inside try/catch; return null when ref is empty/not a string, unparsable, the protocol is not `http:` or `https:`, or `url.hostname === ownHost`. Otherwise `(url.origin + url.pathname).slice(0, 200)`.
- `readTag(search)`: `new URLSearchParams(search)`; take `r`, or if absent `utm_source`; lowercase it; return it only if it matches `/^[a-z0-9._-]{1,40}$/`, else null.
- `slugFrom(href)`: take the text after the first `?` and before any `#`; `new URLSearchParams(that).get("p")`; return it if it matches `/^[a-z0-9-]{1,60}$/`, else null (also null when there is no `?`).
- `cleanHref(href)`: like cleanRef without the own-host rule: http(s) only, `(origin + pathname).slice(0, 200)`, else null.
- `buildEvent(type, ctx, extra)`: throw `new Error("unknown event type: " + type)` when type is not in `EVENT_TYPES`. Return exactly these keys in this order: `{ type, sid, vid, path, slug, ref, href, ms, lang, tz, sw, sh, tag }` where `sid, vid, path, ref, sw, sh, tag` come from ctx, `slug` is `extra.slug ?? ctx.slug ?? null`, `href` is `extra.href ?? null`, `ms` is `extra.ms == null ? null : Math.round(extra.ms)`, `lang` is `String(ctx.lang ?? "").slice(0, 35)`, `tz` is `String(ctx.tz ?? "").slice(0, 64)`.

## Edge cases
- `cleanRef(undefined, host)` and `readTag("")` return null, never throw.
- A referrer from the site itself is not a referrer (null).

## Notes
- Plain JavaScript ES module, named exports, no DOM access (the caller passes values in).
