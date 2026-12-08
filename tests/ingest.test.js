import { describe, it, expect, vi } from "vitest";
import { ingest, validEvent, BOT_RE } from "../netlify/lib/ingest.js";

const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";
const good = { type: "view", sid: "s_abcdefghijkl", vid: "v_abcdefghijkl", path: "/index.html", slug: null, ref: "https://www.linkedin.com/", href: null, ms: null, lang: "en-US", tz: "America/New_York", sw: 1440, sh: 900, tag: "nvidia" };
const geo = { city: "Seattle", country: { code: "US", name: "United States" }, subdivision: { code: "WA", name: "Washington" }, timezone: "America/Los_Angeles", latitude: 47.6, longitude: -122.3 };
const now = new Date("2026-12-07T08:00:00.000Z");

function req(body, { method = "POST", ua = UA, origin = "https://suad-portfolio.netlify.app", url = "https://suad-portfolio.netlify.app/api/view" } = {}) {
  const headers = new Headers({ "content-type": "application/json", "user-agent": ua });
  if (origin) headers.set("origin", origin);
  return new Request(url, { method, headers, body: method === "POST" ? (typeof body === "string" ? body : JSON.stringify(body)) : undefined });
}
function mkStore() { const saved = []; return { saved, setJSON: vi.fn(async (k, v) => { saved.push({ k, v }); }) }; }
const deps = (store, extra = {}) => ({ ip: "203.0.113.7", geo, now, store, rand: () => 0.5, ...extra });

describe("ingest", () => {
  it("stores a valid event with server fields and answers 204", async () => {
    const store = mkStore();
    const res = await ingest(req(good), deps(store));
    expect(res.status).toBe(204);
    expect(store.saved).toHaveLength(1);
    const { k, v } = store.saved[0];
    expect(k).toBe("ev/2026-12-07T08:00:00.000Z-iiiiiiii");
    expect(v).toEqual({
      v: 1, id: "iiiiiiii", ts: "2026-12-07T08:00:00.000Z",
      type: "view", sid: "s_abcdefghijkl", vid: "v_abcdefghijkl", path: "/index.html", slug: null, ref: "https://www.linkedin.com/", href: null, ms: null,
      lang: "en-US", tz: "America/New_York", sw: 1440, sh: 900, tag: "nvidia",
      ua: UA, ip: "203.0.113.7",
      geo: { city: "Seattle", region: "Washington", country: "US", lat: 47.6, lon: -122.3, tz: "America/Los_Angeles" },
    });
  });

  it("answers 404 to anything but POST and stores nothing", async () => {
    const store = mkStore();
    for (const method of ["GET", "PUT", "DELETE"]) {
      const res = await ingest(req(null, { method }), deps(store));
      expect(res.status).toBe(404);
    }
    expect(store.saved).toHaveLength(0);
  });

  it("drops bots, bad JSON, oversize bodies, invalid events and foreign origins with a quiet 204", async () => {
    const store = mkStore();
    const cases = [
      req(good, { ua: "LinkedInBot/1.0 (compatible; Mozilla/5.0)" }),
      req(good, { ua: "Mozilla/5.0 (compatible; Googlebot/2.1)" }),
      req(good, { ua: "" }),
      req("{not json"),
      req(JSON.stringify({ ...good, lang: "x".repeat(5000) })),
      req({ ...good, type: "click" }),
      req({ ...good, sid: "nope" }),
      req(good, { origin: "https://evil.example" }),
      req([good]),
    ];
    for (const r of cases) expect((await ingest(r, deps(store))).status).toBe(204);
    expect(store.saved).toHaveLength(0);
  });

  it("accepts a request without an Origin header (sendBeacon from some browsers)", async () => {
    const store = mkStore();
    await ingest(req(good, { origin: null }), deps(store));
    expect(store.saved).toHaveLength(1);
  });

  it("handles missing ip and geo", async () => {
    const store = mkStore();
    await ingest(req(good), deps(store, { ip: undefined, geo: undefined }));
    expect(store.saved[0].v.ip).toBeNull();
    expect(store.saved[0].v.geo).toBeNull();
  });

  it("fills missing geo parts with null", async () => {
    const store = mkStore();
    await ingest(req(good), deps(store, { geo: { country: { code: "DE" } } }));
    expect(store.saved[0].v.geo).toEqual({ city: null, region: null, country: "DE", lat: null, lon: null, tz: null });
  });

  it("truncates the user agent to 300 characters", async () => {
    const store = mkStore();
    await ingest(req(good, { ua: UA + "x".repeat(400) }), deps(store));
    expect(store.saved[0].v.ua).toHaveLength(300);
  });

  it("still answers 204 when the store fails", async () => {
    const store = { setJSON: vi.fn(async () => { throw new Error("blobs down"); }) };
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const res = await ingest(req(good), deps(store));
    expect(res.status).toBe(204);
    spy.mockRestore();
  });
});

describe("validEvent", () => {
  it("accepts the contract shape for every type", () => {
    expect(validEvent(good)).toBe(true);
    expect(validEvent({ ...good, type: "project", slug: "amazon-sde" })).toBe(true);
    expect(validEvent({ ...good, type: "link", href: "https://github.com/suades" })).toBe(true);
    expect(validEvent({ ...good, type: "leave", ms: 120000 })).toBe(true);
    expect(validEvent({ ...good, sw: null, sh: null, tag: null, ref: null })).toBe(true);
  });
  it("rejects each bad field", () => {
    const bad = [
      { type: "click" }, { sid: "s_ABC" }, { vid: "x_abcdefghijkl" }, { path: "index.html" }, { path: "/" + "a".repeat(120) },
      { slug: "Bad Slug" }, { ref: "javascript:alert(1)" }, { ref: "https://x.y/" + "a".repeat(300) }, { href: "ftp://x" },
      { ms: -1 }, { ms: 86400001 }, { ms: 1.5 }, { sw: 20000 }, { sh: "900" }, { tag: "<b>" }, { lang: 5 }, { tz: "z".repeat(65) },
    ];
    for (const b of bad) expect(validEvent({ ...good, ...b })).toBe(false);
    expect(validEvent(null)).toBe(false);
    expect(validEvent("view")).toBe(false);
  });
  it("rejects unknown extra keys", () => {
    expect(validEvent({ ...good, ip: "1.2.3.4" })).toBe(false);
  });
});

describe("BOT_RE", () => {
  it("matches common crawlers and tools but not browsers", () => {
    for (const ua of ["Googlebot", "bingbot", "LinkedInBot", "facebookexternalhit/1.1", "Slackbot-LinkExpanding", "curl/8.4", "python-requests/2.31", "HeadlessChrome/120", "Lighthouse"]) expect(BOT_RE.test(ua)).toBe(true);
    expect(BOT_RE.test(UA)).toBe(false);
    expect(BOT_RE.test("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1")).toBe(false);
  });
});

describe("view function config", () => {
  it("serves /api/view and rate limits each IP (a real visit sends about a dozen events)", async () => {
    const { config } = await import("../netlify/functions/view.mjs");
    expect(config.path).toBe("/api/view");
    expect(config.rateLimit).toEqual({ windowLimit: 60, windowSize: 60, aggregateBy: ["ip", "domain"] });
  });
});
