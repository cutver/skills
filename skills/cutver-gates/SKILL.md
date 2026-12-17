---
name: cutver-gates
description: "Trigger: cutver gate, release gates, gate attest, gate list, gate add, gate remove, require-gate, release attestations. Configure and verify Cutver release gates and closing-phase attestations."
license: Apache-2.0
metadata:
  author: cutver
  version: "1.0"
---

## Activation Contract
Activate when asked to require CI/smoke gates before release publication, write or inspect gate attestations, or troubleshoot `cutver release publish` gate refusals and `--resume` recovery.

## Hard Rules
- Declare required gates in `cutver.toml` under `[gates] require = [...]` using `cutver gate add <name>` / `cutver gate remove <name>`.
- Record verdicts with `cutver gate attest <gate> --commit <SHA> --conclusion success|failure [--run <URL>] [--json]`; never hand-craft `.cutver/attestations/*.json`.
- Never commit `.cutver/attestations/` files to git: `cutver release bump`'s clean-tree guard exempts untracked files under `.cutver/attestations/`, but refuses tracked modifications there.
- Always attest against the exact release commit SHA (`steps.cutver.outputs.commit` or merge SHA); attestations for another commit never satisfy `[gates]`.
- On a partial Phase 2 failure after tagging, resume with `cutver release publish --resume --tag <TAG> --commit <SHA>` rather than re-bumping or deleting tags.

## Decision Gates

| Goal | Command |
| :--- | :--- |
| Declare or remove a required gate in `cutver.toml` | `cutver gate add <name>` / `cutver gate remove <name>` (`--dry-run --json` to preview) |
| Record a CI / smoke verdict for a commit | `cutver gate attest <name> --commit <SHA> --conclusion success --run <URL> --json` |
| Inspect configured gates and commit verdicts | `cutver gate list [--commit <SHA>] --json` |
| Require an extra gate at publish time | `cutver release publish --tag <TAG> --commit <SHA> --require-gate <name>` |
| Resume failed `[publish]` commands or `on_post_release` | `cutver release publish --resume --tag <TAG> --commit <SHA>` |

## Execution Steps
1. Declare required gates in `cutver.toml`:
   ```bash
   cutver gate add smoke --dry-run --json
   cutver gate add smoke
   ```
2. After building and smoking artifacts from the release commit, write the attestation:
   ```bash
   cutver gate attest smoke --commit "$COMMIT" --conclusion success --run "$RUN_URL" --json
   ```
3. Verify all required gates pass before closing the release:
   ```bash
   cutver gate list --commit "$COMMIT" --json
   cutver release publish --tag "$TAG" --commit "$COMMIT" --notes-file "$NOTES_PATH" --json
   ```

## Output Contract
- List configured `[gates] require` names, per-commit conclusions, and any missing/failing gate blocking `release publish`.
- Confirm whether closing-phase attestations (`publish-<n>`, `post-release`) permit `--resume`.

## References
- CLI Reference (`gate` group): `https://github.com/cutver/cutver/blob/main/docs/reference/cli.md`
- Release Resume & Attestations: `https://github.com/cutver/cutver/blob/main/docs/internals/release-resume.md`
