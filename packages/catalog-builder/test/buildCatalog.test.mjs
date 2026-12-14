import assert from "node:assert/strict";
import test from "node:test";
import { buildCatalog, idFromUrl } from "../src/buildCatalog.mjs";
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
const category = { file: "coding.md", name: "Coding", kind: "agent" };
const pages = new Map([["docs/coding.md", "## Coding\n\n- [new/name](https://github.com/new/name): Writes code.\n"]]);
const ids = [{ id: "unchanged-id", url: "https://github.com/new/name", repositoryId: 123 }];

test("preserves the stable ID after a repository rename and keeps Markdown authoritative", () => {
  const entry = buildCatalog(pages, [category], new Map([["unchanged-id", { repository: { databaseId: 123 } }]]), ids)[0];
  assert.equal(entry.id, "unchanged-id");
  assert.equal(entry.description, "Writes code.");
  assert.equal(entry.source.line, 3);
});
test("rejects duplicate primary identities across category pages", () => {
  assert.throws(() => buildCatalog(pages, [category, category], new Map(), ids), /Duplicate primary URL/);
});
test("rejects orphan sidecars and conflicting field ownership", () => {
  assert.throws(() => buildCatalog(pages, [category], new Map([["orphan", {}]]), ids), /Orphan/);
  assert.throws(() => buildCatalog(pages, [category], new Map([["unchanged-id", { description: "Override" }]]), ids), /Markdown-owned/);
});
test("rejects a metadata sidecar belonging to a different repository", () => {
  assert.throws(() => buildCatalog(pages, [category], new Map([["unchanged-id", { repository: { databaseId: 999 } }]]), ids), /mismatch/);
});
test("prevents sidecars from replacing a category type or primary URL", () => {
  assert.throws(() => buildCatalog(pages, [category], new Map([["unchanged-id", { kind: "platform" }]]), ids), /Markdown-owned/);
  assert.throws(() => buildCatalog(pages, [category], new Map([["unchanged-id", { links: { primary: "https://example.org" } }]]), ids), /Markdown-owned/);
});
test("hash distinguishes similar repository URLs", () => {
  assert.notEqual(idFromUrl("https://github.com/a/b"), idFromUrl("https://github.com/a-b/c"));
});

test("optional metadata produces a valid entry without invented review evidence", () => {
  const entry = buildCatalog(pages, [category], new Map(), ids)[0];
  const validate = new Ajv2020().compile(JSON.parse(readFileSync("schemas/agent.schema.json", "utf8")));
  assert.equal(validate(entry), true, JSON.stringify(validate.errors));
  assert.deepEqual(entry.repository, { databaseId: 123 });
  assert.equal(entry.review, undefined);
  assert.equal(entry.discovery, undefined);
});
test("duplicate numeric identities are rejected without sidecars; historical mappings survive", () => {
  const withOld = [...ids, { id: "old", url: "https://github.com/old/name", repositoryId: 123 }];
  assert.equal(buildCatalog(pages, [category], new Map(), withOld).length, 1);
  const both = new Map([["docs/coding.md", pages.get("docs/coding.md") + "- [old/name](https://github.com/old/name): Old URL.\n"]]);
  assert.throws(() => buildCatalog(both, [category], new Map(), withOld), /Duplicate repository database ID/);
});
