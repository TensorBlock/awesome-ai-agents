# Agent Collection Report

> **Historical snapshot: 2026-12-09.** These counts include categories such as agent packs that are no longer listed. See the [current directory](../README.md#browse-by-category) for live counts.

Collection unit: one unique GitHub repository ID.

## Coverage

- Bootstrap source repositories: **16**, across 17 source files.
- Direct GitHub search: **61 recorded queries**, supplemented by project-homepage resolution.
- Discovered owner/repository names: **7,139**.
- Resolved names: **7,109**, consolidated into **7,030** numeric repository identities.
- Renamed/redirected or duplicate names consolidated: **79**.
- Requested names unresolved during lookup: **30**. This does not establish deletion.
- Non-archived/enabled repository documentation checks: **6,996**; README found for **6,934**.
- Directory at the time: **3,880** repositories across **35** categories.
- Review queue: **1,912**; outside scope: **1,204**; archived/disabled: **34**.

Numbers above use different units deliberately: names before canonicalization, repository IDs after canonicalization. Disposition counts sum to the unique-identity total.

## Types

| Type | Repositories |
| --- | ---: |
| agent | 1,538 |
| agent-pack | 681 |
| framework | 379 |
| infrastructure | 972 |
| platform | 310 |

## Sources and dispositions

Counts below are unique identities observed in each source repository. One identity may occur in multiple sources, so column sums are not global totals.

| Source | Listed | Review | Outside scope | Archived/disabled |
| --- | ---: | ---: | ---: | ---: |
| [kyrolabs/awesome-agents](https://github.com/kyrolabs/awesome-agents) | 244 | 3 | 14 | 1 |
| [slavakurilyak/awesome-ai-agents](https://github.com/slavakurilyak/awesome-ai-agents) | 571 | 26 | 121 | 1 |
| [aloth/awesome-ai-agents](https://github.com/aloth/awesome-ai-agents) | 203 | 3 | 30 | 0 |
| [T-AI-Labs/awesome-agents](https://github.com/T-AI-Labs/awesome-agents) | 107 | 0 | 9 | 1 |
| [kaushikb11/awesome-llm-agents](https://github.com/kaushikb11/awesome-llm-agents) | 99 | 2 | 5 | 3 |
| [korchasa/awesome-ai-agents](https://github.com/korchasa/awesome-ai-agents) | 321 | 6 | 114 | 15 |
| [e2b-dev/awesome-ai-agents](https://github.com/e2b-dev/awesome-ai-agents) | 78 | 8 | 18 | 11 |
| [awesome-llms-labs/awesome-ai-agents](https://github.com/awesome-llms-labs/awesome-ai-agents) | 46 | 1 | 6 | 3 |
| [tioraicom/awesome-ai-agents](https://github.com/tioraicom/awesome-ai-agents) | 1 | 0 | 1 | 0 |
| [steel-dev/awesome-web-agents](https://github.com/steel-dev/awesome-web-agents) | 34 | 1 | 5 | 3 |
| [aowang-ai/awesome-finance-agents](https://github.com/aowang-ai/awesome-finance-agents) | 145 | 20 | 133 | 0 |
| [AgenticHealthAI/Awesome-AI-Agents-for-Healthcare](https://github.com/AgenticHealthAI/Awesome-AI-Agents-for-Healthcare) | 91 | 23 | 38 | 2 |
| [ysymyth/awesome-language-agents](https://github.com/ysymyth/awesome-language-agents) | 0 | 0 | 4 | 0 |
| [ANative-Lab/Awesome-Self-Evolving-Agents](https://github.com/ANative-Lab/Awesome-Self-Evolving-Agents) | 68 | 15 | 50 | 3 |
| [ojwiya/awesome-ai-agents-now](https://github.com/ojwiya/awesome-ai-agents-now) | 77 | 6 | 30 | 10 |
| [Damitoyinbo/open-source-ai-agents-directory](https://github.com/Damitoyinbo/open-source-ai-agents-directory) | 38 | 2 | 12 | 1 |
| [GitHub Search](../data/research/github-systematic-search.json) | 2758 | 1805 | 714 | 0 |
| [Project homepages](../data/research/homepage-resolution.json) | 55 | 6 | 8 | 5 |

## What was checked

- Primary GitHub metadata: current canonical name, numeric ID, archive/disabled state, repository description, language and default-branch identity.
- Public status, root files and README presence for the non-archived/enabled set; primary README caches are not distributed.
- Model-assisted relevance and category assignment based on primary repository descriptions, topics, and source category hints.
- Primary README excerpt review of key projects, a deterministic category-summary sample, and a model-assisted targeted audit of 363 potentially ambiguous framework/platform/integration entries. Corrections are recorded in editorial-overrides.json.
- Expansion dispositions cover **5,217** unique candidate identities, including all 346 original held projects. Review methods are separated below. Forks received separate upstream comparisons.
- Structural checks: schemas, field ownership, stable IDs, duplicate primary identities, orphan sidecars, category counts and regenerated files.

## What this does not establish

This collection does not claim that every description has had a complete manual audit, every Agent is usable, any listed project passed a runtime test, or any license was manually reviewed. There are no invented editorial picks or run records. Model-assisted classifications remain open to correction.

Descriptions are short normalized summaries from the projects' own repository metadata, with primary-document corrections where recorded. Other directories supplied discovery links and category hints, not imported prose.

## Expansion review methods

| Method | Unique identities |
| --- | ---: |
| fable-primary-document-expansion-review | 1,974 |
| primary-document-rule-triage | 3,217 |
| primary-readme-editorial-review | 26 |

Rule screening is provisional: it checks explicit Agent-role phrases, README evidence lines, implementation signals and host/install cues. It is not equivalent to a complete semantic or manual source review. Metadata category/scope corrections are recorded separately in editorial-expansion-adjustments.json.

Fable returned a usage-limit error after its completed batches. Those results were retained; remaining candidates received explicitly labelled rule screening and targeted editorial corrections, rather than being represented as Fable-reviewed. Uncertain cases remain held.

## Primary-source verification at the snapshot date

The snapshot includes decisions for **241 / 3,345 reviewed identities**, with **3,104 unreviewed**. The counts above reflect that snapshot. See the [directory](../README.md#browse-by-category) for current counts.
See the [verification report](research/verification-report.md) for transitions, pinned implementation/definition evidence, and specific remaining gaps. No runtime testing is implied.

## Review queues

- [Held projects](research/held-projects.md)
- [Archived/disabled projects](research/archived-projects.md)
- [Outside-scope dispositions](research/excluded-projects.md)
- [Source manifest](../data/research/collection-sources.json)
- [Systematic expansion and before/after comparison](research/systematic-expansion.md)
- [All identity dispositions](../data/research/dispositions.json)

## Gaps and next work

Coverage combines source directories, direct GitHub searches and project-homepage links. Search page caps, ranking bias, vocabulary and repository metadata still limit discovery; this is not an exhaustive GitHub census. Non-GitHub Agents, individual monorepo examples, and hosted products with no usable GitHub implementation are outside the current repository-based collection unit.

Priorities: review held projects, audit provisional categories against current primary documentation, improve vague descriptions and multilingual summaries, add documented setup/host information, and collect real task outcomes.

## Collaboration

Claude Fable participated in three design rounds, the initial metadata classification, a targeted primary-document excerpt audit, and expansion reviews. Classification suggestions pass identity and evidence validation before admission checks and editorial corrections. Missing or invalid model responses are quarantined; they are not accepted as successful reviews. Public repository checks were performed locally with GitHub APIs. The model did not execute the listed projects or independently audit their source code.
