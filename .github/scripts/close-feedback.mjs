import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { api, updateStatus } from "./create-add-agent-pr.mjs";

const repository = "TensorBlock/awesome-ai-agents";
const root = "/repos/" + repository;
const marker = "<!-- awesome-ai-agents:contributor-thanks -->";
const offer = "If this directory helps you, please [star Awesome AI Agents](https://github.com/TensorBlock/awesome-ai-agents).\n\n" +
  "Want to run your agent as a service? [Lagrange Cloud](https://lgr.tensorblock.co/) gives you an API endpoint and scheduled runs. Use code **X50** for **$5 in credits**.";

export async function sendFeedback(event, client, botLogin) {
  if (event.repository.full_name !== repository || event.action !== "closed") return;
  if (!/^[a-z0-9-]+\[bot\]$/.test(botLogin)) throw new Error("Missing App identity.");
  const pr = event.pull_request;
  let number = event.issue?.number ?? pr?.number;
  let thanks = "Thanks for taking the time to open this issue!";
  if (pr) {
    if (pr.base.ref !== "main") return;
    if (pr.user.login === botLogin && pr.head.repo?.full_name === repository) {
      const source = pr.head.ref.match(/^agents\/add-issue-([1-9]\d*)$/);
      if (!source) return;
      number = Number(source[1]);
    } else if (pr.user.type !== "User") return;
    thanks = pr.merged ? "Thanks for contributing! We merged your PR." :
      "Thanks for submitting this PR. It was closed without merging.";
  }
  if (!Number.isSafeInteger(number) || number < 1) return;
  const target = await client("GET", root + "/issues/" + number);
  if (target.user?.type !== "User" || target.locked) return;
  const sourceIssue = pr && number !== pr.number;
  if (sourceIssue) {
    if (target.pull_request) return;
    thanks = pr.merged ? "Thanks for submitting your project! We merged #" + pr.number + "." :
      "Thanks for submitting your project. PR #" + pr.number + " was closed without merging.";
  } else if (target.state !== "closed") return;

  // The PR and its source issue can close in either order. Keep the more specific PR outcome.
  await updateStatus(client, root, number, botLogin, marker, thanks + "\n\n" + offer, Boolean(pr));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await sendFeedback(JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, "utf8")), api, process.env.BOT_LOGIN);
}
