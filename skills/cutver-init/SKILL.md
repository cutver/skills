---
name: cutver-init
description: "Trigger: cutver config init, cutver init, init cutver, onboard cutver, scaffold cutver, configure cutver. Autodiscover manifests and generate Cutver 2.x cutver.toml."
license: Apache-2.0
metadata:
  author: cutver
  version: "3.0"
---

## Activation Contract
Activate when asked to initialize, scaffold, onboard, or update `cutver.toml` in a repository or monorepo.

## Hard Rules
- Use canonical 2.x noun-first syntax: `cutver config init` (never `cutver init`).
- Never declare `[project]` in `cutver.toml`: removed in 1.0.0 and refused closed on load.
- Never overwrite an existing `cutver.toml` without explicit user confirmation (`--force` resets manual settings and template).
- Preview with `--dry-run --json` before mutating an existing workspace.
- Run from the repository root or pass `--root <PATH>` explicitly; never split monorepo members into separate roots unless requested.

## Decision Gates

| Situation | Command |
| :--- | :--- |
| Fresh repository (no `cutver.toml`) | `cutver config init` (add `--no-template` to skip `.github/templates/cutver/RELEASE.md`) |
| Existing `cutver.toml`, new manifests added | `cutver config init --update` (appends missing manifests without touching existing tables) |
| Rebuild `cutver.toml` from scratch | Confirm with user first, then `cutver config init --force` |
| Machine inspection / automation | Append `--dry-run --json` (`schemaVersion: 1`) |

## Execution Steps
1. Preview discovery without touching disk:
   ```bash
   cutver config init --dry-run --json
   ```
2. Check whether `cutver.toml` already exists (`cutver config init` never prompts; it exits `1` when present).
3. Run the matching command:
   ```bash
   cutver config init              # fresh repo
   cutver config init --update     # append newly discovered manifests
   ```
4. Validate the resulting configuration and manifests:
   ```bash
   cutver doctor --check-changelog
   ```

## Output Contract
- Report discovered manifest paths and kinds (`cargo-package`, `json`, `pyproject`, `gradle`, `toml`, `plugin`).
- Summarize generated `cutver.toml` tables (`[[manifest]]`, `[changelog]`, `[git]`).
- Confirm `cutver doctor --check-changelog` exit status (`0` healthy, `1` config error, `2` drift).

## References
- CLI command: `cutver config init [--update] [--force] [--no-template] [--dry-run] [--json] [--root <PATH>]`
- Configuration reference: `https://github.com/cutver/cutver/blob/main/docs/reference/configuration.md`
- Manifest reference: `https://github.com/cutver/cutver/blob/main/docs/reference/manifests.md`
