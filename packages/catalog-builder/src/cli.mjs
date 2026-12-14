import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { buildCatalog } from "./buildCatalog.mjs";
import { updateReadme } from "./readme.mjs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const categories = JSON.parse(readFileSync("data/categories.json", "utf8"));
const pages = new Map(categories.map(category => ["docs/" + category.file, readFileSync("docs/" + category.file, "utf8")]));
const sidecars = new Map(readdirSync("data/agent-metadata").filter(file => file.endsWith(".json"))
  .map(file => [file.slice(0, -5), JSON.parse(readFileSync("data/agent-metadata/" + file, "utf8"))]));
const ids = JSON.parse(readFileSync("data/id-map.json", "utf8"));
const ajv = new Ajv2020({ allErrors: true });
addFormats(ajv);
const validateSidecar = ajv.compile(JSON.parse(readFileSync("schemas/agent-metadata.schema.json", "utf8")));
for (const [id, sidecar] of sidecars) {
  if (!validateSidecar(sidecar)) throw new Error(id + ": " + JSON.stringify(validateSidecar.errors));
}
const catalog = buildCatalog(pages, categories, sidecars, ids);
const validateEntry = ajv.compile(JSON.parse(readFileSync("schemas/agent.schema.json", "utf8")));
for (const entry of catalog) if (!validateEntry(entry)) throw new Error(entry.id + ": " + JSON.stringify(validateEntry.errors));
writeFileSync("data/catalog.json", JSON.stringify(catalog, null, 2) + "\n");
writeFileSync("README.md", updateReadme(readFileSync("README.md", "utf8"), catalog, categories));
console.log("Catalog entries: " + catalog.length + "; categories: " + categories.length);
