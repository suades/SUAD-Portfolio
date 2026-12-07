// Verifies the key skills the owner asked for are present: node scripts/check-skills.mjs
import { readFileSync } from "node:fs";
import vm from "node:vm";
const ctx = { URLSearchParams, window: {}, document: { addEventListener() {}, documentElement: { dataset: {} } }, location: { search: "", href: "" }, history: {}, sessionStorage: {}, localStorage: {}, matchMedia: () => ({ matches: false }) };
ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(readFileSync(new URL("../public/js/timeline.js", import.meta.url), "utf8"), ctx);
const S = ctx.SUAD, fails = [];
const labels = S.keySkills.map((k) => k.label);
const need = ["Python", "TypeScript / JavaScript", "Java / Kotlin", "Scala", "Rust", "C / C++", "C# / .NET", "SQL", "MATLAB",
  "Apache Spark", "TensorFlow", "Cloud engineering (AWS, GCP)", "Full stack development"];
for (const n of need) if (!labels.includes(n)) fails.push("missing key skill " + n);
if (labels.length > 20) fails.push("too many key skills: " + labels.length);
const uses = (k) => S.entries.filter((x) => x.skills.some((s) => k.match.includes(s))).length;
for (const k of S.keySkills) if (uses(k) === 0) fails.push("key skill matches no entry: " + k.label);
const sde = S.entries.find((x) => x.slug === "amazon-sde"), intern = S.entries.find((x) => x.slug === "amazon-intern");
for (const s of ["Rust", "Apache Spark"]) if (!sde.skills.includes(s)) fails.push("amazon-sde lacks " + s);
if (!intern.skills.includes("Apache Spark")) fails.push("amazon-intern lacks Apache Spark");
for (const x of S.entries) if (x.skills.length < 4 || x.skills.length > 10) fails.push(x.slug + " has " + x.skills.length + " skills");
fails.forEach((f) => console.log("FAIL " + f));
console.log(fails.length ? `${fails.length} failures` : `skills ok: ${labels.length} key skills`);
process.exit(fails.length ? 1 : 0);
