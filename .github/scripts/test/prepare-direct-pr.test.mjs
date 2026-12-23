import assert from "node:assert/strict";
import test from "node:test";
import { allowedPaths, directEntry, directPlan, metadata, publish } from "../prepare-direct-pr.mjs";

const entry = { url: "https://github.com/example/tool", category: { file: "coding.md" } };
const repo = { id: 42, html_url: entry.url, full_name: "example/tool", visibility: "public",
  license: { spdx_id: "MIT" }, language: "JavaScript", default_branch: "main", stargazers_count: 7 };

test("only a single insertion in a known regular category file is eligible", () => {
  const base = "a".repeat(40), head = "b".repeat(40);
  const row = "- [example/tool](https://github.com/example/tool): Writes code.\n";
  const diff = ":100644 100644 abc def M\0docs/coding.md\0";
  const parse = (contents, raw = diff) => directEntry(base, head, [entry.category],
    (cmd, arg) => cmd === "diff" ? raw : arg.startsWith(base) ? "Title\nTail\n" : contents);
  const valid = "Title\n" + row + "Tail\n";
  assert.equal(parse(valid).url, entry.url);
  for (const raw of [diff + diff, diff.replace("100644 abc", "120000 abc"), diff.replace("coding", "other")]) {
    assert.equal(parse(valid, raw), undefined);
  }
  for (const invalid of [valid + row, valid.replace("Title", "Changed"), "Title\nTail\n"]) {
    assert.equal(parse(invalid), undefined);
  }
  assert.throws(() => parse(valid.replace("Writes code.", "@someone")));
  assert.throws(() => parse(valid.replace("[example/tool]", "[different/name]")));
});

test("new, listed and historical identities are distinct; never reuse a moved or recycled URL", () => {
  const { identity } = directPlan(entry, repo, [], []);
  assert.equal(identity.repositoryId, repo.id);
  const previous = { ...identity, id: "github-old-12345678" };
  assert.deepEqual(directPlan(entry, repo, [previous], []), { id: previous.id });
  assert.deepEqual(directPlan(entry, repo, [previous], [previous]), { existing: "listed" });
  assert.throws(() => directPlan(entry, repo, [{ ...previous, url: "https://github.com/other/tool" }], []));
  assert.throws(() => directPlan(entry, { ...repo, id: 44 }, [previous], []));
  assert.throws(() => directPlan(entry, { ...repo, archived: true }, [], []));
});

test("GitHub observations are pinned and never presented as a runtime review", async () => {
  const sha = "a".repeat(40);
  const url = entry.url + "/blob/" + sha + "/README.md";
  const client = async (_, path) => path.endsWith("/commits/HEAD") ? { sha } : { html_url: url };
  const sidecar = await metadata("id", { ...repo, homepage: "javascript:void(0)" }, client);
  assert.deepEqual(sidecar.links, { docs: url });
  assert.equal(sidecar.review.runtimeTested, false);
  assert.equal(sidecar.license.reviewStatus, "not-manually-reviewed");
  assert.equal(sidecar.observed.stars, 7);
  const missing = await metadata("id", repo, async (_, path) => {
    if (path.includes("/readme?")) throw Object.assign(new Error(), { status: 404 });
    return { sha };
  });
  assert.deepEqual(missing.links, {});
  assert.equal(missing.discovery.readmeFound, false);
});

test("only the new listing and shifted profiles in the same category may be staged", () => {
  const check = path => allowedPaths([path], "new", [{ id: "old", source: { docsPath: "docs/coding.md" } }], "docs/coding.md");
  for (const path of ["data/agent-metadata/new.json", "data/profiles/old.json", "data/profiles/new.json"]) check(path);
  for (const path of ["docs/coding.md", "data/agent-metadata/old.json", "data/profiles/other.json", ".github/workflows/check.yml"]) {
    assert.throws(() => check(path));
  }
});

const event = { state: "open", number: 7, base: { ref: "main", sha: "a".repeat(40), repo: { id: 1 } },
  head: { ref: "listing", sha: "b".repeat(40), repo: { id: 1, default_branch: "main" } } };

async function run(pr, { current = pr, protectedBranch = false, result = { status: "prepared", files: [] } } = {}) {
  const calls = [];
  const client = async (method, path, body) => {
    if (method !== "GET") calls.push({ path, body });
    if (path.includes("/branches/")) return { protected: protectedBranch, commit: { sha: pr.head.sha } };
    if (path === "/graphql") return { data: { createCommitOnBranch: { commit: { oid: "new" } } } };
    if (path.includes("/comments?")) return [];
    if (!path.endsWith("/comments")) assert.fail(path);
  };
  await publish(current, pr, result, client, "agent[bot]", "https://example.org/run");
  return calls;
}

test("only an unchanged, writable, same-repo PR head receives a compare-and-swap commit", async () => {
  const calls = await run(event);
  assert.deepEqual(calls.map(c => c.path), ["/graphql", "/repos/TensorBlock/awesome-ai-agents/issues/7/comments"]);
  assert.equal(calls[0].body.variables.input.expectedHeadOid, event.head.sha);
  assert.equal(calls[0].body.variables.input.branch.branchName, "listing");
  assert.deepEqual(await run(event, { current: { ...event, state: "closed" } }), []);
  assert.deepEqual(await run(event, { current: { ...event, head: { ...event.head, sha: "c".repeat(40) } } }), []);
  for (const status of ["listed", "invalid", "outdated"]) {
    const messages = await run(event, { result: { status } });
    assert.equal(messages.length, 1);
    assert.match(messages[0].path, /comments$/);
  }
});

test("fork, default and protected branches get patch instructions only", async () => {
  for (const calls of [await run({ ...event, head: { ...event.head, repo: { id: 2 } } }),
    await run({ ...event, head: { ...event.head, ref: "main" } }), await run(event, { protectedBranch: true })]) {
    assert.equal(calls.length, 1);
    assert.match(calls[0].path, /comments$/);
    assert.match(calls[0].body.body, /git apply --index agent.patch/);
  }
});
