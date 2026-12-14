# Full verification inventory scan

> Historical scan snapshot. The full scan results are retained, while the collection and verification scripts used to produce them are no longer included.

Deadline: 2026-12-10 05:34 America/Los_Angeles (13:34 UTC).

**Local evidence scan: 3,345 / 3,345. Current repository lookups: 3,345 successful, 0 failed.**

Semantic decisions: **241**; remaining targets have not been represented as reviewed. No third-party project was installed or executed.

This scan checks frozen identities, pinned commits, README caches, sampled trees, source blob integrity, limited skill metadata/body structure, and separately collected current repository status. It does not read every source file or determine admission from keywords.

A shallow/truncated tree or an uncached file is a collection gap. A failed current lookup is not proof of deletion. Full current-status coverage means every target received an attempt and either an observation or a specific failure; it does not mean every request succeeded.

| Machine-detected issue / follow-up | Repositories or files |
| --- | ---: |
| blob-not-cached | 4,479 |
| blob-truncated | 3 |
| empty-readme-cache | 1 |
| fork-value-needs-comparison | 2 |
| manifest-only-sample | 211 |
| missing-pinned-commit | 8 |
| no-selected-source-or-definition | 777 |
| pack-contract-needs-inspection | 79 |
| pinned-tree-unresolved | 305 |
| primary-document-pin-unverified | 292 |
| primary-readme-not-cached | 57 |
| repository-renamed | 2 |
| sampled-path-inventory | 2,949 |
| semantic-review-pending | 3,104 |
| skill-minimum-format-not-confirmed | 8 |

## Per-target evidence and work queue

All **3,591 cached source blobs** received an integrity result; **3,587** match their Git object bytes (including decoded UTF-16 text) or declared redacted package hash. Truncated/unavailable cache objects remain explicit gaps.

- [Cached blob integrity results](../../data/research/verification-blob-integrity.json)
- [All target scan results](../../data/research/verification-scan.json)
- [Detailed issue queue (CSV)](../../data/research/verification-scan-issues.csv)
- [Machine-readable summary](../../data/research/verification-scan-summary.json)
- [Applied semantic decisions](verification-report.md)

- [Specific priority follow-ups](verification-followups.md)
## Logical scan shards

Eight file-inspection workers share this fixed inventory; editorial Agents and remote API requests have separate concurrency limits.

| Shard | Targets |
| --- | ---: |
| 1 | 419 |
| 2 | 418 |
| 3 | 418 |
| 4 | 418 |
| 5 | 418 |
| 6 | 418 |
| 7 | 418 |
| 8 | 418 |
