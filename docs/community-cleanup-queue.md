# Agent Index Community Cleanup Queue

See the [directory](../README.md#browse-by-category) for live counts. The [collection report](collection-report.md) records the initial snapshot and its sources. Discovery and disposition records are under `data/research/`.

The [held-project queue](research/held-projects.md) gives a reason for each unresolved identity. See the [systematic expansion](research/systematic-expansion.md) for the completed review of the original queue and the remaining GitHub search caps.

## Useful starting points

1. Review projects held for insufficient evidence, implementation scope, fork status, or an unknown host.
2. Correct provisional model-assisted categories using the project's current README.
3. Check primary descriptions that are vague, outdated, promotional, or available only in another language.
4. Supply a documented setup path and host information.
5. Record the outcome of a real task, including partial and failed results.

Use the [entry report form](https://github.com/TensorBlock/awesome-ai-agents/issues/new?template=report-broken-entry.yml) or [metadata form](https://github.com/TensorBlock/awesome-ai-agents/issues/new?template=improve-metadata.yml). These reports remain manually reviewed. The Add Agent form has a separate [draft-PR workflow](submission-automation.md); it does not automate review or merge.

## Repository health

Repository renames should preserve numeric identity and stable directory IDs. Archived or inaccessible entries need review. Authentication failures, rate limits, timeouts and service errors are not proof that a repository is deleted.

A future scheduled checker should update one rolling queue and confirm a suspected hard failure across different dates. It should not create duplicate daily reports.
