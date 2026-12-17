---
name: cutver-release
description: "Trigger: cutver release plan, cutver release bump, cutver release publish, cutver bump, cut release, semver bump, prerelease channel, resume publish. Plan, cut, and publish Cutver 2.x releases."
license: Apache-2.0
metadata:
  author: cutver
  version: "3.0"
---

## Activation Contract
Activate when asked to plan a release, cut a SemVer bump, promote a prerelease channel, run a two-phase release, or resume an interrupted publish.

## Hard Rules
- GOLDEN RULE: ALWAYS run `cutver release plan [level] --json` (read-only) before any mutating `release bump` or `release publish`.
- Use canonical 2.x noun-first commands (`cutver release plan`, `cutver release bump`, `cutver release publish`), never legacy `cutver bump`/`cutver publish`.
- Require a clean working tree (`git status --porcelain` empty; untracked `.cutver/attestations/` files are exempt, tracked edits are refused).
- Never bypass `[release_notes]`, `[gates]`, `[needs.<phase>]`, or minor/major compatibility trailers (`NO-BREAKING-CHANGE:` / `BREAKING CHANGE:`).
- Pass `--no-push` ONLY together with `--defer-publish`; without `--defer-publish` it fails closed.
- Under `--json`, `cutver release publish` forbids `--notes-file -` (pass a file path outside the worktree or `.github/releases/<tag>.md`).

## Decision Gates

| Goal | Command |
| :--- | :--- |
| Inspect next version, manifests, rendered notes, gates, needs, blockers | `cutver release plan auto --json` |
| One-shot local simulation | `cutver release bump auto --dry-run --json` |
| First release (tag current manifest version without incrementing) | `cutver release bump auto --first-release --defer-publish` |
| Prerelease ladder (`alpha`, `beta`, `rc`) or promotion (`stable`) | Add `--channel alpha\|beta\|rc\|stable` to `plan` and `bump` |
| Two-phase cut (push branch, defer tag/publish until CI gates pass) | `cutver release bump auto --defer-publish` then `cutver release publish --tag <TAG> --commit <SHA>` |
| Local-only deferred cut (for Release PRs; no branch or tag push) | `cutver release bump auto --defer-publish --no-push --json` |
| Recover failed closing phase without re-tagging | `cutver release publish --resume --tag <TAG> --commit <SHA>` |

## Execution Steps
1. Check health and compute the read-only release plan:
   ```bash
   cutver doctor --check-changelog --check-notes
   cutver release plan auto --json
   ```
2. Resolve any reported `blockers` (unmet `[needs]`, missing `.github/releases/<tag>.md`, missing `NO-BREAKING-CHANGE:` on minor/major, dirty tree).
3. Present the plan (`current_version -> next_version`, `tag`, `manifests[]`, `notes`, `gates`, `needs`) and obtain explicit user confirmation before mutating.
4. Execute Phase 1 (bump) — prefer `--defer-publish` when CI/smoke checks must gate tagging:
   ```bash
   cutver release bump auto --defer-publish --json
   ```
5. Execute Phase 2 (closing phase) once gates are attested:
   ```bash
   cutver release publish --tag v1.3.0 --commit <SHA> --notes-file .github/releases/v1.3.0.md --json
   ```
6. If Phase 2 fails mid-publish after tagging, resume from the first unattested `[publish]` command:
   ```bash
   cutver release publish --resume --tag v1.3.0 --commit <SHA> --json
   ```

## Output Contract
- Plan summary: `current_version -> next_version`, `tag`, `channel`, affected `manifests[]`, `gates`, `needs`, `blockers`.
- Mutation summary: commit SHA, deferred vs published status, tag/floating major tag state, and `publish_commands_run`.

## References
- CLI Reference: `https://github.com/cutver/cutver/blob/main/docs/reference/cli.md`
- Pipeline & Atomicity: `https://github.com/cutver/cutver/blob/main/docs/internals/pipeline.md`
- Release Resume: `https://github.com/cutver/cutver/blob/main/docs/internals/release-resume.md`
