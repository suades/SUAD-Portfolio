import { describe, it, expect } from "vitest";
import { EVENT_TYPES, shouldTrack, newId, cleanRef, readTag, slugFrom, cleanHref, buildEvent } from "../src/track/payload.js";

describe("shouldTrack", () => {
  const base = { hostname: "suad-portfolio.netlify.app", gpc: false, optOut: false, allowLocal: false };
  it("tracks a normal visit", () => expect(shouldTrack(base)).toBe(true));
  it("respects Global Privacy Control", () => expect(shouldTrack({ ...base, gpc: true })).toBe(false));
  it("respects the opt-out flag", () => expect(shouldTrack({ ...base, optOut: true })).toBe(false));
  it("skips local hosts unless allowed", () => {
    for (const hostname of ["localhost", "127.0.0.1", "::1", "[::1]", "", "mac.local"]) {
      expect(shouldTrack({ ...base, hostname })).toBe(false);
      expect(shouldTrack({ ...base, hostname, allowLocal: true })).toBe(true);
    }
  });
  it("GPC wins even when local is allowed", () => expect(shouldTrack({ ...base, hostname: "localhost", allowLocal: true, gpc: true })).toBe(false));
});

describe("newId", () => {
  it("is prefix, underscore and 12 base-36 characters from rng", () => {
    expect(newId("s", () => 0)).toBe("s_000000000000");
    expect(newId("v", () => 0.999999)).toBe("v_zzzzzzzzzzzz");
    let i = 0; const r = () => [0, 10 / 36, 35 / 36][i++ % 3];
    expect(newId("s", r)).toBe("s_0az0az0az0az");
  });
});

describe("cleanRef", () => {
  const own = "suad-portfolio.netlify.app";
  it("keeps only origin and path of an outside referrer", () => {
    expect(cleanRef("https://www.linkedin.com/in/someone/?trk=abc#x", own)).toBe("https://www.linkedin.com/in/someone/");
  });
  it("drops empty, same-site, non-http and broken referrers", () => {
    expect(cleanRef("", own)).toBeNull();
    expect(cleanRef(undefined, own)).toBeNull();
    expect(cleanRef("https://suad-portfolio.netlify.app/index.html", own)).toBeNull();
    expect(cleanRef("android-app://com.linkedin.android/", own)).toBeNull();
    expect(cleanRef("not a url", own)).toBeNull();
  });
  it("caps the length at 200", () => {
    expect(cleanRef("https://example.com/" + "a".repeat(400), own)).toHaveLength(200);
  });
});

describe("readTag", () => {
  it("reads r, then utm_source, lowercased", () => {
    expect(readTag("?r=Nvidia")).toBe("nvidia");
    expect(readTag("?utm_source=LinkedIn&x=1")).toBe("linkedin");
    expect(readTag("?r=acme&utm_source=linkedin")).toBe("acme");
  });
  it("rejects anything outside [a-z0-9._-] or longer than 40", () => {
    expect(readTag("?r=<script>")).toBeNull();
    expect(readTag("?r=" + "a".repeat(41))).toBeNull();
    expect(readTag("")).toBeNull();
    expect(readTag("?p=amazon-sde")).toBeNull();
  });
});

describe("slugFrom and cleanHref", () => {
  it("finds the project slug in a link or a search string", () => {
    expect(slugFrom("project.html?p=amazon-sde")).toBe("amazon-sde");
    expect(slugFrom("https://x.app/project.html?p=voyajr&theme=dark")).toBe("voyajr");
    expect(slugFrom("?p=gpu-mapreduce")).toBe("gpu-mapreduce");
    expect(slugFrom("index.html#work")).toBeNull();
    expect(slugFrom("?p=Bad Slug!")).toBeNull();
  });
  it("cleanHref keeps origin and path of http(s) links, else null", () => {
    expect(cleanHref("https://github.com/suades/Voyajr?tab=readme#top")).toBe("https://github.com/suades/Voyajr");
    expect(cleanHref("mailto:x@y.z")).toBeNull();
    expect(cleanHref("javascript:alert(1)")).toBeNull();
  });
});

describe("buildEvent", () => {
  const ctx = { sid: "s_aaaaaaaaaaaa", vid: "v_bbbbbbbbbbbb", path: "/index.html", slug: null, ref: "https://www.linkedin.com/", lang: "en-US", tz: "America/New_York", sw: 1440, sh: 900, tag: "nvidia" };
  it("has exactly the contract keys, nulls for missing extras", () => {
    const e = buildEvent("view", ctx);
    expect(e).toEqual({ type: "view", sid: "s_aaaaaaaaaaaa", vid: "v_bbbbbbbbbbbb", path: "/index.html", slug: null, ref: "https://www.linkedin.com/", href: null, ms: null, lang: "en-US", tz: "America/New_York", sw: 1440, sh: 900, tag: "nvidia" });
  });
  it("takes slug, href and ms from extra", () => {
    expect(buildEvent("project", ctx, { slug: "voyajr" }).slug).toBe("voyajr");
    expect(buildEvent("link", ctx, { href: "https://github.com/suades" }).href).toBe("https://github.com/suades");
    expect(buildEvent("leave", ctx, { ms: 12345.7 }).ms).toBe(12346);
  });
  it("throws on an unknown type", () => {
    expect(() => buildEvent("click", ctx)).toThrow(/unknown event type/);
    expect(EVENT_TYPES).toEqual(["view", "project", "resume", "link", "leave"]);
  });
  it("truncates lang to 35 and tz to 64 characters", () => {
    const e = buildEvent("view", { ...ctx, lang: "x".repeat(50), tz: "y".repeat(80) });
    expect(e.lang).toHaveLength(35);
    expect(e.tz).toHaveLength(64);
  });
});
