import assert from "node:assert/strict";
import test from "node:test";
import { apply, decisions, directoryFiles } from "../review-agent.mjs";

const sha = "a".repeat(40);
const pr = { number: 12, updated_at: "2026-12-20T00:00:00Z", sha, ci: true };
const item = { ...pr, state: "open", mergeable: true, head: { sha }, base: { ref: "main" } };
const merge = { ...pr, action: "merge", reason: "Verified." };

test("only directory files are eligible for autonomous review", () => {
  const docs = { filename: "docs/coding--software-development.md" };
  assert.ok(directoryFiles([docs, { filename: "data/catalog.json" }, { filename: "README.md" }]));
  assert.ok(!directoryFiles([docs, { filename: ".github/workflows/check.yml" }]));
  assert.ok(!directoryFiles([{ ...docs, previous_filename: "scripts/build.js" }]));
  assert.ok(!directoryFiles([{ filename: "README.md" }]));
});

test("reject stale, incomplete, unsolicited or unsafe decisions before writing", () => {
  assert.deepEqual(decisions([pr], [merge]), [merge]);
  for (const change of [{ updated_at: "later" }, { sha: "other" }, { number: 9 },
    { action: "approve" }, { reason: "@all" }, { reason: "See https://example.org" }]) {
    assert.throws(() => decisions([pr], [{ ...merge, ...change }]));
  }
  assert.throws(() => decisions([pr], []));
  assert.throws(() => decisions([{ ...pr, ci: false }], [merge]));
  assert.throws(() => decisions([{ ...pr, sha: null }], [{ ...merge, sha: null }]));
});

test("merge requires a current PR, matching CI and an exact SHA in the write", async () => {
  const write = () => assert.fail("Unexpected write");
  for (const change of [{ head: { sha: "new" } }, { draft: true }, { state: "closed" }, { base: { ref: "other" } }]) {
    assert.equal(await apply(merge, write, async () => ({ ...item, ...change })), "stale");
  }
  const read = conclusion => async (_, path) => path.includes("/actions/") ?
    { workflow_runs: [{ head_sha: sha, conclusion }] } : item;
  assert.equal(await apply(merge, write, read("failure")), "blocked");
  assert.equal(await apply(merge, async (method, path, body) => {
    assert.equal(method, "PUT");
    assert.equal(path, "/repos/TensorBlock/awesome-ai-agents/pulls/12/merge");
    assert.deepEqual(body, { sha, merge_method: "squash" });
    return { merged: true };
  }, read("success")), "merged");
});

test("request edits without closing; only an explicit close changes issue state", async () => {
  const issue = { ...pr, sha: null, reason: "Please provide official documentation." };
  const calls = [];
  const write = async (method, path, data) => {
    if (method === "GET") return [];
    calls.push([method, path]);
    return data;
  };
  await apply({ ...issue, action: "comment" }, write, async () => item);
  assert.deepEqual(calls.map(c => c[0]), ["POST"]);
  await apply({ ...issue, action: "close" }, write, async () => item);
  assert.deepEqual(calls.at(-1), ["PATCH", "/repos/TensorBlock/awesome-ai-agents/issues/12"]);
});
