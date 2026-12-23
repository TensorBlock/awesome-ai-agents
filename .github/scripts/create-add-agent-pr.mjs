import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { idFromUrl } from "../../packages/catalog-builder/src/buildCatalog.mjs";

const headings = ["GitHub repository", "What can the Agent do?", "Category",
  "Official quickstart or usage documentation", "Required host, if applicable",
  "Your relationship to the project", "Before submitting"];
const marker = "<!-- add-agent-submission -->";
const readJson = path => JSON.parse(readFileSync(path, "utf8"));

export function repositoryUrl(value) {
  const match = value.match(/^https:\/\/github\.com\/([A-Za-z0-9][A-Za-z0-9-]*)\/([A-Za-z0-9_.-]+)\/?$/);
  if (!match) throw new Error("Use a GitHub repository URL: https://github.com/owner/repo.");
  const repo = match[2].replace(/\.git$/i, "");
  if (!repo || repo === "." || repo === "..") throw new Error("Invalid repository name.");
  return `https://github.com/${match[1]}/${repo}`;
}

export function parseSubmission(body, categories) {
  const normalized = body.replace(/\r\n/g, "\n").trim();
  const sections = [...normalized.matchAll(/^### (.+)\n/gm)];
  if (sections.length !== headings.length || sections[0]?.index !== 0 ||
      sections.some((section, index) => section[1] !== headings[index])) {
    throw new Error("Please submit the current Add Agent form without changing its headings.");
  }
  const values = sections.map((section, index) => normalized.slice(
    section.index + section[0].length, sections[index + 1]?.index ?? normalized.length).trim());
  const [repository, description, categoryName, quickstart, host, relationship, checks] = values;
  validateDescription(description);
  const category = categories.find(item => item.name === categoryName);
  if (!category) throw new Error("Choose a category from the Add Agent form.");
  let docs;
  try { docs = new URL(quickstart); } catch { /* Report the form field, not its contents. */ }
  if (!docs || !["http:", "https:"].includes(docs.protocol) || docs.username || docs.password ||
      quickstart.length > 2048 || /\s/.test(quickstart)) {
    throw new Error("Provide an official HTTP or HTTPS quickstart URL.");
  }
  const requiredHost = !host || host === "_No response_" ? null : host;
  if (requiredHost && (requiredHost.length > 160 || /[\x00-\x1f\x7f`#@]/.test(requiredHost))) {
    throw new Error("Use one host line of at most 160 characters, without backticks, mentions or issue references.");
  }
  if (!relationship || relationship === "_No response_" ||
      checks !== "- [X] I searched the directory for this repository and its previous names." &&
      checks !== "- [x] I searched the directory for this repository and its previous names.") {
    throw new Error("Disclose your relationship and confirm the duplicate check.");
  }
  return { url: repositoryUrl(repository), description, category,
    quickstart: docs.href.replace(/[<>`]/g, character => encodeURIComponent(character)), host: requiredHost };
}

export function validateDescription(description) {
  if (!description.trim() || description === "_No response_" || description.length > 360 || /[\x00-\x1f\x7f]/.test(description)) {
    throw new Error("Use one plain-text description line of at most 360 characters.");
  }
  if (/[<>\[\]`@\\]|:\/\/|www\./i.test(description)) {
    throw new Error("Keep the description plain text without links, mentions, HTML or code markup.");
  }
}

export function planEntry(submission, repo, ids, catalog) {
  if (!Number.isSafeInteger(repo.id) || repo.id < 1 || repo.private || repo.archived || repo.disabled || repo.visibility !== "public") {
    throw new Error("The repository must be public, enabled and not archived.");
  }
  if (typeof repo.html_url !== "string" || typeof repo.full_name !== "string") throw new Error("GitHub repository identity is incomplete.");
  const url = repositoryUrl(repo.html_url);
  if (url.slice("https://github.com/".length) !== repo.full_name) throw new Error("GitHub repository identity is inconsistent.");
  const known = ids.find(item => item.repositoryId === repo.id);
  if (known) return { existing: catalog.some(entry => entry.id === known.id) ? "listed" : "historical" };
  if (ids.some(item => item.url.toLowerCase() === url.toLowerCase() ||
      item.aliases?.includes(url.slice(19).toLowerCase()))) throw new Error("This repository name has a previous identity; a maintainer must review it.");
  const id = idFromUrl(url);
  if (ids.some(item => item.id === id)) throw new Error("The stable ID already exists; a maintainer must review it.");
  return { id, url, file: `docs/${submission.category.file}`,
    row: `- [${repo.full_name}](${url}): ${submission.description}`,
    identity: { id, repositoryId: repo.id, url,
      aliases: [...new Set([url, submission.url].map(value => value.slice(19).toLowerCase()))] } };
}

export async function processIssue({ api, number, repository, prepare, botLogin, catalogSha, lookupEntry = () => null }) {
  if (!botLogin || !/^[a-z0-9-]+\[bot\]$/.test(botLogin)) throw new Error("Missing or invalid App bot identity.");
  if (!/^[1-9]\d*$/.test(String(number))) throw new Error("Invalid issue number.");
  const root = `/repos/${repository}`;
  const issue = await api("GET", `${root}/issues/${number}`);
  if (issue.pull_request || !issue.title.startsWith("Add Agent:")) return "skipped";
  const branch = `agents/add-issue-${number}`;
  const comment = message => updateStatus(api, root, number, botLogin, marker, message);
  const prs = await api("GET", `${root}/pulls?state=all&head=${repository.split("/")[0]}:${branch}&per_page=100`);
  const existingPr = prs.find(pr => pr.head?.ref === branch && pr.head?.repo?.full_name === repository);
  // Closing an issue alone is not evidence of inclusion. Use the merged PR and trusted catalog, not the editable issue body.
  if (existingPr?.merged_at) {
    if (existingPr.base?.ref !== "main" || existingPr.user?.login !== botLogin) return "skipped";
    const files = await api("GET", `${root}/pulls/${existingPr.number}/files?per_page=100`);
    const addedProfiles = files.filter(file => file.status === "added" && /^data\/profiles\/[a-z0-9-]+\.json$/.test(file.filename));
    if (addedProfiles.length !== 1) return "skipped";
    const id = addedProfiles[0].filename.slice("data/profiles/".length, -".json".length);
    const entry = await lookupEntry(id);
    if (!entry) return "skipped";
    // Pin the line number to the checkout that supplied it, not a moving branch.
    if (!/^[0-9a-f]{40}$/.test(catalogSha)) throw new Error("Missing catalog commit.");
    const listing = `https://github.com/${repository}/blob/${catalogSha}/${entry.source.docsPath}?plain=1#L${entry.source.line}`;
    await comment(`Thanks for contributing! [PR #${existingPr.number}](${existingPr.html_url}) has merged. [View listing snapshot](${listing}).`);
    return "merged";
  }
  if (issue.state !== "open") return "skipped";
  if (existingPr) {
    await comment(existingPr.state === "closed" ? `Submission PR: ${existingPr.html_url} was closed without merging. Discuss next steps on that PR; editing this issue does not create a replacement.` :
      `Submission PR: ${existingPr.html_url}. For corrections, comment on that PR so a maintainer can update it. Editing this issue does not overwrite the PR.`);
    return "existing-pr";
  }
  let prepared;
  try { prepared = await prepare(issue.body ?? "", api); }
  catch (error) {
    // Only validation messages are public. Unexpected API/build errors stay in Actions.
    if (!error.submissionError) throw error;
    await comment(`${error.message} Edit this issue to retry; no new issue is needed.`);
    return "needs-input";
  }
  if (prepared.existing) {
    await comment(prepared.existing === "listed" ? `This GitHub repository is already listed. [Improve metadata](https://github.com/${repository}/issues/new?template=improve-metadata.yml) for usage, host or license details; [report an entry problem](https://github.com/${repository}/issues/new?template=report-broken-entry.yml) for links, duplicates, categories or descriptions. Maintainers review both.` :
      "This repository has a historical identity. A maintainer must review it before restoring an entry; no new ID was created.");
    return prepared.existing;
  }
  try {
    await api("GET", `${root}/git/ref/heads/${branch}`);
    await comment(`A prepared branch already exists: https://github.com/${repository}/compare/main...${branch}. A maintainer can inspect it and open the PR; the bot will not overwrite it.`);
    return "existing-branch";
  } catch (error) { if (error.status !== 404) throw error; }
  // All files come from the trusted checkout and its generated output.
  const base = await api("GET", `${root}/git/commits/${prepared.baseSha}`);
  const tree = [];
  for (const file of prepared.files) {
    const blob = await api("POST", `${root}/git/blobs`, { content: file.content, encoding: "utf-8" });
    tree.push({ path: file.path, mode: "100644", type: "blob", sha: blob.sha });
  }
  const newTree = await api("POST", `${root}/git/trees`, { base_tree: base.tree.sha, tree });
  const commit = await api("POST", `${root}/git/commits`, {
    message: `Add Agent submission #${number}`, tree: newTree.sha, parents: [prepared.baseSha],
  });
  await api("POST", `${root}/git/refs`, { ref: `refs/heads/${branch}`, sha: commit.sha });
  let pr;
  try {
    pr = await api("POST", `${root}/pulls`, { title: `Add ${prepared.fullName}`, head: branch, base: "main", draft: true,
      body: `Closes #${number}\n\nPrepared from the Add Agent form. Human review is required.\n\n` +
        `Contributor-provided context (not yet verified):\n` +
        `- Usage documentation: <${prepared.quickstart}>\n` +
        `- Required host: ${prepared.host ? "`" + prepared.host + "`" : "Not supplied"}\n\n` +
        `- Verify scope, implementation, official usage documentation and category.\n` +
        `- Check duplicate/previous identities${prepared.fork ? " and compare this fork with its upstream" : ""}.\n` +
        `- Review the source issue for affiliation. Verify the usage link and host; record supported metadata in a sidecar when confirmed.\n` +
        `- Review the diff, mark ready and merge only after approval and passing PR checks.\n\n` +
        (prepared.previousReview ? "Historical research contains a prior decision for this repository; review data/research/dispositions.json before accepting.\n\n" : "") +
        `No runtime testing or metadata review is asserted by this automation.` });
  } catch (error) {
    if (![403, 422].includes(error.status)) throw error;
    await comment(`The branch is validated, but GitHub could not create the draft PR. A maintainer can inspect https://github.com/${repository}/compare/main...${branch} and check the GitHub App installation and repository permissions.`);
    throw error;
  }
  await comment(`Draft PR: ${pr.html_url}. A maintainer will review it before merging. For corrections, comment on the PR; editing this issue does not overwrite it. Thanks for contributing.`);
  return "created";
}

export async function prepareFiles(body, client) {
  const git = args => execFileSync("git", args, { encoding: "utf8" });
  const categories = readJson("data/categories.json");
  const ids = readJson("data/id-map.json");
  const catalog = readJson("data/catalog.json");
  let submission, plan, repo;
  try { submission = parseSubmission(body, categories); }
  catch (error) { throw Object.assign(error, { submissionError: true }); }
  try { repo = await client("GET", `/repos/${submission.url.slice(19)}`); }
  catch (error) {
    if (error.status === 404) throw Object.assign(new Error("GitHub could not find a public repository at that URL."), { submissionError: true });
    throw error;
  }
  try { plan = planEntry(submission, repo, ids, catalog); }
  catch (error) { throw Object.assign(error, { submissionError: true }); }
  if (plan.existing) return plan;
  if (git(["status", "--porcelain"]).trim()) throw new Error("Expected a clean checkout.");
  const baseSha = git(["rev-parse", "HEAD"]).trim();
  writeFileSync(plan.file, readFileSync(plan.file, "utf8").trimEnd() + "\n" + plan.row + "\n");
  writeFileSync("data/id-map.json", JSON.stringify([...ids, plan.identity], null, 2) + "\n");
  const { GITHUB_TOKEN, ...checkEnv } = process.env;
  execFileSync("npm", ["run", "check"], { stdio: "inherit", env: checkEnv });
  const paths = [...git(["diff", "--name-only", "-z"]).split("\0"),
    ...git(["ls-files", "--others", "--exclude-standard", "-z"]).split("\0")].filter(Boolean);
  const allowed = new Set([plan.file, "data/id-map.json", "data/catalog.json", `data/profiles/${plan.id}.json`, "README.md"]);
  if (paths.length !== allowed.size || paths.some(path => !allowed.has(path))) throw new Error("Unexpected generated file changes.");
  return { baseSha, fullName: repo.full_name, fork: repo.fork, quickstart: submission.quickstart, host: submission.host,
    previousReview: readJson("data/research/dispositions.json").some(item => item.repositoryId === repo.id),
    files: paths.map(path => ({ path, content: readFileSync(path, "utf8") })) };
}

export async function updateStatus(api, root, number, botLogin, marker, message) {
  const body = `${marker}\n${message}`;
  for (let page = 1; ; page++) {
    const comments = await api("GET", `${root}/issues/${number}/comments?per_page=100&page=${page}`);
    const previous = comments.find(item => item.user?.login === botLogin && item.body.startsWith(marker));
    if (previous) {
      if (previous.body !== body) await api("PATCH", `${root}/issues/comments/${previous.id}`, { body });
      return;
    }
    if (comments.length < 100) return api("POST", `${root}/issues/${number}/comments`, { body });
  }
}

export async function api(method, path, body) {
  const response = await fetch(`https://api.github.com${path}`, { method,
    headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, Accept: "application/vnd.github+json", "Content-Type": "application/json" },
    ...(body ? { body: JSON.stringify(body) } : {}) });
  if (!response.ok) throw Object.assign(new Error(`GitHub API ${method} failed (${response.status})`), { status: response.status });
  return response.status === 204 ? null : response.json();
}

async function main() {
  const repository = process.env.GITHUB_REPOSITORY;
  if (repository !== "TensorBlock/awesome-ai-agents") throw new Error("Unexpected target repository.");
  console.log("Submission result:", await processIssue({ api, number: process.env.ISSUE_NUMBER, repository,
    prepare: prepareFiles, botLogin: process.env.BOT_LOGIN,
    catalogSha: execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim(),
    lookupEntry: id => readJson("data/catalog.json").find(entry => entry.id === id) }));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
}
