import assert from "node:assert/strict";
import test from "node:test";
import { sendFeedback } from "../close-feedback.mjs";

const repository = { full_name: "TensorBlock/awesome-ai-agents" };
const bot = "tensorblock-mcp-automation[bot]";
const user = { type: "User", login: "author" };
const issue = { repository, action: "closed", issue: { number: 10 } };
const pr = { repository, action: "closed", pull_request: {
  user, base: { ref: "main" }, number: 12, merged: true,
  head: { repo: repository, ref: "agents/add-issue-10" },
} };

function thread(number, target = { user, state: "closed" }) {
  const path = "/repos/" + repository.full_name + "/issues/" + number;
  const comments = [];
  const writes = [];
  async function api(method, url, body) {
    if (method === "GET" && url === path) return target;
    if (method === "GET" && url.startsWith(path + "/comments?")) return comments;
    writes.push(method);
    if (method === "POST" && url === path + "/comments")
      return comments.push({ id: 42, user: { login: bot }, ...body });
    if (method === "PATCH" && url === "/repos/" + repository.full_name + "/issues/comments/42")
      return Object.assign(comments.find(c => c.id === 42), body);
    assert.fail(method + " " + url);
  }
  return { comments, writes, send: event => sendFeedback(event, api, bot) };
}

test("direct PRs get one offer, with an accurate merge outcome even after reopening", async () => {
  const { comments, writes, send } = thread(12);
  const closed = { ...pr, pull_request: { ...pr.pull_request, merged: false } };
  await send(closed);
  assert.match(comments[0].body, /closed without merging/);
  await send(pr);
  await send(pr);
  assert.deepEqual(writes, ["POST", "PATCH"]);
  assert.match(comments[0].body, /We merged your PR/);
  assert.match(comments[0].body, /star Awesome AI Agents.*github.com\/TensorBlock\/awesome-ai-agents/);
  assert.match(comments[0].body, /run your agent as a service.*lgr.tensorblock.co.*X50.*\$5/);
});

test("only the original App comment counts; a closed issue does not imply acceptance", async () => {
  const { comments, writes, send } = thread(10);
  comments.push({ user, body: "<!-- awesome-ai-agents:contributor-thanks -->" });
  await send(issue);
  await send(issue);
  assert.deepEqual(writes, ["POST"]);
  assert.doesNotMatch(comments[1].body, /merged|accepted/);
});

test("an App PR and its source issue share one offer in either event order", async () => {
  const submission = { ...pr, pull_request: { ...pr.pull_request, user: { type: "Bot", login: bot } } };
  for (const order of [[issue, submission], [submission, issue]]) {
    const { comments, send } = thread(10);
    for (const event of order) await send(event);
    assert.equal(comments.length, 1);
    assert.match(comments[0].body, /merged #12/);
  }
});

test("skip bot, locked, reopened and unrelated events", async () => {
  for (const target of [{ user: { type: "Bot" } }, { user, locked: true }, { user, state: "open" }]) {
    const { writes, send } = thread(10, { state: "closed", ...target });
    await send(issue);
    assert.deepEqual(writes, []);
  }
  const unexpected = () => assert.fail("Unexpected API request");
  await sendFeedback({ ...issue, action: "edited" }, unexpected, bot);
  await sendFeedback({ ...pr, pull_request: { ...pr.pull_request, user: { type: "Bot", login: "other[bot]" } } }, unexpected, bot);
});
