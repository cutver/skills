---
name: cutver-changelog
description: "Trigger: cutver changelog, changelog latest, cutver changelog show, extract release notes, changelog template. Extract changelogs and render MiniJinja release templates."
license: Apache-2.0
metadata:
  author: cutver
  version: "3.0"
---

## Activation Contract
Activate when asked to extract changelog entries, render MiniJinja release templates, inspect changelog context JSON, or distinguish `CHANGELOG.md` from curated `.github/releases/<tag>.md` notes.

## Hard Rules
- Never hand-edit `CHANGELOG.md` to fake a release; `cutver release bump` owns `CHANGELOG.md` generation.
- Keep the two layers distinct: `CHANGELOG.md` is Cutver's deterministic commit render; `.github/releases/<tag>.md` (when `[release_notes]` is configured) is the curated human release body.
- Use `cutver release plan --json` (`notes` field) to preview the next unreleased entry before bumping.
- When piping notes to `cutver release publish --json`, write to a file path outside the worktree (never `--notes-file -`, which `--json` refuses).

## Decision Gates

| Goal | Command |
| :--- | :--- |
| Preview unreleased entry before bumping | `cutver release plan auto --json` (read `notes`) |
| Extract latest released entry (GitHub Release body) | `cutver changelog latest` |
| Extract latest entry keeping H2 version/date header | `cutver changelog latest --include-header` |
| Extract a historical version | `cutver changelog show <version>` |
| Render with a custom MiniJinja template | `cutver changelog latest --template <path>` |
| Inspect full template context schema | `cutver changelog latest --json` |

## Execution Steps
1. Choose the target (`latest`, `show <version>`, or `release plan --json` for unreleased commits).
2. Run the extraction command (pass `--root <PATH>` if outside the repo root):
   ```bash
   cutver changelog latest --template .github/templates/cutver/RELEASE.md > "$RUNNER_TEMP/RELEASE_NOTES.md"
   ```
3. Verify the rendered file is non-empty before handing it to `cutver release publish --notes-file`.

## Output Contract
- Emit unstyled byte-for-byte markdown when stdout is redirected (or when `NO_COLOR` is set / `CLICOLOR=0`).
- Confirm non-empty output matching the intended release tag/version.

## References
- Subcommands: `cutver changelog latest`, `cutver changelog show <version>`, `cutver changelog open [TARGET]`
- Template variables & filters: `https://github.com/cutver/cutver/blob/main/docs/templates/release-notes.md`
- Machine contract: `https://github.com/cutver/cutver/blob/main/docs/internals/machine-contract.md`
