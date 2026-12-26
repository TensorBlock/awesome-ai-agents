import { execFileSync } from "node:child_process";
import { appendFileSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { parseCategory } from "../../packages/catalog-builder/src/buildCatalog.mjs";
import { api, planEntry, repositoryUrl, updateStatus, validateDescription } from "./create-add-agent-pr.mjs";

const repository = "TensorBlock/awesome-ai-agents";
const root = "/repos/" + repository;
const git = (...args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 });
const read = path => JSON.parse(readFileSync(path, "utf8"));
const save = (path, data) => writeFileSync(path, JSON.stringify(data, null, 2) + "\n");
const sha = /^[0-9a-f]{40}$/;

// The PR tree is data only. Never check it out or load modules from it.
export function directEntry(base, head, categories, run = git) {
  if (!sha.test(base) || !sha.test(head)) throw new Error("Invalid commit.");
  const diff = run("diff", "--no-ext-diff", "--no-textconv", "--no-renames", "--raw", "-z", base, head);
  const [change, path, ...rest] = diff.split("\0");
  const category = categories.find(c => "docs/" + c.file === path);
  if (!category || rest.length !== 1 || !/^:100644 100644 [a-f0-9]+ [a-f0-9]+ M$/.test(change)) return;
  const original = run("show", base + ":" + path).split("\n");
  const contents = run("show", head + ":" + path);
  const lines = contents.split("\n");
  const index = lines.findIndex((line, i) => line !== original[i]);
  if (index < 0 || lines.length !== original.length + 1) return;
  const [added] = lines.splice(index, 1);
  if (lines.join("\n") !== original.join("\n")) return;
  const [row] = parseCategory(added, category, path);
  if (!row) return;
  const url = repositoryUrl(row.url);
  if (url !== row.url || row.name !== url.slice(19)) throw new Error("Use the canonical owner/repository name and URL.");
  validateDescription(row.description);
  return { ...row, category, path, contents };
}

export function directPlan(entry, repo, ids, catalog) {
  const plan = planEntry(entry, repo, ids, catalog);
  if (plan.existing === "listed") return plan;
  if (repo.html_url !== entry.url) throw new Error("Repository renamed. Use the current GitHub URL.");
  if (plan.existing !== "historical") return plan;
  const known = ids.find(item => item.repositoryId === repo.id);
  if (known.url !== entry.url) throw new Error("Historical repository URL changed; maintainer review needed.");
  return { id: known.id };
}

export async function metadata(id, repo, client) {
  const path = "/repos/" + repo.full_name;
  const { sha: commit } = await client("GET", path + "/commits/HEAD");
  if (!sha.test(commit)) throw new Error("Invalid repository revision.");
  const links = {};
  try {
    const file = await client("GET", path + "/readme?ref=" + commit);
    if (file.html_url?.startsWith(repo.html_url + "/blob/" + commit + "/")) links.docs = file.html_url;
  } catch (error) { if (error.status !== 404) throw error; }
  if (repo.homepage && URL.canParse(repo.homepage)) {
    const homepage = new URL(repo.homepage);
    if (["http:", "https:"].includes(homepage.protocol) && !homepage.username && !homepage.password) links.homepage = homepage.href;
  }
  const checkedAt = new Date().toISOString();
  return {
    $schema: "../../schemas/agent-metadata.schema.json", id, links,
    repository: { databaseId: repo.id, defaultBranch: repo.default_branch, commit,
      archived: false, isFork: repo.fork, language: repo.language },
    discovery: { status: "metadata-checked", checkedAt, sources: [{ repository: repo.full_name,
      url: repo.html_url + "/tree/" + commit }], readmeFound: !!links.docs, publicRepository: true },
    review: { classificationMethod: "contributor-submitted", runtimeTested: false, editorialPick: false },
    license: { detectedSpdx: repo.license?.spdx_id ?? null, reviewStatus: "not-manually-reviewed" },
    observed: { stars: repo.stargazers_count, pushedAt: repo.pushed_at, sampledAt: checkedAt },
  };
}

export function allowedPaths(paths, id, catalog, category) {
  const allowed = new Set(["README.md", "data/catalog.json", "data/id-map.json",
    "data/agent-metadata/" + id + ".json", "data/profiles/" + id + ".json"]);
  // An insertion shifts source line numbers of later listings on that page.
  for (const item of catalog) {
    if (item.source.docsPath === category) allowed.add("data/profiles/" + item.id + ".json");
  }
  if (!paths.length || paths.some(path => !allowed.has(path))) throw new Error("Unexpected generated files.");
}

export async function prepare(entry, client) {
  const ids = read("data/id-map.json");
  const catalog = read("data/catalog.json");
  const repo = await client("GET", "/repos/" + entry.url.slice(19));
  let plan;
  try { plan = directPlan(entry, repo, ids, catalog); }
  catch (error) { throw Object.assign(error, { submissionError: true }); }
  if (plan.existing) return plan;
  const sidecar = await metadata(plan.id, repo, client);
  writeFileSync(entry.path, entry.contents);
  if (plan.identity) save("data/id-map.json", [...ids, plan.identity]);
  save("data/agent-metadata/" + plan.id + ".json", sidecar);
  const { GITHUB_TOKEN, ...env } = process.env;
  execFileSync("npm", ["run", "check"], { stdio: "inherit", env });
  git("add", "--", "README.md", "data/catalog.json", "data/id-map.json", "data/agent-metadata", "data/profiles");
  const paths = git("diff", "--cached", "--name-only", "-z").split("\0").filter(Boolean);
  allowedPaths(paths, plan.id, catalog, entry.path);
  const patch = git("diff", "--cached", "--no-color", "--no-ext-diff", "--no-renames", "--", ...paths);
  return { id: plan.id, patch };
}

