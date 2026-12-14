# Metadata classification method

This describes the initial collection, not the current [submission rules](../../CONTRIBUTING.md). Classification was provisional, not an installation test, security audit or endorsement.

## Initial screening

From 2,258 candidate names across 17 files in 16 source repositories, GitHub identity checks resolved 2,159 unique repositories. Claude Fable 5.2 classified 2,125 non-archived candidates using repository names, descriptions, topics, fork status and source section hints. The repository's own description took precedence over section hints.

Each candidate received exactly one primary category, a hold reason or an exclusion reason. Missing evidence, unresolved hosts and forks requiring upstream comparison stayed on hold. The [category definitions](../../data/categories.json) distinguish agents that perform tasks from host-dependent packs, frameworks, platforms and agent-specific infrastructure.

Standalone MCP servers, generic LLM clients, resource lists, prompt collections and datasets did not qualify solely by mentioning AI. Projects delivering an agent or implementing an agent-specific evaluation could qualify on that evidence. Missing metadata was not inferred.

- [Classification suggestions](../../data/research/classification-decisions.json) and [coverage checks](../../data/research/classification-audit.json)
- [Discovery sources and disposition counts](../collection-report.md)

## Targeted documentation review

After the initial pass, a sample of up to four summaries per category was inspected. A separate review of README excerpts for 363 projects focused on distinguishing frameworks from platforms. Of 116 suggested changes, two matched existing corrections and 114 were applied. The model reviewed supplied material; it did not independently fetch or run the projects.

- [Review sample](../../data/research/audit-input-map.json) and [suggested changes](../../data/research/targeted-audit-decisions.json)
- [Editorial overrides](../../data/research/editorial-overrides.json) and [later primary-source review](verification-report.md)
