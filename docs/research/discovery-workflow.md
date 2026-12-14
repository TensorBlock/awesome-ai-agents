# Maintaining Discovery Evidence

The ordinary contribution path is a short Markdown entry under `docs/`, manually maintained identity and sidecar metadata, and `npm run check`. Bulk discovery is a research workflow, not an automatic approval mechanism. The earlier discovery and verification helpers are no longer included in this repository.

## Recorded expansion

The 2026-12-09 pass combines 16 source repositories, 61 direct GitHub queries, project-homepage links, and confirmation of the previous coverage probe. The [expansion comparison](systematic-expansion.md) records the actual additions and unresolved cases.

Search queries deliberately cover application domains, Chinese terminology, topic tags, star bands, low-Star projects, and recent creation dates. Each query records its sort, page limit, pages fetched, total matches, incomplete-result flag and time. A capped query is an unfinished discovery slice, not a complete census.

## Refreshing a discovery slice

1. Start from the recorded query terms, dates, page caps and project-homepage links in `data/research/`. Treat these as historical observations rather than current search results.
2. Collect fresh repository metadata and primary documentation through an authenticated GitHub client or the upstream website. Record the lookup date, query and limits; keep numeric identities and existing canonical indexes stable.
3. Review candidates against their documentation and implementation entry points. Label model-assisted, manual and rule-screening records separately. Missing output is an unresolved review, not an exclusion or approval.
4. Apply accepted changes to the authoritative category Markdown, identity map and optional metadata. Preserve one primary listing per repository and disclose substantive forks.
5. Run `npm run check` to regenerate README counts, catalog and profiles; review their diff before publishing. Record new research separately rather than rewriting historical snapshots.

`data/research/expansion-baseline.json` describes the recorded expansion. Keep that baseline historical; use a new baseline for a later expansion instead of silently redefining the comparison. The earlier command-line audit is no longer included.

## Provisional rule screening

The earlier README-pattern and repository-structure screening is recorded separately from Fable results. Ambiguous behavior, hosts, implementation and model/dataset boundaries remain in review. Rule-screened includes remain provisional; category and scope adjustments are recorded in `editorial-expansion-adjustments.json`.

Where metadata is available, the published catalog records the actual classification method, review scope, README snapshot, evidence lines, public-status observation and execution status. Entries without sidecars do not imply those checks took place. No discovery helper installs or runs the collected projects. Full upstream README caches are ignored by Git.

## Remaining discovery work

Start with the recorded capped query slices and unresolved homepage links. Review the held queue using complete setup documents or observed implementation paths; an excerpt that omits the needed information does not prove the project lacks it. Continue comparing against independent domain collections and recording verified misses. Neither directory size nor star count measures global GitHub coverage.