const feedback = {
  listed: "This repository is already listed. Please check the directory before resubmitting.",
  outdated: "No patch generated. Please sync with main and add just one listing to one category file.",
  invalid: "Check the public GitHub URL, repository identity and single-line description. See the preparation log for details.",
};

export async function publish(pr, event, result, client, botLogin, runUrl) {
  if (pr.state !== "open" || pr.base.ref !== "main" || pr.base.sha !== event.base.sha ||
      pr.head.sha !== event.head.sha || pr.head.ref !== event.head.ref ||
      !pr.head.repo || pr.head.repo.id !== event.head.repo.id) return;
  const comment = message => updateStatus(client, root, pr.number, botLogin, "<!-- direct-agent-submission -->", message);
  if (feedback[result.status]) return comment(feedback[result.status]);
  if (result.status !== "prepared") throw new Error("No validated submission.");
  const branch = pr.head.ref;
  if (pr.head.repo.id === pr.base.repo.id && branch !== "main" && branch !== pr.head.repo.default_branch) {
    const branchInfo = await client("GET", root + "/branches/" + encodeURIComponent(branch));
    if (branchInfo.commit.sha !== pr.head.sha) return;
    if (branchInfo.protected === false) {
      const input = {
        branch: { repositoryNameWithOwner: repository, branchName: branch },
        expectedHeadOid: pr.head.sha, message: { headline: "Generate agent metadata and directory files" },
        fileChanges: { additions: result.files },
      };
      const response = await client("POST", "/graphql", {
        query: "mutation($input: CreateCommitOnBranchInput!) { createCommitOnBranch(input: $input) { commit { oid } } }",
        variables: { input },
      });
      if (!response.data?.createCommitOnBranch?.commit?.oid) throw new Error("Could not update the PR head. Check the prepared patch.");
      return comment("Thanks! The directory files are ready for review.");
    }
  }
  return comment(`Thanks! [Download the directory patch](${runUrl}) for \`${pr.head.sha.slice(0, 10)}\`. ` +
    "On the PR branch, unzip and run `git apply --index agent.patch`, then commit and push. A maintainer can also apply it. No new PR needed.");
}

async function main() {
  const { GITHUB_EVENT_PATH, GITHUB_REPOSITORY, GITHUB_STEP_SUMMARY, GITHUB_OUTPUT, RUNNER_TEMP,
    GITHUB_RUN_ID, BOT_LOGIN } = process.env;
  const { pull_request: pr } = read(GITHUB_EVENT_PATH);
  if (GITHUB_REPOSITORY !== repository || pr.base.repo.full_name !== repository ||
      pr.base.ref !== "main" || pr.user.type !== "User" || !pr.head.repo ||
      git("rev-parse", "HEAD").trim() !== pr.base.sha) return;
  const runUrl = `https://github.com/${repository}/actions/runs/${GITHUB_RUN_ID}/artifacts/${process.env.ARTIFACT_ID}`;
  const summary = text => appendFileSync(GITHUB_STEP_SUMMARY, text + "\n");
  if (process.argv[2] === "prepare") {
    // Fetch objects without credentials or a checkout. Only a one-line diff against this base is eligible.
    git("fetch", "--no-tags", "--depth=1", "origin", "refs/pull/" + pr.number + "/head");
    if (git("rev-parse", "FETCH_HEAD").trim() !== pr.head.sha) return;
    const notify = status => {
      summary(feedback[status]);
      appendFileSync(GITHUB_OUTPUT, "status=" + status + "\n");
    };
    const categories = read("data/categories.json");
    const paths = git("diff", "--no-renames", "--name-only", "-z", pr.base.sha, pr.head.sha).split("\0");
    if (!categories.some(category => paths.includes("docs/" + category.file))) return;
    let entry, result;
    try { entry = directEntry(pr.base.sha, pr.head.sha, categories); }
    catch (error) {
      if (error.code || error.status) throw error;
      console.log(error.message);
      return notify("invalid");
    }
    if (!entry) return notify("outdated");
    try { result = await prepare(entry, api); }
    catch (error) {
      if (!error.submissionError && error.status !== 404) throw error;
      console.log(error.message);
      return notify("invalid");
    }
    if (result.existing) return notify("listed");
    writeFileSync(RUNNER_TEMP + "/agent.patch", result.patch);
    summary(`Patch for \`${pr.head.sha}\`. If the bot cannot push, download the artifact, unzip and run \`git apply --index agent.patch\` on this exact PR head. Commit and push for review.`);
    appendFileSync(GITHUB_OUTPUT, "status=prepared\n");
    return;
  }
  if (process.argv[2] !== "publish" || !BOT_LOGIN) throw new Error("Missing publisher identity.");
  const current = await api("GET", root + "/pulls/" + pr.number);
  const result = { status: process.env.STATUS };
  if (result.status === "prepared" && pr.head.repo.id === pr.base.repo.id) {
    if (git("rev-parse", "FETCH_HEAD").trim() !== pr.head.sha) return;
    const paths = git("diff", "--cached", "--name-only", "-z").split("\0").filter(Boolean);
    const catalog = read("data/catalog.json");
    const entry = directEntry(pr.base.sha, pr.head.sha, read("data/categories.json"));
    if (!entry) throw new Error("Expected one category addition.");
    const added = JSON.parse(git("show", ":data/catalog.json")).find(item => item.links.primary === entry.url);
    if (!added || added.source.docsPath !== entry.path) throw new Error("Patch does not match the submitted listing.");
    allowedPaths(paths, added.id, catalog, entry.path);
    result.files = paths.map(path => ({ path, contents: Buffer.from(git("show", ":" + path)).toString("base64") }));
  }
  await publish(current, pr, result, api, BOT_LOGIN, runUrl);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
}
