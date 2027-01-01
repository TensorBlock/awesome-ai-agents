import assert from "node:assert/strict";
import test from "node:test";
import { apply, decisions, directoryFiles, mergeCorrection, snapshot } from "../review-agent.mjs";
import { correction, submission } from "../fix-listing.mjs";
import { idFromUrl } from "../../../packages/catalog-builder/src/buildCatalog.mjs";

const sha = "a".repeat(40);
const pr = { number: 12, updated_at: "2026-12-20T00:00:00Z", sha, ci: true };
const item = { ...pr, state: "open", mergeable: true, head: { sha }, base: { ref: "main" } };
const merge = { ...pr, action: "merge", reason: "Verified." };

test("review legacy [Submission] issues without including unrelated or locked issues", async () => {
  const issues = ["[Submission] ReMynd", "[submission]: Another", "Add Agent: New", "Entry report: Missing",
    "Metadata: Docs", "Question about [Submission]", "[Submission] Locked"].map((title, i) =>
    ({ title, number: i + 1, labels: [], locked: i === 6 }));
  const items = await snapshot(async () => issues);
  assert.deepEqual(items.map(i => i.number), [1, 2, 3, 4, 5]);
  assert.ok(items.every(i => i.sha === null && !i.can_fix));
});

test("linked PR closure tolerates only unchanged issue content and App thanks", async t => {
  const bot = "test-app[bot]";
  const before = process.env.BOT_LOGIN;
  process.env.BOT_LOGIN = bot;
  t.after(() => {
    if (before === undefined) delete process.env.BOT_LOGIN;
    else process.env.BOT_LOGIN = before;
  });
  const close = { ...pr, number: 28, action: "close", reason: "Out of scope." };
  const source = { ...close, number: 27, sha: null };
  const pull = { ...item, number: 28, user: { login: bot }, head: { sha, ref: "agents/add-issue-27",
    repo: { full_name: "TensorBlock/awesome-ai-agents" } } };
  const thanks = { id: 1, user: { login: bot }, body: "<!-- awesome-ai-agents:contributor-thanks -->" };
  const author = { id: 2, user: { login: "author" }, body: "Details" };
  async function run(changes = {}, comments = [author], linked = true) {
    const pending = new Map([[27, { updated_at: pr.updated_at }]]);
    const issue = { number: 27, state: "open", title: "Add Agent: Test", body: "Original", labels: [], updated_at: pr.updated_at };
    let discussion = [author];
    const read = async (_, path) => path.includes("/pulls/") ? pull : path.includes("/comments") ? discussion : issue;
    const write = async (method, path, body) => method === "GET" ? [] : body;
    if (linked) assert.equal(await apply(close, write, read, pending), "closed");
    Object.assign(issue, { updated_at: "later" }, changes);
    discussion = comments;
    return apply(source, write, read, pending);
  }
  assert.equal(await run(), "closed");
  assert.equal(await run({}, [author, thanks]), "closed");
  assert.equal(await run({}, [author], false), "stale");
  for (const changes of [{ locked: true }, { body: "Edited" }, { title: "Updated" }, { labels: [{ id: 3 }] }]) {
    assert.equal(await run(changes), "stale");
  }
  assert.equal(await run({}, [{ ...author, body: "Correction" }]), "stale");
  assert.equal(await run({}, [author, { ...thanks, user: author.user }]), "stale");
});

const fix = { ...merge, action: "fix", category: "guardrails--safety.md", repository_id: 17,
  description: "Copies a rollback command.", evidence: "https://github.com/example/new/blob/" + sha + "/undo.py" };

test("fix requires an eligible single listing and constrained fields", () => {
  const head = { repo: { full_name: "TensorBlock/awesome-ai-agents", default_branch: "main" }, ref: "submit" };
  const file = { filename: "docs/" + fix.category, additions: 1, deletions: 0, status: "modified",
    patch: "+- [example/old](https://github.com/example/old): Undo." };
  const current = { head, changed_files: 1 };
  assert.equal(submission(current, [file]).name, "example/old");
  const metadata = { filename: "data/agent-metadata/" + idFromUrl("https://github.com/example/old") + ".json", status: "added" };
  assert.ok(submission({ head, changed_files: 2 }, [file, metadata]));
  assert.ok(!submission({ head, changed_files: 2 }, [file, { ...metadata, status: "modified" }]));
  assert.ok(!submission({ ...current, head: { ...head, ref: "main" } }, [file]));
  assert.ok(!submission({ ...current, head: { ...head, repo: { full_name: "fork/repo" } } }, [file]));
  assert.ok(!submission(current, [{ ...file, deletions: 1 }]));
  assert.throws(() => decisions([pr], [fix]));
  const eligible = [{ ...pr, ci: false, can_fix: true }];
  assert.deepEqual(decisions(eligible, [fix]), [fix]);
  for (const invalid of [{ description: "@user" }, { evidence: "https://example.com" },
    { category: "../README.md" }, { repository_id: "17" }]) {
    assert.throws(() => decisions(eligible, [{ ...fix, ...invalid }]));
  }
});

test("a verified rename retains the original ID and both aliases", () => {
  const row = { name: "example/old", url: "https://github.com/example/old" };
  const repo = { full_name: "example/new", html_url: "https://github.com/example/new", id: 17, visibility: "public" };
  const prior = { id: idFromUrl(row.url), repositoryId: 17 };
  const result = correction(row, fix, repo, [], [], prior);
  assert.equal(result.id, prior.id);
  assert.deepEqual(result.identity.aliases, ["example/new", "example/old"]);
  assert.throws(() => correction(row, fix, repo, [], [], { ...prior, repositoryId: 18 }));
  assert.throws(() => correction(row, { ...fix, evidence: fix.evidence.replace("new", "other") }, repo, [], [], prior));
  assert.throws(() => correction(row, fix, repo, [result.identity], [prior], prior));
});

test("a correction merges only its new passing SHA against the same main", async () => {
  const next = { sha: "b".repeat(40), base: "c".repeat(40) };
  let writes = 0;
  const run = (conclusion, head = next.sha, main = next.base) => mergeCorrection("/pulls/12", item, next,
    async (_, path) => {
      if (path.includes("/actions/")) {
        assert.ok(path.endsWith("head_sha=" + next.sha));
        return { workflow_runs: [{ head_sha: next.sha, conclusion }] };
      }
      if (path.endsWith("/heads/main")) return { object: { sha: main } };
      return { ...item, head: { sha: head } };
    }, async (_, path, data) => {
      writes++;
      assert.equal(data.sha, next.sha);
      return { merged: true };
    });
  assert.equal(await run("failure"), "blocked");
  assert.equal(await run("success", sha), "stale");
  assert.equal(await run("success", next.sha, sha), "stale");
  assert.equal(await run("success"), "fixed and merged");
  assert.equal(writes, 1);
});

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
