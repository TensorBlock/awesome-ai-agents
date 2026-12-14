import assert from "node:assert/strict";
import test from "node:test";
import { updateReadme } from "../src/readme.mjs";

const source = "Intro\n<!-- coverage:start -->\nold\n<!-- coverage:end -->\nHistorical snapshot: 99.\n<!-- categories:start -->\nold\n<!-- categories:end -->\n";
const categories = [{ name: "Coding", file: "coding.md", kind: "agent" }];
test("README counts are generated idempotently without rewriting historical text", () => {
  const catalog = [{ category: "Coding", kind: "agent" }];
  const output = updateReadme(source, catalog, categories);
  assert.match(output, /1 GitHub projects/);
  assert.match(output, /\[Coding\]\(docs\/coding.md\) \| 1 \|/);
  assert.match(output, /Historical snapshot: 99/);
  assert.equal(updateReadme(output, catalog, categories), output);
});
test("all directory pages appear once, with frameworks and platforms counted together", () => {
  const pages = ["agent", "framework", "platform", "infrastructure"]
    .map(kind => ({ kind, name: kind, file: kind + ".md" }));
  const output = updateReadme(source, pages.map(({ name, kind }) => ({ category: name, kind })), pages);
  assert.equal(output.match(/<summary>/g).length, 3);
  assert.match(output, /Frameworks and platforms<\/strong> · 2 projects/);
  for (const page of pages) assert.equal(output.split(`(docs/${page.file})`).length, 2);
});
test("README generation rejects missing or ambiguous markers", () => {
  assert.throws(() => updateReadme("", [], categories), /markers/);
  assert.throws(() => updateReadme(source + "<!-- coverage:start -->", [], categories), /markers/);
});
