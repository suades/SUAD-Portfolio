---
id: T006
title: Event ingest handler for the Netlify Function
depends:
test: npx vitest run tests/ingest.test.js
protected: tests/ingest.test.js
scope: netlify/lib/ingest.js
context: netlify/functions/view.mjs
review: strict whitelist (unknown keys rejected); body read with a size cap; nothing echoes input back; every failure path answers 204 except non-POST 404; store errors logged not thrown
---
## Goal
The server side of the visit beacon: validate one posted event, drop bots and junk, add the server fields (time, user agent, IP, approximate location) and save it to the blob store. It never returns data.

## Interface
```js
// netlify/lib/ingest.js
export const BOT_RE   // RegExp
export function validEvent(e) // boolean
export async function ingest(req, { ip, geo, now, store, rand }) // Promise<Response>
// req: a standard Request. store: { setJSON(key, value): Promise<void> }. rand: () => number in [0, 1).
```

## Field rules for validEvent (exact)
| key | rule |
|---|---|
| (object) | a plain object (not null, not an array) whose keys are exactly these 13, no others |
| type | one of `view`, `project`, `resume`, `link`, `leave` |
| sid | matches `/^s_[a-z0-9]{12}$/` |
| vid | matches `/^v_[a-z0-9]{12}$/` |
| path | string, starts with `/`, length <= 100 |
| slug | null, or matches `/^[a-z0-9-]{1,60}$/` |
| ref | null, or string <= 200 chars starting with `http://` or `https://` |
| href | same rule as ref |
| ms | null, or an integer 0..86400000 |
| lang | string, length <= 35 |
| tz | string, length <= 64 |
| sw | null, or an integer 0..10000 |
| sh | null, or an integer 0..10000 |
| tag | null, or matches `/^[a-z0-9._-]{1,40}$/` |

## Acceptance
- `BOT_RE = /bot|crawl|spider|slurp|facebookexternalhit|embedly|preview|headless|lighthouse|monitor|curl|wget|python-requests|node-fetch|axios|go-http-client|okhttp/i`.
- `ingest`: if `req.method !== "POST"` return `new Response(null, { status: 404 })`. Every other outcome returns `new Response(null, { status: 204 })`.
- Drop (204, store nothing) when: the user agent header is empty or matches `BOT_RE`; an `origin` header exists and `new URL(origin).host !== new URL(req.url).host` (also drop if origin is unparsable); the body text (`await req.text()`) is longer than 4096 characters; `JSON.parse` fails; `validEvent` is false.
- Record saved with `await store.setJSON(key, record)`: `id` = 8 characters, each `"0123456789abcdefghijklmnopqrstuvwxyz"[Math.floor(rand() * 36)]`; `ts = now.toISOString()`; `key = "ev/" + ts + "-" + id`; `record = { v: 1, id, ts, ...the 13 event fields in their order..., ua: ua.slice(0, 300), ip: ip ?? null, geo }`.
- `geo` in the record: null when the `geo` argument is missing; otherwise `{ city: geo.city ?? null, region: geo.subdivision?.name ?? null, country: geo.country?.code ?? null, lat: geo.latitude ?? null, lon: geo.longitude ?? null, tz: geo.timezone ?? null }`.
- If `setJSON` throws, `console.error("view: store failed", err.message)` and still return 204.

## Edge cases
- A JSON array or a string body is not an event (204, nothing stored).
- A request without an Origin header is fine (some browsers omit it for sendBeacon).

## Notes
- Plain JavaScript ES module, named exports. No imports needed (Request/Response/Headers/URL are globals in Node 18+).
- `netlify/functions/view.mjs` (already written, do not edit) calls `ingest`.
