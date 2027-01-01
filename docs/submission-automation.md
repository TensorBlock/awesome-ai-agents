# Add Agent Submission Workflow

Contributor submits an issue -> bot validates the form and repository identity -> PR ready for review and CI -> directory agent verifies the project -> merge after passing checks -> source issue closes -> bot updates its status comment with the directory link.

The bot uses the existing Markdown, identity map and catalog builder. It never installs submitted projects, asserts runtime verification, approves PRs or merges them. There are no account, invitation, registry or external badge actions.

## Directory reviewer

The [Lagrange reviewer](../agents/daily-awesome-ai-agents-review/AGENTS.md) decides whether to merge directory PRs, request a correction, close an invalid submission or skip. The **Review Agent directory** workflow sends a public submission snapshot to the reviewer, checks the returned decisions against it, then rechecks each item and merge CI before using the existing repository-scoped App. The reviewer receives no GitHub credentials.

In the main-only `agent-submissions` environment set variable `LGR_REVIEW_AGENT_ID` to the deployed agent ID and secret `LGR_REVIEW_CALLER_KEY` to its caller key, never a project key. Run the workflow manually with dry run selected to log decisions without minting an App token. After verification, set the same environment's `LGR_REVIEW_ENABLED` variable to `true` for daily writes at 08:00 America/Los_Angeles. Without it, scheduled reviews are read-only.

GitHub Actions handles contributor thanks on issue closure and PR closure or merge into main. Direct contributions get a comment on their own thread. For an App submission, both events share one comment on the source issue. The optional star request and Lagrange Cloud credit offer are independent of acceptance. The reviewer must not repeat them.

## Direct PRs

**Prepare Agent listing** handles a human PR adding one row to a category on current main. It reads the submitted tree as data without checking it out. Only the base workflow and builder run. It reuses the issue bot's identity rules, preserves a historical ID for the same GitHub database ID and exact URL, and leaves moves and duplicates for review. It records GitHub observations and a pinned README when available, not a license review or runtime test.

The read-only job uploads `agent.patch` for 14 days. The separate publisher uses the same App and environment below. It can commit generated files to an unchanged, unprotected, non-default branch in this repository only. For forks it posts a patch link instead. If the App client ID is absent, use the workflow summary and artifact directly. Sync a stale branch with main before retrying. Reopen the PR to regenerate the patch.

Apply the patch only on the indicated PR head, review the staged changes, commit and push on the same branch. Check the normal **Check Agent directory** result after that push. Preparation never approves, merges or replaces a PR. Do not make preparation a required check.

## Enablement

1. Keep the workflow disabled while configuring it. Merge the App adaptation through human review; do not bypass the required approval. It executes only code from `main`.
2. Ensure the `agent-submission`, `metadata` and `entry-report` issue labels exist. The latter two identify correction queues. Require the GitHub Actions `check` result before merging submissions. Do not add the App as a bypass actor or make the submission workflow a required check.
3. Add only `awesome-ai-agents` to the existing `tensorblock-mcp-automation` App installation's selected repositories. Preserve its existing MCP access and permissions: Contents, Issues and Pull requests write. Do not change organization Actions policy.
4. Create the `agent-submissions` environment with a single deployment rule for the **branch** `main`, no tag rules, admin bypass disabled and no required environment reviewers. Store `AUTOMATION_APP_CLIENT_ID` as an environment variable and `AUTOMATION_APP_PRIVATE_KEY` as an environment secret. Do not duplicate the key as a repository or organization secret. An App manager can generate an additional key without replacing or revoking the key used by MCP.
5. Enable the workflow after the App installation, credentials and code are ready. Submit one real project through the form. While its PR is open, dispatch the workflow again for the same issue and verify that it reuses the existing PR and status comment. Verify that review and passing CI precede merge. Confirm the source issue closes and the catalog/profile appear on main.

The job's built-in `GITHUB_TOKEN` remains read-only. Immediately before submission processing, the pinned token action requests a short-lived App token restricted to `TensorBlock/awesome-ai-agents` with the three write permissions above, and revokes it after the job. The script removes this token from the environment passed to `npm run check`. It never approves or merges a PR.

The private key itself is App-wide, not repository-scoped: a holder can mint tokens for other repositories already authorized to the App. The main-only environment and required code review protect access to that key; repository administrators who can alter these settings remain trusted. Reusing the App also means its existing MCP key can mint tokens for this repository. Never print a key or token in logs.

If GitHub blocks PR creation, the issue receives a link to the prepared branch so a maintainer can inspect the App installation and open the PR. This is not reported as a successful automated PR creation. A maintainer-opened PR also needs manual merged feedback; the bot only confirms its own PRs, even on dispatch.

## Checks and Retry

For issue submissions, the bot runs `npm run check` before publishing and restricts changes to the chosen category, identity map, README counts, catalog and the new profile. The PR carries the submitted usage link and host as unverified context for the maintainer. Optional metadata stays absent until reviewed, instead of creating fictitious review evidence. Numeric GitHub identity prevents duplicate entries after a rename; historical identities require verification before reuse.

App-created PRs open ready for review and start normal CI. This does not approve or merge them; the independent reviewer must verify the exact diff and check CI before merge. Do not merge based only on the submission run.

Invalid forms receive a short correction message. Edit the issue to retry. The workflow can also be dispatched with an issue number. It reuses its status comment. Existing PRs, including closed ones, are never recreated or overwritten. A branch left after a failed API request must be inspected by a maintainer before opening a PR from it.

Closing an issue triggers a feedback check, not approval or inclusion. The bot requires its same-repository submission PR to have merged into `main`, exactly one added profile in that PR, and the corresponding entry in the trusted current catalog. It updates only its own status comment with a snapshot link pinned to the exact catalog checkout, so later edits or category removals cannot move the target. Issues without a matching merged listing get no listing link; reopening a merged submission preserves the merged feedback. No files are prepared for closed issues.

For bot-authored PRs, if the source issue was closed before the PR merged, `Closes #N` was removed, or the feedback run failed, dispatch the workflow from `main` with the issue number after merge. This retries the same comment without creating another PR. Link the corrected listing when resolving a report.

## Concurrent Submissions and Conflicts

Two additions may conflict in generated files or the identity map. On the existing PR branch, merge current main, retain both intended Markdown entries and identity records, resolve generated-file conflicts, then run `npm run check` to regenerate README, catalog and profiles. Commit and push to that same branch; no replacement PR is needed. Preserve existing stable IDs and historical identity mappings. Recheck for duplicate numeric repository IDs before merging.

For a single new listing on an unprotected branch in this repository, the reviewer can return a corrected description, category, numeric repository ID and pinned source link. The workflow checks identity, rebuilds from current main and pushes to the original branch without forcing. It merges only after `check.yml` passes for that new head. Forks, ambiguous claims and unrelated edits are not automatically rewritten. Disable **Review Agent directory** to stop autonomous reviews. The two submission workflows handle their own feedback separately.
