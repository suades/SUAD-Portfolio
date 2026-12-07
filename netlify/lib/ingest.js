export const BOT_RE = /bot|crawl|spider|slurp|facebookexternalhit|embedly|preview|headless|lighthouse|monitor|curl|wget|python-requests|node-fetch|axios|go-http-client|okhttp/i;

const KEYS = ["type","sid","vid","path","slug","ref","href","ms","lang","tz","sw","sh","tag"];
const SID_RE = /^s_[a-z0-9]{12}$/;
const VID_RE = /^v_[a-z0-9]{12}$/;
const SLUG_RE = /^[a-z0-9-]{1,60}$/;
const TAG_RE = /^[a-z0-9._-]{1,40}$/;
const TYPES = new Set(["view","project","resume","link","leave"]);

function isInt(v) { return typeof v === "number" && Number.isInteger(v); }

export function validEvent(e) {
  if (e === null || e === undefined) return false;
  if (Array.isArray(e)) return false;
  if (typeof e !== "object") return false;
  const keys = Object.keys(e);
  if (keys.length !== 13) return false;
  for (const k of KEYS) if (!(k in e)) return false;
  for (const k of keys) if (!KEYS.includes(k)) return false;

  if (!TYPES.has(e.type)) return false;
  if (typeof e.sid !== "string" || !SID_RE.test(e.sid)) return false;
  if (typeof e.vid !== "string" || !VID_RE.test(e.vid)) return false;
  if (typeof e.path !== "string" || !e.path.startsWith("/") || e.path.length > 100) return false;
  if (e.slug !== null && (typeof e.slug !== "string" || !SLUG_RE.test(e.slug))) return false;
  if (e.ref !== null && (typeof e.ref !== "string" || e.ref.length > 200 || (!e.ref.startsWith("http://") && !e.ref.startsWith("https://")))) return false;
  if (e.href !== null && (typeof e.href !== "string" || e.href.length > 200 || (!e.href.startsWith("http://") && !e.href.startsWith("https://")))) return false;
  if (e.ms !== null && (!isInt(e.ms) || e.ms < 0 || e.ms > 86400000)) return false;
  if (typeof e.lang !== "string" || e.lang.length > 35) return false;
  if (typeof e.tz !== "string" || e.tz.length > 64) return false;
  if (e.sw !== null && (!isInt(e.sw) || e.sw < 0 || e.sw > 10000)) return false;
  if (e.sh !== null && (!isInt(e.sh) || e.sh < 0 || e.sh > 10000)) return false;
  if (e.tag !== null && (typeof e.tag !== "string" || !TAG_RE.test(e.tag))) return false;
  return true;
}

const ID_CHARS = "0123456789abcdefghijklmnopqrstuvwxyz";

function genId(rand) {
  let s = "";
  for (let i = 0; i < 8; i++) s += ID_CHARS[Math.floor(rand() * 36)];
  return s;
}

export async function ingest(req, { ip, geo, now, store, rand }) {
  if (req.method !== "POST") return new Response(null, { status: 404 });

  const ok = new Response(null, { status: 204 });

  const ua = req.headers.get("user-agent") ?? "";
  if (!ua || BOT_RE.test(ua)) return ok;

  const origin = req.headers.get("origin");
  if (origin !== null) {
    let originHost;
    try { originHost = new URL(origin).host; } catch { return ok; }
    if (originHost !== new URL(req.url).host) return ok;
  }

  const body = await req.text();
  if (body.length > 4096) return ok;

  let parsed;
  try { parsed = JSON.parse(body); } catch { return ok; }
  if (!validEvent(parsed)) return ok;

  const id = genId(rand);
  const ts = now.toISOString();
  const key = "ev/" + ts + "-" + id;

  const geoRec = geo
    ? { city: geo.city ?? null, region: geo.subdivision?.name ?? null, country: geo.country?.code ?? null, lat: geo.latitude ?? null, lon: geo.longitude ?? null, tz: geo.timezone ?? null }
    : null;

  const record = {
    v: 1, id, ts,
    type: parsed.type, sid: parsed.sid, vid: parsed.vid, path: parsed.path,
    slug: parsed.slug, ref: parsed.ref, href: parsed.href, ms: parsed.ms,
    lang: parsed.lang, tz: parsed.tz, sw: parsed.sw, sh: parsed.sh, tag: parsed.tag,
    ua: ua.slice(0, 300), ip: ip ?? null, geo: geoRec,
  };

  try { await store.setJSON(key, record); } catch (err) { console.error("view: store failed", err.message); }
  return ok;
}
