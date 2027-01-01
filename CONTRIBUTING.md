# Contributing

## Add a project

Use the [Add Agent form](https://github.com/TensorBlock/awesome-ai-agents/issues/new?template=add-agent.yml). No pull request is required.

1. Search the [directory](README.md#browse-by-category) for the repository and any previous names.
2. Choose one category and describe what the project does in one short English sentence.
3. Link to the GitHub repository and official usage documentation. Include any required host and disclose your affiliation. Self-submissions are welcome.

The bot checks for duplicates and opens a PR ready for review. If validation fails, edit the same issue to retry. Once a PR exists, post corrections on that PR. The reviewer can fix verified wording, categories, renames and generated-file conflicts on the original branch, then merge after the new commit passes CI. If evidence is missing, it can ask for clarification or close an invalid submission.

### Prefer a pull request?

Edit one category file under `docs/`. Add a single line:

    - [owner/repo](https://github.com/owner/repo): A concise description of the task or agent-specific capability.

Include the official quickstart and your affiliation in the PR description. Start from current main and use the exact GitHub owner/repository name. Keep the description plain text (360 characters or fewer, no markup, links or mentions).

For a single new listing, **Prepare Agent listing** generates the identity, metadata and directory files. On a fork, download the patch from the workflow run, unzip it on your PR branch, run `git apply --index agent.patch`, then commit and push. A maintainer can help. The directory check may report missing files until the patch lands. Please keep the original PR open for review.

Do not guess install commands, supported hosts, credentials, model support, license permissions, benchmark performance, or maintainer identity. Prefer a direct official quickstart when setup has multiple steps.

## Correct an existing entry

Anyone can submit a correction using the project's GitHub URL; no ownership claim or separate account is required.

- [Improve metadata](https://github.com/TensorBlock/awesome-ai-agents/issues/new?template=improve-metadata.yml) for documented usage, hosts, dependencies, license details or runtime evidence.
- [Report an entry problem](https://github.com/TensorBlock/awesome-ai-agents/issues/new?template=report-broken-entry.yml) for broken links, duplicates, categories or descriptions.

## Scope

We collect GitHub repositories for agent applications, frameworks and platforms, and infrastructure with a clear Agent-specific role. Categories distinguish these types.

Describe observable behavior and link to primary documentation. A public repository is not proof of an open-source license, a successful installation, or a completed task.

Standalone MCP servers belong in [Awesome MCP Servers](https://github.com/TensorBlock/awesome-mcp-servers). Plain resource lists, courses, generic prompt collections, ordinary LLM clients, model-serving tools, and RAG-only projects do not qualify solely because they mention AI. Ambiguous projects remain in the research queue.

A focused tutorial or research prototype can qualify when it delivers a usable Agent entry point and actual implementation; its title alone does not determine scope. Agent-specific infrastructure need not have its own complete Agent loop, but its dedicated Agent function must be documented and implemented.

Standalone skills, plugins, subagent roles and starter templates are outside the directory's scope. A project that also ships these files can qualify based on its agent application, framework, platform or infrastructure.

## Directory review

Scope a monorepo description to its actual Agent component and record `focusPath`. For binary distributions, verify official provenance, real release artifacts and usage instructions separately from source review. Network errors or an incomplete sample are evidence gaps, not proof of absent implementation.

The fixed verification inventory and baseline are historical snapshots and must not be regenerated. New review records should cite pinned documentation and implementation/definition lines. Preserve unrelated listings, stable IDs and discovery provenance when editing the category pages and metadata. Keep current repository-status observations separate from historical evidence pins. The current checks validate the catalog structure; the historical collection and verification tools are no longer included.

Check that the repository is public and enabled, its current README supports the description, the category reflects the main usage path, and it is not a duplicate. Archived projects remain in the historical research report, outside the active directory.

No minimum Star count, repository age, or fixed last-commit threshold is required. A newly created repository can qualify. Low activity alone does not establish abandonment.

Forks require an upstream comparison and evidence of a distinct implementation or maintained product. An unchanged fork or README-only change is not another independent listing. A substantive fork can qualify, with its fork identity disclosed.

Before accepting a new identity, update `data/id-map.json` with its numeric GitHub repository ID, stable ID, primary URL and any previous aliases. Add optional metadata under `data/agent-metadata/` using the existing entries and schemas as a guide, then run:

    npm run check

The reviewer checks GitHub and README availability, relevance, implementation scope and host requirements.

For bot PRs, review the source issue, official documentation and any prior research decision. Optional metadata must not imply an inspection or runtime test that has not happened. CI runs when the App opens the PR. Merge only after verifying the exact diff and passing checks. `Closes #N` closes the submission issue on merge; the bot then updates its status comment with the directory link after confirming inclusion. See [submission automation](docs/submission-automation.md) for setup and conflict handling.

### Correction reports

Check the evidence in metadata and problem reports. For a correction PR, preserve the stable ID and existing evidence and run `npm run check`. Use `Closes #N` only when the PR resolves the report; otherwise keep the issue open and state what remains. Unrelated missing optional fields do not block closing a resolved report. After merge, leave a short link to the corrected category entry. The submission bot does not automatically process or close these correction issues.

## Field ownership

- Category Markdown owns the listing name, primary URL, description and primary category.
- data/categories.json maps pages to types.
- data/id-map.json preserves stable IDs across repository moves.
- Sidecars hold primary documentation links, discovery provenance, observed repository metadata, host information and review scope.
- data/catalog.json and data/profiles/ are generated. Do not edit them directly.

Preserve stable IDs when a repository moves. Keep old aliases and the numeric repository ID. Do not create another listing solely to place one project in multiple categories.

The initial collection counts repositories, not every role, skill, notebook, or example inside a monorepo. Independent subprojects can be proposed with their own usage documentation; support for separate subproject identity must be added before counting them.

## Review and run records

Metadata checks, category review, editorial recommendation and actual execution are different claims. Keep them distinct.

A run record needs the project version or commit, environment, model and external dependencies, task, date, source, and outcome. Keep partial and failed outcomes. Do not include credentials or private user data.

Bootstrap model-assisted classification is provisional. Category corrections with primary evidence are welcome.

## Local checks

Use Node.js 22 or later.

    npm ci
    npm run check

The checks validate field ownership, schemas, stable identities, duplicates and orphan sidecars, then rebuild the catalog, profiles and README counts and run the Node tests. CI checks that the committed generated files are current. Historical evidence snapshots and their prior test results are retained as research records; they are not rerun by the current checks. Listed projects are not installed or executed.

## Bootstrap research

Historical source manifests, candidates, repository observations and decisions live in data/research/. Source README caches are ignored by Git. The bootstrap discovery and verification tools have been removed; maintain the current directory through the category Markdown and metadata files.

See the [discovery workflow](docs/research/discovery-workflow.md) for query refreshes, recorded page caps, review methods and expansion comparisons.
