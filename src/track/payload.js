/**
 * Pure helpers for the visit beacon: tracking decisions, id generation,
 * referrer/href cleaning, tag reading, and event building.
 * @module track/payload
 */

export const EVENT_TYPES = ["view", "project", "resume", "link", "leave"];

const LOCAL_HOSTS = new Set(["", "localhost", "127.0.0.1", "::1", "[::1]"]);
const ALPHANUM = "0123456789abcdefghijklmnopqrstuvwxyz";

/**
 * Decide whether tracking is allowed for this visit.
 * @param {{hostname?: string, gpc?: boolean, optOut?: any, allowLocal?: any}} env
 * @returns {boolean}
 */
export function shouldTrack({ hostname, gpc, optOut, allowLocal }) {
  if (gpc === true) return false;
  if (optOut) return false;
  if (isLocal(hostname)) {
    return Boolean(allowLocal);
  }
  return true;
}

function isLocal(hostname) {
  if (LOCAL_HOSTS.has(hostname)) return true;
  if (typeof hostname === "string" && hostname.endsWith(".local")) return true;
  return false;
}

/**
 * Generate a prefixed id using a supplied random source.
 * @param {string} prefix
 * @param {() => number} rng - returns a float in [0, 1)
 * @returns {string} e.g. "s_0az0az0az0az"
 */
export function newId(prefix, rng) {
  let id = prefix + "_";
  for (let i = 0; i < 12; i++) {
    id += ALPHANUM[Math.floor(rng() * 36)];
  }
  return id;
}

/**
 * Clean a referrer URL: keep only origin + path, drop same-site and
 * non-http(s) referrers.
 * @param {string|undefined|null} ref
 * @param {string} ownHost
 * @returns {string|null}
 */
export function cleanRef(ref, ownHost) {
  if (typeof ref !== "string" || ref === "") return null;
  let url;
  try {
    url = new URL(ref);
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  if (url.hostname === ownHost) return null;
  return (url.origin + url.pathname).slice(0, 200);
}

/**
 * Read the application tag from a query string (r or utm_source).
 * @param {string} search - e.g. "?r=nvidia"
 * @returns {string|null}
 */
export function readTag(search) {
  const params = new URLSearchParams(search);
  const raw = params.get("r") ?? params.get("utm_source");
  if (raw == null) return null;
  const tag = raw.toLowerCase();
  return /^[a-z0-9._-]{1,40}$/.test(tag) ? tag : null;
}

/**
 * Extract the project slug from an href or search string.
 * @param {string} href - e.g. "project.html?p=amazon-sde"
 * @returns {string|null}
 */
export function slugFrom(href) {
  const qIdx = href.indexOf("?");
  if (qIdx === -1) return null;
  let rest = href.slice(qIdx + 1);
  const hIdx = rest.indexOf("#");
  if (hIdx !== -1) rest = rest.slice(0, hIdx);
  const p = new URLSearchParams(rest).get("p");
  if (p == null) return null;
  return /^[a-z0-9-]{1,60}$/.test(p) ? p : null;
}

/**
 * Clean an outbound link href: keep origin + path for http(s), else null.
 * @param {string|undefined|null} href
 * @returns {string|null}
 */
export function cleanHref(href) {
  if (typeof href !== "string" || href === "") return null;
  let url;
  try {
    url = new URL(href);
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  return (url.origin + url.pathname).slice(0, 200);
}

/**
 * Build the beacon event object. Shape is a contract with the collector.
 * @param {string} type - one of EVENT_TYPES
 * @param {object} ctx - { sid, vid, path, slug, ref, lang, tz, sw, sh, tag }
 * @param {object} [extra] - { slug?, href?, ms? }
 * @returns {{type: string, sid: string, vid: string, path: string, slug: string|null, ref: string|null, href: string|null, ms: number|null, lang: string, tz: string, sw: number, sh: number, tag: string|null}}
 */
export function buildEvent(type, ctx, extra = {}) {
  if (!EVENT_TYPES.includes(type)) {
    throw new Error("unknown event type: " + type);
  }
  return {
    type,
    sid: ctx.sid,
    vid: ctx.vid,
    path: ctx.path,
    slug: extra.slug ?? ctx.slug ?? null,
    ref: ctx.ref,
    href: extra.href ?? null,
    ms: extra.ms == null ? null : Math.round(extra.ms),
    lang: String(ctx.lang ?? "").slice(0, 35),
    tz: String(ctx.tz ?? "").slice(0, 64),
    sw: ctx.sw,
    sh: ctx.sh,
    tag: ctx.tag,
  };
}
