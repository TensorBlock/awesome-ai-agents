# Primary-source verification

> Historical verification snapshot. The review scripts and Python tests used for this run have been removed. The current CI checks the Node catalog/profile pipeline; the recorded source-evidence and offline-receipt results below describe the original run.

Fixed handoff snapshot: 2026-12-09 (America/Los_Angeles). One numeric GitHub repository ID is one review target.

**At the snapshot date: 241 / 3,345 reviewed; 3,104 unreviewed.**
Evidence collection, editorial review and runtime testing are separate. No listed project was installed or executed in this phase.

| Result | Repositories |
| --- | ---: |
| Baseline directory | 3,778 |
| Directory at snapshot | 3,880 |
| Added from held queue | 103 |
| Removed from directory | 1 |
| Retained after review | 62 |
| Existing entries recategorized | 5 |
| Existing descriptions corrected | 25 |
| Excluded decisions | 73 |
| Reviewed but still held | 3 |

## State transitions

| Previous | Decision | Repositories |
| --- | --- | ---: |
| held | exclude | 72 |
| held | hold | 3 |
| held | include | 103 |
| included | exclude | 1 |
| included | include | 62 |

## Validation

Pinned commit/path/blob references and nonblank line bounds were validated. Complete source blobs are checked against Git object SHAs; redacted handoff files are checked against the packaging manifest and are not claimed to match original bytes.
The 2,520 original listings outside this round keep their identity, primary URL, description, category and stable ID. The application preview is empty after applying decisions; generated profiles and sidecars match the current catalog.
Skills receive limited required metadata/body checks, including multiline descriptions. This does not establish full specification conformance or client compatibility.
The original offline check compared the decision ledger with a saved evidence receipt. It did not independently reread upstream source bytes. References to local caches are historical; the cache files are not distributed with the repository.

## Remaining work and evidence gaps

There are **3,104 unreviewed targets**, listed separately in [the remaining inventory](../../data/research/verification-remaining.json). These are not counted as completed reviews.

| Reviewed held repository | Specific missing evidence |
| --- | --- |
| [bipul1010/agents_tutorial](https://github.com/bipul1010/agents_tutorial) | Agent and presentation-role implementations exist, but this repository supplies no primary usage or dependency documentation establishing a usable entry point. |
| [landonzeng/VoiceAssistantConsole](https://github.com/landonzeng/VoiceAssistantConsole) | The pinned code shows a Dify chat-messages style streaming request, but the repository does not establish which Dify app/workflow mode is deployed. More decisively, Program.cs initializes a DifyService but the runtime flow calls only SpeechToTextAsync then sends the recognized text to an arbitrary configured WebSocket; it never calls DifyService.ChatAsync. The voice front end therefore has not been shown to execute the Dify Agent workflow or expose its Agent tool actions. The current README only tells users to edit Dify and WebSocket configuration and does not document an Agent mode, DSL, or tool contract. |
| [mingtungl-flutterint/copilot-for-agentic-ai-coding](https://github.com/mingtungl-flutterint/copilot-for-agentic-ai-coding) | Repository publishes split archives without inspectable implementation or usage documentation; cannot verify the claimed Agent. |

The historical expansion search remains a discovery snapshot; search ranking and page caps mean coverage is not an exhaustive GitHub census. Current-state refreshes must be stored separately from the historical pinned evidence.

- [Decision ledger](../../data/research/verification-decisions.json)
- [Machine-readable audit](../../data/research/verification-audit.json)
- [Inventory scan](verification-scan-report.md) and [priority follow-ups](verification-followups.md)
- [Detailed issues (CSV)](../../data/research/verification-scan-issues.csv), [validation record](../../data/research/verification-validation.json) and [cache repair audit](../../data/research/verification-primary-cache-repairs.json)
- [Disposition queues at the snapshot date](../collection-report.md)
- [Initial classification method and audit records](classification-method.md)
