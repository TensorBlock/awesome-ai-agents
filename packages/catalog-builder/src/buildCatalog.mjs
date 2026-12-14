import { createHash } from "node:crypto";

export function idFromUrl(url) {
  const parsed = new URL(url);
  parsed.hash = "";
  const readable = (parsed.hostname === "github.com" ? "github-" + parsed.pathname.slice(1) : parsed.hostname + parsed.pathname)
    .replace(/\.git$/i, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-+|-+$/g, "").toLowerCase();
  return readable + "-" + createHash("sha256").update(parsed.toString()).digest("hex").slice(0, 8);
}

export function parseCategory(markdown, category, sourcePath) {
  const entries = [];
  for (const [index, line] of markdown.split(/\r?\n/).entries()) {
    const match = line.match(/^- \[([^\]]+)\]\((https:\/\/github\.com\/[^)]+)\): (.+)$/);
    if (!match) continue;
    entries.push({ name: match[1], url: match[2], description: match[3], category: category.name,
      kind: category.kind, source: { docsPath: sourcePath, line: index + 1 } });
  }
  return entries;
}

export function buildCatalog(pages, categories, sidecars, idMap) {
  const entries = [];
  const seen = new Set();
  const seenIds = new Set();
  const seenRepositories = new Set();
  const consumedSidecars = new Set();
  for (const category of categories) {
    const sourcePath = "docs/" + category.file;
    if (!pages.has(sourcePath)) throw new Error("Missing category page: " + sourcePath);
    const markdown = pages.get(sourcePath);
    const invalid = markdown.split(/\r?\n/).filter(line => line.startsWith("- [") && !/^- \[[^\]]+\]\(https:\/\/github\.com\/[^)]+\): .+$/.test(line));
    if (invalid.length) throw new Error("Invalid entry format: " + sourcePath);
    for (const parsed of parseCategory(markdown, category, sourcePath)) {
      const canonical = parsed.url.replace(/\/$/, "").toLowerCase();
      if (seen.has(canonical)) throw new Error("Duplicate primary URL: " + parsed.url);
      seen.add(canonical);
      const identity = idMap.find(item => item.url.toLowerCase() === canonical);
      if (!identity) throw new Error("Missing stable ID mapping: " + parsed.url + ". A maintainer must register the GitHub repository ID in data/id-map.json, or use the Add Agent issue form.");
      if (!Number.isSafeInteger(identity.repositoryId) || identity.repositoryId < 1) {
        throw new Error("Invalid repository identity: " + parsed.url);
      }
      if (seenRepositories.has(identity.repositoryId)) throw new Error("Duplicate repository database ID: " + identity.repositoryId);
      seenRepositories.add(identity.repositoryId);
      if (seenIds.has(identity.id)) throw new Error("Duplicate stable ID: " + identity.id);
      seenIds.add(identity.id);
      const sidecar = sidecars.get(identity.id) ?? {};
      if (["description", "category", "name", "kind", "source"].some(key => key in sidecar) ||
          sidecar.links?.primary || sidecar.links?.repo) {
        throw new Error("Sidecar duplicates Markdown-owned fields: " + identity.id);
      }
      if (sidecars.has(identity.id)) consumedSidecars.add(identity.id);
      if (sidecar.repository?.databaseId && identity.repositoryId !== sidecar.repository.databaseId) {
        throw new Error("Repository identity mismatch: " + identity.id);
      }
      if (sidecar.id && sidecar.id !== identity.id) throw new Error("Sidecar ID mismatch: " + identity.id);
      entries.push({ id: identity.id, name: parsed.name, description: parsed.description,
        category: parsed.category, kind: parsed.kind, source: parsed.source,
        links: { primary: parsed.url, repo: parsed.url, ...(sidecar.links ?? {}) },
        ...(!sidecar.repository ? { repository: { databaseId: identity.repositoryId } } : {}),
        ...Object.fromEntries(Object.entries(sidecar).filter(([key]) => !["$schema", "id", "links"].includes(key))) });
    }
  }
  for (const id of sidecars.keys()) if (!consumedSidecars.has(id)) throw new Error("Orphan metadata sidecar: " + id);
  return entries;
}
