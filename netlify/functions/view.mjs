// Netlify Functions v2: records one page event. Write-only; nothing here reads events back.
import { getStore } from "@netlify/blobs";
import { ingest } from "../lib/ingest.js";

export default (req, context) =>
  ingest(req, { ip: context.ip, geo: context.geo, now: new Date(), store: getStore("events"), rand: Math.random });

export const config = { path: "/api/view" };
