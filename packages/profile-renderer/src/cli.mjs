import { mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from "node:fs";
const catalog = JSON.parse(readFileSync("data/catalog.json", "utf8"));
const out = "data/profiles";
mkdirSync(out, { recursive: true });
const ids = new Set(catalog.map(entry => entry.id + ".json"));
for (const file of readdirSync(out)) if (file.endsWith(".json") && !ids.has(file)) unlinkSync(out + "/" + file);
for (const entry of catalog) writeFileSync(out + "/" + entry.id + ".json", JSON.stringify(entry, null, 2) + "\n");
console.log("Profiles: " + catalog.length);
