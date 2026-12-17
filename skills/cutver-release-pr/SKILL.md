---
name: cutver-release-pr
description: "Trigger: cutver/release-pr, release pr, rolling release pr, --no-push, phase a phase b release pr, adr-0011. Configure rolling Release PR workflows with cutver/release-pr over Cutver's two-phase --json contract."
license: Apache-2.0
metadata:
  author: cutver
  version: "1.0"
---

## Activation Contract
Activate when asked to set up, troubleshoot, or rehearse rolling Release PRs on GitHub Actions using `cutver/release-pr@v1` and `cutver release bump --defer-publish --no-push`.

## Hard Rules
- Requires Cutver `>= v2.2.0` (`cutver/setup@v1` with `plugins: true`) because Phase A depends on `cutver release bump --defer-publish --no-push`.
- Never disable `[publish] push = true` in `cutver.toml` to avoid pushes during Phase A: `--no-push` overrides only the bump invocation so Phase B `cutver release publish` still pushes tags.
- Keep one rolling branch per track (`cutver/release-<base>`, or `cutver/release-<base>-<channel>` for prereleases) so PR discussion and human note edits survive version escalations.
- Never bypass `[release_notes]` or minor/major compatibility trailers (`NO-BREAKING-CHANGE:` / `BREAKING CHANGE:`).
- Phase B must pass notes via a file path (committed `.github/releases/<tag>.md` or temp file outside the worktree), never `--notes-file -`, which `--json` forbids.
- Recommend a GitHub App token whenever pushing the Release PR branch must trigger CI or pushing the tag must trigger downstream workflows (`GITHUB_TOKEN` pushes do not trigger workflows).
- Omit `[skip ci]` from `cutver.toml`'s `[git] commit_message`: GitHub copies commit subjects into squash-merge bodies, preventing `on: push` from auto-triggering Phase B on merge.

## Decision Gates

| Topology | Configuration |
| :--- | :--- |
| Standard single-job Release PR (`push` to `main`) | `cutver/release-pr@v1` with default `mode: auto` |
| Protected PR checks / downstream release workflows | Mint App token via `actions/create-github-app-token@v3` and pass to `checkout` + `release-pr` |
| Pre-tag `[gates]` verification on merge commit | Split into `mode: prepare` -> `attest` job (`cutver gate attest`) -> `mode: publish` (`require-gate: <name>`) |
| Prerelease track (`alpha`/`beta`/`rc`/`stable`) | Set `channel: <track>` to isolate rolling branch as `cutver/release-<base>-<channel>` |
| Rehearsal before enabling | Set `dry-run: true` (runs `release plan` and `bump --dry-run` without pushing or tagging) |

## Execution Steps
1. Rehearse locally against the target repository:
   ```bash
   cutver release plan auto --json
   cutver release bump auto --defer-publish --no-push --dry-run --json
   ```
2. Add `.github/workflows/release-pr.yml` with `fetch-depth: 0`, `permissions: { contents: write, pull-requests: write }`, `cutver/setup@v1` (`plugins: true`), and `cutver/release-pr@v1`.
3. Explain the two phases:
   - **Phase A (`prepare`)**: `release plan --json` -> clean `noop` when `HEAD` has zero commits past current tag -> seed/preserve `.github/releases/<tag>.md` -> `release bump --defer-publish --no-push --json` -> push rolling branch (`--force-with-lease`) -> open/update Release PR.
   - **Phase B (`publish`)**: detect merged Release PR via marker/branch+label -> resolve notes file path -> `cutver release publish --tag <TAG> --commit <MERGE_SHA> --notes-file <PATH> --json`.
4. If Phase B fails mid-publish after tagging, recover with `cutver release publish --resume --tag <TAG> --commit <MERGE_SHA>`.

## Output Contract
- Deliver a valid `.github/workflows/release-pr.yml` matching the user's token and `[gates]` topology.
- State exact permissions, rolling branch name, and how human edits to `.github/releases/<tag>.md` are preserved.

## References
- Action repository: `https://github.com/cutver/release-pr`
- Integration guide: `https://github.com/cutver/cutver/blob/main/docs/integrations/release-pr-workflow.md`
- ADR-0011: `https://github.com/cutver/cutver/blob/main/docs/adr/0011-drive-release-prs-through-an-adapter-over-the-two-phase-contract.md`
