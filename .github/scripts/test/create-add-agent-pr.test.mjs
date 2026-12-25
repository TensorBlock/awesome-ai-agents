import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { parseSubmission, repositoryUrl, planEntry, processIssue } from "../create-add-agent-pr.mjs";

const categories = [{ name: "Coding", kind: "agent", file: "coding.md" }];
const body = [
  ["GitHub repository", "https://github.com/old/name"],
  ["What can the Agent do?", "Writes code."], ["Category", "Coding"],
  ["Official quickstart or usage documentation", "https://example.org/docs"],
  ["Required host, if applicable", "_No response_"],
  ["Your relationship to the project", "Maintainer"],
  ["Before submitting", "- [X] I searched the directory for this repository and its previous names."],
].map(([heading, value]) => `### ${heading}\n\n${value}`).join("\n\n");
const repo = { id: 123, full_name: "new/name", html_url: "https://github.com/new/name", visibility: "public", fork: true };

test("canonical GitHub identity retains rename alias and derives category type", () => {
  const plan = planEntry(parseSubmission(body, categories), repo, [], []);
  assert.deepEqual(plan.identity.aliases, ["new/name", "old/name"]);
  assert.equal(plan.file, "docs/coding.md");
  assert.match(plan.row, /^- \[new\/name\]/);
  assert.equal(planEntry(parseSubmission(body, categories), repo, [plan.identity], [{ id: plan.id }]).existing, "listed");
  assert.equal(planEntry(parseSubmission(body, categories), repo, [plan.identity], []).existing, "historical");
});
test("form rejects malformed sections, categories, multiline descriptions and unchecked consent", () => {
  for (const invalid of [body + "\n\n### Category\nCoding", body.replace("Coding", "Unknown"),
    body.replace("Writes code.", "First\n- [extra](https://github.com/a/b): Extra."),
    body.replace("[X]", "[ ]"), body.replace("Writes code.", "x".repeat(361))]) {
    assert.throws(() => parseSubmission(invalid, categories));
  }
  for (const description of ["<img>", "[click](https://evil.test)", "@someone", "`code`", "See www.evil.test", "See https://evil.test"]) {
    assert.throws(() => parseSubmission(body.replace("Writes code.", description), categories), /plain text/);
  }
  assert.equal(parseSubmission(body.replace("Writes code.", "Runs snake_case tools & C++."), categories).description, "Runs snake_case tools & C++.");
});
test("repository input cannot escape GitHub repo paths", () => {
  for (const invalid of ["https://evil.test/a/b", "https://github.com/a/..", "https://github.com/a/b/issues", "https://github.com/a/b?x=y", "https://github.com@evil.test/a/b"]) {
    assert.throws(() => repositoryUrl(invalid));
  }
  assert.equal(repositoryUrl("https://github.com/a/b.git/"), "https://github.com/a/b");
  for (const changed of [{ private: true }, { archived: true }, { disabled: true }, { visibility: "internal" }]) {
    assert.throws(() => planEntry(parseSubmission(body, categories), { ...repo, ...changed }, [], []));
  }
});
test("review context keeps URLs and hosts from injecting PR Markdown", () => {
  const parsed = parseSubmission(body, categories);
  assert.equal(parsed.quickstart, "https://example.org/docs");
  assert.equal(parsed.host, null);
  for (const url of ["javascript:alert(1)", "https://user:pass@example.org", "https://example.org/\nFixes #9", "https://example.org/a b"]) {
    assert.throws(() => parseSubmission(body.replace("https://example.org/docs", url), categories), /quickstart URL/);
  }
  for (const host of ["Codex\nCloses #9", "Codex closes #9", "@someone", "`", "x".repeat(161)]) {
    assert.throws(() => parseSubmission(body.replace("_No response_", host), categories), /host line/);
  }
  const escaped = parseSubmission(body.replace("https://example.org/docs", "https://example.org/?q=`x`"), categories);
  assert.ok(!/[<>`]/.test(escaped.quickstart));
  assert.equal(escaped.quickstart, "https://example.org/?q=%60x%60");
  assert.equal(parseSubmission(body.replace("_No response_", "Codex, Claude Code"), categories).host, "Codex, Claude Code");
});
test("form categories stay synchronized with trusted category data", () => {
  const form = readFileSync(".github/ISSUE_TEMPLATE/add-agent.yml", "utf8");
  const options = JSON.parse(form.match(/options: (\["Coding[^\n]+\])/)[1]);
  assert.deepEqual(options, JSON.parse(readFileSync("data/categories.json", "utf8")).map(item => item.name));
});

function fixture({ existing = false, branch = false, blocked = false, closed = false } = {}) {
  const botLogin = "tensorblock-mcp-automation[bot]";
  const calls = [];
  const prRecord = { number: 2, state: "open", user: { login: botLogin }, base: { ref: "main" },
    html_url: "https://github.com/test/repo/pull/2", head: { ref: "agents/add-issue-1", repo: { full_name: "test/repo" } } };
  const prs = existing ? [prRecord] : [];
  const comments = [];
  const files = [{ status: "added", filename: "data/profiles/github-new-name-12345678.json" }];
  const api = async (method, path, payload) => {
    calls.push({ method, path, payload });
    if (path.endsWith("/issues/1")) return { title: "Add Agent: example", body, state: closed ? "closed" : "open" };
    if (path.includes("/pulls?")) return prs;
    if (path.includes("/pulls/2/files?")) return files;
    if (path.includes("/comments?")) return comments;
    if (path.includes("/issues/comments/")) { comments.find(comment => comment.id === Number(path.split("/").at(-1))).body = payload.body; return {}; }
    if (path.endsWith("/comments")) { comments.push({ id: comments.length + 4, body: payload.body, user: { login: botLogin } }); return {}; }
    if (path.includes("/git/ref/")) { if (branch) return {}; throw Object.assign(new Error("missing"), { status: 404 }); }
    if (path.endsWith("/git/commits/base")) return { tree: { sha: "tree" } };
    if (path.endsWith("/git/refs")) { branch = true; return {}; }
    if (path.endsWith("/pulls")) {
      if (blocked) throw Object.assign(new Error("blocked"), { status: 403 });
      prs.push(prRecord); return prRecord;
    }
    return { sha: "sha" };
  };
  const prepare = async () => ({ baseSha: "base", fullName: "new/name", fork: true, previousReview: true,
    quickstart: "https://example.org/docs", host: "Codex, Claude Code",
    files: [{ path: "docs/coding.md", content: "listing" }] });
  const lookupEntry = id => id === "github-new-name-12345678" ? { id, source: { docsPath: "docs/coding.md", line: 12 } } : null;
  return { args: { api, number: 1, repository: "test/repo", prepare, botLogin, lookupEntry, catalogSha: "a".repeat(40) }, calls, comments, prRecord, files };
}
test("issue opens a PR ready for review, preserves human review, and repeated events do not recreate it", async () => {
  const { args, calls, comments } = fixture();
  assert.equal(await processIssue(args), "created");
  assert.match(comments[0].body, /ready for maintainer review/);
  assert.equal(await processIssue(args), "existing-pr");
  assert.equal(await processIssue(args), "existing-pr");
  const creates = calls.filter(call => call.path.endsWith("/pulls"));
  assert.equal(creates.length, 1);
  assert.equal(creates[0].payload.draft, false);
  assert.match(creates[0].payload.body, /Closes #1/);
  assert.match(creates[0].payload.body, /compare this fork/);
  assert.match(creates[0].payload.body, /Historical research/);
  assert.match(creates[0].payload.body, /Contributor-provided context \(not yet verified\)/);
  assert.match(creates[0].payload.body, /Usage documentation: <https:\/\/example.org\/docs>/);
  assert.match(creates[0].payload.body, /Required host: `Codex, Claude Code`/);
  assert.equal(calls.filter(call => call.path.endsWith("/comments")).length, 1);
  assert.ok(!calls.some(call => /\/merge|\/reviews/.test(call.path)));
});
test("existing branches and closed issues are not overwritten", async () => {
  for (const [options, result] of [[{ branch: true }, "existing-branch"], [{ closed: true }, "skipped"]]) {
    const { args, calls } = fixture(options);
    assert.equal(await processIssue(args), result);
    assert.ok(!calls.some(call => call.method === "POST" && call.path.includes("/git/")));
  }
});
test("validation errors comment without publishing; unexpected errors are not exposed", async () => {
  const { args, calls, comments } = fixture();
  args.prepare = async () => { throw Object.assign(new Error("Choose a category."), { submissionError: true }); };
  assert.equal(await processIssue(args), "needs-input");
  assert.match(comments[0].body, /Choose a category/);
  assert.match(comments[0].body, /Edit this issue to retry/);
  assert.ok(!calls.some(call => call.path.includes("/git/")));
  args.prepare = async () => { throw new Error("private internal error"); };
  await assert.rejects(processIssue(args), /private internal/);
  assert.ok(!comments[0].body.includes("private internal"));
});
test("duplicates route to both correction forms without creating a PR", async () => {
  const { args, calls, comments } = fixture();
  args.prepare = async () => ({ existing: "listed" });
  assert.equal(await processIssue(args), "listed");
  assert.match(comments[0].body, /template=improve-metadata.yml/);
  assert.match(comments[0].body, /template=report-broken-entry.yml/);
  assert.ok(!calls.some(call => call.method === "POST" && call.path.includes("/git/")));
});
test("blocked PR permissions leave a compare link and retries preserve the branch", async () => {
  const { args, comments } = fixture({ blocked: true });
  await assert.rejects(processIssue(args), /blocked/);
  assert.match(comments[0].body, /compare\/main\.\.\.agents\/add-issue-1/);
  assert.equal(await processIssue(args), "existing-branch");
});

test("App status comments are reused without modifying another author's marker", async () => {
  const { args, calls, comments } = fixture();
  const foreign = "<!-- add-agent-submission -->\nDo not change this comment.";
  comments.push({ id: 1, body: foreign, user: { login: "github-actions[bot]" } });
  comments.push({ id: 2, body: foreign, user: { login: "contributor" } });
  assert.equal(await processIssue(args), "created");
  assert.equal(await processIssue(args), "existing-pr");
  assert.equal(comments.length, 3);
  assert.equal(comments[0].body, foreign);
  assert.equal(comments[1].body, foreign);
  assert.equal(comments[2].user.login, args.botLogin);
  assert.ok(calls.filter(call => call.method === "PATCH").every(call => call.path.endsWith(`/comments/${comments[2].id}`)));
});

test("missing App identity fails before any API request", async () => {
  const { args, calls } = fixture();
  delete args.botLogin;
  await assert.rejects(processIssue(args), /App bot identity/);
  assert.equal(calls.length, 0);
});

test("merged feedback reuses the bot comment and links the catalog entry without parsing the issue", async () => {
  const { args, calls, comments, prRecord } = fixture({ existing: true, closed: true });
  prRecord.state = "closed";
  prRecord.merged_at = "2026-12-11T17:25:05Z";
  args.prepare = async () => { throw new Error("Closed issues must not prepare files"); };
  comments.push({ id: 4, body: "<!-- add-agent-submission -->\nSubmission PR", user: { login: args.botLogin } });
  assert.equal(await processIssue(args), "merged");
  assert.equal(await processIssue(args), "merged");
  assert.equal(comments.length, 1);
  assert.match(comments[0].body, /has merged/);
  assert.ok(comments[0].body.includes(`/blob/${args.catalogSha}/docs/coding.md?plain=1#L12`));
  assert.equal(calls.filter(call => call.method === "PATCH").length, 1);
  assert.ok(calls.filter(call => call.method !== "GET").every(call => call.path.includes("/issues/comments/")));
});

test("reopened issue retains merged feedback; closed unmerged PR is not awaiting review", async () => {
  const { args, comments, prRecord } = fixture({ existing: true });
  prRecord.state = "closed";
  assert.equal(await processIssue(args), "existing-pr");
  assert.match(comments[0].body, /closed without merging/);
  prRecord.merged_at = "2026-12-11T17:25:05Z";
  assert.equal(await processIssue(args), "merged");
  assert.match(comments[0].body, /has merged/);
});

test("closed issues never claim inclusion without a matching merged bot PR and catalog entry", async () => {
  for (const change of [
    f => { f.prRecord.merged_at = null; },
    f => { f.prRecord.user.login = "contributor"; },
    f => { f.prRecord.base.ref = "staging"; },
    f => { f.prRecord.head.repo.full_name = "fork/repo"; },
    f => { f.prRecord.head.ref = "another-branch"; },
    f => { f.args.lookupEntry = () => null; },
    f => { f.files[0].status = "modified"; },
    f => { f.files.push({ status: "added", filename: "data/profiles/another-id.json" }); },
  ]) {
    const f = fixture({ existing: true, closed: true });
    f.prRecord.merged_at = "2026-12-11T17:25:05Z";
    f.args.prepare = async () => { throw new Error("Must not prepare files"); };
    change(f);
    assert.equal(await processIssue(f.args), "skipped");
    assert.equal(f.comments.length, 0);
    assert.ok(f.calls.every(call => call.method === "GET"));
  }
});

test("reopened issues do not overwrite feedback when merged PR evidence cannot be confirmed", async () => {
  for (const change of [
    f => { f.prRecord.user.login = "contributor"; },
    f => { f.prRecord.base.ref = "staging"; },
    f => { f.args.lookupEntry = () => null; },
    f => { f.files[0].status = "modified"; },
    f => { f.files.push({ status: "added", filename: "data/profiles/another-id.json" }); },
  ]) {
    const f = fixture({ existing: true });
    f.prRecord.state = "closed";
    f.prRecord.merged_at = "2026-12-11T17:25:05Z";
    change(f);
    assert.equal(await processIssue(f.args), "skipped");
    assert.equal(f.comments.length, 0);
    assert.ok(f.calls.every(call => call.method === "GET"));
  }
});
