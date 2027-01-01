import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { idFromUrl, parseCategory } from "../../packages/catalog-builder/src/buildCatalog.mjs";
import { planEntry, repositoryUrl, validateDescription } from "./create-add-agent-pr.mjs";

const repository = "TensorBlock/awesome-ai-agents";
const root = "/repos/" + repository;
const categories = JSON.parse(readFileSync("data/categories.json"));

export function submission(pr, files) {
  if (pr.head.repo?.full_name !== repository || ["main", pr.head.repo.default_branch].includes(pr.head.ref) ||
      files.length !== pr.changed_files || files.some(f => f.previous_filename)) return;
  const docs = files.filter(f => f.filename.startsWith("docs/"));
  const file = docs[0];
  if (docs.length !== 1 || file.additions !== 1 || file.deletions || file.status !== "modified") return;
  const category = categories.find(c => file.filename === "docs/" + c.file);
  const line = file.patch?.split("\n").find(l => l.startsWith("+- ["));
  if (!category || !line) return;
  const [row] = parseCategory(line.slice(1), category, file.filename);
  if (!row || row.name !== row.url.slice(19)) return;
  try { if (repositoryUrl(row.url) !== row.url) return; } catch { return; }
  const id = idFromUrl(row.url);
  const allowed = new Set([file.filename, "README.md", "data/catalog.json", "data/id-map.json",
    "data/profiles/" + id + ".json"]);
  const sidecar = "data/agent-metadata/" + id + ".json";
  if (files.some(f => f.filename === sidecar && f.status === "added")) allowed.add(sidecar);
  if (files.every(f => allowed.has(f.filename) && ["added", "modified"].includes(f.status))) return row;
}

export function checkFix(d) {
  validateDescription(d.description);
  if (!categories.some(c => c.file === d.category) || !Number.isSafeInteger(d.repository_id) ||
      d.repository_id < 1 || !/^https:\/\/github\.com\/[\w-]+\/[\w.-]+\/blob\/[a-f0-9]{40}\/[\w./-]+(?:#L\d+(?:-L\d+)?)?$/.test(d.evidence) ||
      d.evidence.includes("/../")) throw new Error("Invalid listing correction");
}

export function correction(row, d, repo, ids, catalog, submitted) {
  checkFix(d);
  if (d.repository_id !== repo.id || !d.evidence.startsWith(repo.html_url + "/blob/") ||
      (submitted && submitted.repositoryId !== repo.id)) throw new Error("Repository identity changed");
  const plan = planEntry({ ...row, category: { file: d.category } }, repo, ids, catalog);
  if (plan.existing === "listed") throw new Error("Already listed");
  const known = ids.find(i => i.repositoryId === repo.id);
  const id = known?.id ?? idFromUrl(row.url);
  if ((submitted && submitted.id !== id) || (known && known.url !== repo.html_url) ||
      ids.some(i => i.id !== known?.id && (i.id === id || i.aliases?.includes(row.name.toLowerCase())))) {
    throw new Error("Conflicting stable ID");
  }
  return { id, identity: known ? null : { ...plan.identity, id },
    line: "- [" + repo.full_name + "](" + repo.html_url + "): " + d.description };
}

export async function fixListing(pr, d, read, token) {
  checkFix(d);
  if (!token) throw new Error("Missing push credentials");
  const path = root + "/pulls/" + d.number;
  const files = await read("GET", path + "/files?per_page=100");
  const row = submission(pr, files);
  if (!row) throw new Error("Not a single editable listing");
  const repo = await read("GET", "/repos/" + row.name);
  const [, revision, source] = d.evidence.match(/\/blob\/([a-f0-9]{40})\/([^#]+)/);
  const evidence = await read("GET", "/repos/" + row.name + "/contents/" + source + "?ref=" + revision);
  if (evidence.type !== "file") throw new Error("Missing evidence");

  const env = { PATH: process.env.PATH, HOME: process.env.HOME };
  const git = (...args) => execFileSync("git", args, { env, encoding: "utf8", maxBuffer: 16 * 1024 * 1024 }).trim();
  // Read the submitted identity as data. Only main is checked out or executed.
  git("fetch", "--no-tags", "origin", "refs/pull/" + d.number + "/head");
  if (git("rev-parse", "FETCH_HEAD") !== d.sha) throw new Error("PR changed");
  const submitted = JSON.parse(git("show", d.sha + ":data/id-map.json")).find(i => i.url === row.url);
  if (!submitted && files.some(f => f.filename === "data/id-map.json")) throw new Error("Missing submitted ID");
  git("fetch", "--no-tags", "origin", "refs/heads/main");
  const base = git("rev-parse", "FETCH_HEAD");
  const dir = mkdtempSync(resolve(".review-"));
  git("worktree", "add", "--detach", dir, base);
  try {
    const load = name => JSON.parse(readFileSync(resolve(dir, name)));
    const ids = load("data/id-map.json");
    const { id, identity, line } = correction(row, d, repo, ids, load("data/catalog.json"), submitted);
    const doc = "docs/" + d.category;
    const page = resolve(dir, doc);
    writeFileSync(page, readFileSync(page, "utf8").trimEnd() + "\n" + line + "\n");
    if (identity) writeFileSync(resolve(dir, "data/id-map.json"), JSON.stringify([...ids, identity], null, 2) + "\n");
    const sidecar = "data/agent-metadata/" + id + ".json";
    if (files.some(f => f.filename === sidecar)) {
      const contents = git("show", d.sha + ":" + sidecar);
      const data = JSON.parse(contents);
      if (data.id !== id || data.repository?.databaseId !== repo.id) throw new Error("Metadata identity mismatch");
      writeFileSync(resolve(dir, sidecar), contents + "\n", { flag: "wx" });
      git("-C", dir, "add", "--", sidecar);
    }
    execFileSync("npm", ["run", "check"], { cwd: dir, env, stdio: "inherit" });
    git("-C", dir, "add", "--", doc, "README.md", "data/id-map.json", "data/catalog.json", "data/profiles/" + id + ".json");
    const tree = git("-C", dir, "write-tree");
    if (tree === git("rev-parse", d.sha + "^{tree}")) throw new Error("No correction needed");
    const current = await read("GET", path);
    const branch = await read("GET", root + "/branches/" + encodeURIComponent(pr.head.ref));
    if (branch.protected !== false || branch.commit.sha !== d.sha || current.state !== "open" ||
        current.draft || current.locked || current.base.ref !== "main" || current.head.ref !== pr.head.ref ||
        current.head.sha !== d.sha || current.updated_at !== d.updated_at) throw new Error("PR changed or protected");
    // Keep the original commits and include main as a parent when resolving conflicts.
    const parents = git("merge-base", base, d.sha) === base ? ["-p", d.sha] : ["-p", d.sha, "-p", base];
    const sha = git("-c", "user.name=github-actions[bot]", "-c", "user.email=41898282+github-actions[bot]@users.noreply.github.com",
      "commit-tree", tree, ...parents, "-m", "Correct listing for " + repo.full_name, "-m", d.evidence);
    const auth = { GIT_CONFIG_COUNT: "1", GIT_CONFIG_KEY_0: "http.https://github.com/.extraheader",
      GIT_CONFIG_VALUE_0: "AUTHORIZATION: basic " + Buffer.from("x-access-token:" + token).toString("base64") };
    execFileSync("git", ["push", "origin", sha + ":refs/heads/" + pr.head.ref], { env: { ...env, ...auth } });
    return { sha, base };
  } finally {
    git("worktree", "remove", "--force", dir);
  }
}
