# Systematic GitHub Expansion

> **Historical snapshot: 2026-12-09.** This compares two earlier versions of the directory. See the [current directory](../../README.md#browse-by-category) for live counts.

Listed repositories: **1,289 → 3,778**; **2,489 additions**.
Direct discovery used **61 queries** and **5,792 result rows**, yielding **5,276 unique search-result IDs** before relevance review.

## Previously held projects

All **346** original held identities received a new evidence-based disposition.

| Final status | Count |
| --- | ---: |
| held | 116 |
| included | 191 |
| excluded | 39 |

Retained review cases identify missing evidence; they were not accepted merely to empty the queue. Forks were separately compared with upstream.

## Application-category changes

| Category | Before | After |
| --- | ---: | ---: |
| DevOps & SRE | 6 | 90 |
| Customer Support | 4 | 64 |
| Education & Learning | 4 | 40 |
| Legal & Compliance | 3 | 53 |
| Voice & Realtime Agents | 5 | 59 |
| Robotics & Embodied Agents | 0 | 55 |
| Research & Deep Research | 17 | 65 |
| Agent Skills & Plugins | 87 | 555 |

Frameworks, platforms and host-dependent packs serving these domains have separate primary listings and are not counted as standalone applications.

## Confirmed discovery gaps

- [HolmesGPT/holmesgpt](https://github.com/HolmesGPT/holmesgpt): included.
- [tgoai/tgo](https://github.com/tgoai/tgo): included.
- [jd-opensource/joyagent-jdgenie](https://github.com/jd-opensource/joyagent-jdgenie): included.
- [mvanhorn/last30days-skill](https://github.com/mvanhorn/last30days-skill): included.
- [GarethManning/education-agent-skills](https://github.com/GarethManning/education-agent-skills): included.

## Coverage limits

**49 queries remain capped** by their recorded page limits. The search includes star bands, low-Star projects, recent repositories and Chinese terms, but is not an exhaustive GitHub census. Caps, total matches and pages fetched are preserved in the query ledger.

Classification uses primary README line excerpts and metadata; it is not a runtime test or a manual audit of every source file.

Fable-assisted review and automated rule screening have separate method labels in the review ledger. Rule-screened inclusions are provisional and receive targeted metadata/category corrections; held cases preserve the remaining semantic, implementation or host questions.

## Evidence

- [Queries and result pages](../../data/research/github-systematic-search.json)
- [Project-homepage resolution](../../data/research/homepage-resolution.json)
- [Review ledger](../../data/research/expansion-review-ledger.json)
- [Upstream fork comparisons](../../data/research/fork-reviews.json)
- [Machine-readable comparison](../../data/research/expansion-audit.json)

## Validation

The expansion passed a clean dependency installation, catalog/schema generation, 6 Node tests and 7 Python regression tests. A repeated catalog/profile/README build was byte-for-byte stable, local Markdown links resolved, and all new listing evidence lines were within their recorded README snapshots.

See the [validation summary](../../data/research/validation-summary.json). These checks validate the directory; they do not execute listed projects.
