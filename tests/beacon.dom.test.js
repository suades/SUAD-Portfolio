import { describe, it, expect, beforeEach, vi } from "vitest";

window.__beaconManual = true;
const { startBeacon, defaultPost } = await import("../src/track/beacon.js");

const store = (init = {}) => { const m = new Map(Object.entries(init)); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), m }; };
const broken = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); } };
const fakeWin = (loc = {}) => ({ location: { hostname: "suad-portfolio.netlify.app", pathname: "/index.html", search: "", ...loc }, screen: { width: 1440, height: 900 } });

function go(opts = {}) {
  const sent = [];
  const post = vi.fn((url, body) => { sent.push({ url, ev: JSON.parse(body) }); });
  let t = 1000;
  const local = opts.local ?? store(), session = opts.session ?? store();
  const b = startBeacon({ win: fakeWin(opts.loc), doc: document, nav: { language: "en-US", globalPrivacyControl: !!opts.gpc }, local, session, rng: () => 0.5, now: () => t, allowLocal: !!opts.allowLocal, referrer: opts.referrer ?? "", post });
  return { b, sent, post, local, session, advance: (ms) => { t += ms; } };
}

beforeEach(() => {
  document.body.innerHTML = `
    <a id="cv" href="resume.pdf" data-ev="resume">Résumé</a>
    <a id="proj" href="project.html?p=voyajr">Voyajr</a>
    <a id="gh" href="https://github.com/suades/Voyajr?tab=1">Code</a>
    <a id="anchor" href="#work">Work</a>
    <a id="blocked" href="project.html?p=venting-diary">Venting</a>`;
  Object.defineProperty(document, "visibilityState", { value: "visible", configurable: true });
});

