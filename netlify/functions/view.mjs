// Netlify Functions v2: records one page event. Write-only; nothing here reads events back.
import { getStore } from "@netlify/blobs";
import { ingest } from "../lib/ingest.js";

export default (req, context) =>
  ingest(req, { ip: context.ip, geo: context.geo, now: new Date(), store: getStore("events"), rand: Math.random });

// Netlify answers 429 past 60 events a minute from one IP, before the function runs, so a flood cannot fill the store.
export const config = { path: "/api/view", rateLimit: { windowLimit: 60, windowSize: 60, aggregateBy: ["ip", "domain"] } };
