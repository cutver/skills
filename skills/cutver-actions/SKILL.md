---
name: cutver-actions
description: "Trigger: cutver action, cutver/setup, cutver/release, github actions cutver, ci release workflow. Wire Cutver into GitHub Actions using cutver/setup, two-phase CLI, or cutver/release-pr."
license: Apache-2.0
metadata:
  author: cutver
  version: "4.0"
---

## Activation Contract
Activate when asked to wire Cutver into GitHub Actions CI/CD workflows, install Cutver on runners, or choose between direct `workflow_dispatch` releases and rolling Release PRs.

## Hard Rules
- Never propose `cutver/release@v1` for a new workflow: it is deprecated and cannot separate bump from closing-phase publish.
- Always pass `plugins: true` on `cutver/setup@v1`: current releases publish the plugin-enabled archive (`cutver-plugins-*`), and omitting it fails to resolve a lean archive.
- Pin `cutver/setup` by 40-char commit SHA (`uses: cutver/setup@<sha>`) when supply-chain reproducibility matters.
- State `cutver/setup` verification boundaries accurately: `verify-checksum: true` (default) checks `SHA256SUMS` before extracting, does **not** verify the Cosign signature (`SHA256SUMS.bundle`), and skips verification on tool-cache hits (`cache: false` disables cache).
- Use canonical 2.x commands (`cutver release bump`, `cutver release publish`, `cutver plugin restore`, `cutver doctor --check-changelog`).
- When a repository cuts its own CLI release, build from the checked-out commit and prepend `target/release` to `$GITHUB_PATH` instead of downloading a published binary.

## Decision Gates

| Topology | Recommended Path |
| :--- | :--- |
| Protected `main` without bot push bypass (Release PRs) | Use `cutver/release-pr@v1` (load `cutver-release-pr` skill) |
| Manual bot-driven release (`workflow_dispatch`, build/smoke before tag) | Two-phase CLI: `cutver release bump --defer-publish` -> build/smoke/attest -> `cutver release publish` |
| PR health check only | `cutver/setup@v1` (`plugins: true`) + `cutver doctor --check-changelog` |
| Existing repo still on `cutver/release@v1` | Report deprecation and migrate to two-phase CLI commands or `cutver/release-pr@v1` |

## Execution Steps
1. Check out full history (`fetch-depth: 0`) using a GitHub App token (`actions/create-github-app-token@v3`) when commits/tags must trigger downstream workflows or bypass branch rulesets.
2. Install Cutver and hydrate declared plugins:
   ```yaml
   - uses: cutver/setup@v1
     with:
       plugins: true
   - run: cutver plugin restore
   - run: cutver doctor --check-changelog
   ```
3. Phase 1 — bump and defer tag/publish (`--dry-run` for rehearsal):
   ```bash
   cutver release bump "${LEVEL:-auto}" --defer-publish
   ```
4. Build, sign, smoke-test, and attest `[gates]` (`cutver gate attest <gate> --commit "$COMMIT" --conclusion success`) on the commit reported in `steps.cutver.outputs.commit`.
5. Phase 2 — render notes outside the worktree (`$RUNNER_TEMP`) and close the release:
   ```bash
   cutver changelog latest --template .github/templates/cutver/RELEASE.md > "$RUNNER_TEMP/RELEASE_NOTES.md"
   cat "$RUNNER_TEMP/RELEASE_NOTES.md" | cutver release publish --tag "$TAG" --commit "$COMMIT" --notes-file -
   ```
6. Upload release assets and promote the draft GitHub Release created by `github-publish` (`draft = true`).

## Output Contract
- Valid GitHub Actions YAML using 2.x CLI commands, `fetch-depth: 0`, and `plugins: true`.
- Separate prepare and publish phases linked by `commit` and `needs:`.
- Zero `cutver/release@v1` steps in new workflows; secrets never echoed.

## References
- GitHub Actions guide: `https://github.com/cutver/cutver/blob/main/docs/integrations/github-actions.md`
- Production workflow: `https://github.com/cutver/cutver/blob/main/docs/integrations/production-release-workflow.md`
- Migration from `cutver/release`: `https://github.com/cutver/cutver/blob/main/docs/integrations/migrating-from-the-release-action.md`
- Release PR workflow: `https://github.com/cutver/cutver/blob/main/docs/integrations/release-pr-workflow.md`