describe("startBeacon", () => {
  it("sends nothing and returns null under GPC, on localhost, or when opted out", () => {
    expect(go({ gpc: true }).b).toBeNull();
    const l = go({ loc: { hostname: "localhost" } });
    expect(l.b).toBeNull(); expect(l.post).not.toHaveBeenCalled();
    expect(go({ local: store({ "suad-optout": "1" }) }).b).toBeNull();
  });

  it("?optout=1 stores the opt-out flag and sends nothing", () => {
    const local = store();
    const r = go({ local, loc: { search: "?optout=1" } });
    expect(r.b).toBeNull();
    expect(r.post).not.toHaveBeenCalled();
    expect(local.getItem("suad-optout")).toBe("1");
  });

  it("posts a view to /api/view on start with new ids saved", () => {
    const { sent, local, session } = go({ referrer: "https://www.linkedin.com/feed/?x=1", loc: { search: "?r=Nvidia" } });
    expect(sent).toHaveLength(1);
    expect(sent[0].url).toBe("/api/view");
    const e = sent[0].ev;
    expect(e.type).toBe("view");
    expect(e.sid).toBe("s_iiiiiiiiiiii");
    expect(e.vid).toBe("v_iiiiiiiiiiii");
    expect(session.getItem("suad-sid")).toBe("s_iiiiiiiiiiii");
    expect(local.getItem("suad-vid")).toBe("v_iiiiiiiiiiii");
    expect(e.path).toBe("/index.html");
    expect(e.ref).toBe("https://www.linkedin.com/feed/");
    expect(e.tag).toBe("nvidia");
    expect(e.sw).toBe(1440);
    expect(e.sh).toBe(900);
    expect(e.lang).toBe("en-US");
    expect(typeof e.tz).toBe("string");
  });

  it("reuses stored ids and the session tag on later pages", () => {
    const local = store({ "suad-vid": "v_existing0000" }), session = store({ "suad-sid": "s_existing0000", "suad-tag": "acme" });
    const { sent } = go({ local, session, loc: { pathname: "/project.html", search: "?p=amazon-sde" } });
    expect(sent[0].ev.sid).toBe("s_existing0000");
    expect(sent[0].ev.vid).toBe("v_existing0000");
    expect(sent[0].ev.tag).toBe("acme");
    expect(sent[0].ev.slug).toBe("amazon-sde");
    expect(sent[0].ev.path).toBe("/project.html");
  });

  it("works when storage is blocked", () => {
    const { sent } = go({ local: broken, session: broken });
    expect(sent).toHaveLength(1);
    expect(sent[0].ev.sid).toMatch(/^s_[a-z0-9]{12}$/);
  });

  it("does not throw when merely reading window.localStorage throws (blocked storage)", () => {
    const sent = [];
    const win = { location: { hostname: "suad-portfolio.netlify.app", pathname: "/index.html", search: "" }, screen: { width: 1, height: 1 } };
    Object.defineProperty(win, "localStorage", { get() { throw new Error("SecurityError"); } });
    Object.defineProperty(win, "sessionStorage", { get() { throw new Error("SecurityError"); } });
    let b;
    expect(() => { b = startBeacon({ win, doc: document, nav: { language: "en" }, rng: () => 0.5, now: () => 0, referrer: "", post: (u, body) => sent.push(JSON.parse(body)) }); }).not.toThrow();
    expect(sent.map((e) => e.type)).toEqual(["view"]);
    b.stop();
  });

  it("allows localhost when allowLocal is set", () => {
    expect(go({ loc: { hostname: "127.0.0.1" }, allowLocal: true }).sent).toHaveLength(1);
  });

  it("reports résumé downloads, project opens and outbound links; ignores in-page anchors", () => {
    const { sent } = go();
    for (const id of ["cv", "proj", "gh", "anchor"]) document.getElementById(id).dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    const types = sent.map((s) => s.ev.type);
    expect(types).toEqual(["view", "resume", "project", "link"]);
    expect(sent[2].ev.slug).toBe("voyajr");
    expect(sent[3].ev.href).toBe("https://github.com/suades/Voyajr");
  });

  it("ignores clicks another handler already prevented (touch preview tap)", () => {
    const { sent } = go();
    const a = document.getElementById("blocked");
    a.addEventListener("click", (e) => e.preventDefault());
    a.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    expect(sent.map((s) => s.ev.type)).toEqual(["view"]);
  });

  it("sends leave with time on page when the tab is hidden", () => {
    const { sent, advance } = go();
    advance(42500);
    Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
    const leave = sent.find((s) => s.ev.type === "leave");
    expect(leave.ev.ms).toBe(42500);
  });

  it("stop removes the listeners", () => {
    const { b, sent } = go();
    b.stop();
    document.getElementById("cv").dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    expect(sent).toHaveLength(1);
  });
});

describe("defaultPost", () => {
  it("uses sendBeacon with a JSON blob when available", () => {
    const nav = { sendBeacon: vi.fn(() => true) };
    const fetchFn = vi.fn();
    defaultPost(nav, fetchFn)("/api/view", '{"a":1}');
    expect(nav.sendBeacon).toHaveBeenCalledTimes(1);
    const [url, blob] = nav.sendBeacon.mock.calls[0];
    expect(url).toBe("/api/view");
    expect(blob).toBeInstanceOf(Blob);
    expect(blob.type).toBe("application/json");
    expect(fetchFn).not.toHaveBeenCalled();
  });
  it("falls back to fetch with keepalive when sendBeacon is missing or refuses", () => {
    const fetchFn = vi.fn(() => Promise.resolve());
    defaultPost({}, fetchFn)("/api/view", "{}");
    defaultPost({ sendBeacon: () => false }, fetchFn)("/api/view", "{}");
    expect(fetchFn).toHaveBeenCalledTimes(2);
    expect(fetchFn.mock.calls[0][1]).toMatchObject({ method: "POST", body: "{}", keepalive: true });
  });
  it("never throws when fetch rejects", async () => {
    const fetchFn = vi.fn(() => Promise.reject(new Error("offline")));
    expect(() => defaultPost({}, fetchFn)("/api/view", "{}")).not.toThrow();
  });
});
