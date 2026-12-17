---
name: cutver-doctor
description: "Trigger: cutver doctor, doctor, check changelog drift, check release notes, verify manifests, release health check. Diagnose manifest, changelog, and release-notes health."
license: Apache-2.0
metadata:
  author: cutver
  version: "3.0"
---

## Activation Contract
Activate when asked to validate `cutver.toml`, detect manifest version drift, verify changelog/tag alignment, or audit `.github/releases/<tag>.md` notes.

## Hard Rules
- Run `cutver doctor` before every mutating release operation.
- Treat exit codes strictly by contract:
  - `0`: Healthy — no drift, valid config, and requested checks passed.
  - `1`: Fatal error — invalid `cutver.toml` (including removed `[project]`), unreadable manifest, missing/unloaded plugin (`WasmNotSupported` in lean builds), or git/changelog read failure.
  - `2`: Drift — manifest version mismatch, template sink mismatch, changelog/tag mismatch (`--check-changelog`), or missing/empty release notes (`--check-notes`).
- `doctor` is read-only for repository files and never runs `[preflight]`, `[hooks]`, or `[publish]` commands, though configured manifest plugins may execute to read versions.
- Never claim `cutver config init --update` fixes a broken entry: it only appends undeclared manifests.

## Decision Gates

| Check Needed | Command |
| :--- | :--- |
| Manifest & config sync only | `cutver doctor` |
| Pre-release check (manifests + changelog + notes) | `cutver doctor --check-changelog --check-notes` |
| Machine / CI / agent parsing | Append `--json` (`schemaVersion: 1`; exit `2` still emits valid JSON on stdout) |
| Target another directory | Pass `--root <PATH>` |

## Execution Steps
1. Run diagnostics at the repository root:
   ```bash
   cutver doctor --check-changelog --check-notes --json
   ```
2. Branch on exit code:
   - `0`: Proceed to `cutver release plan` or release execution.
   - `1`: Read the typed error message (`{code, exitCode, message}` on stderr in `--json` mode) and repair the named config key, manifest, or plugin.
   - `2`: Inspect reported drift; align divergent manifests, regenerate template sinks from their template, or write missing `.github/releases/<tag>.md` files.
3. Re-run `cutver doctor --check-changelog --check-notes` to verify exit `0`.

## Output Contract
- State health status (`Healthy` | `Error` | `Drift`) and exact exit code.
- List every divergent manifest path/version, changelog mismatch, or missing release notes file.
- Provide the concrete remediation step without mutating silently.

## References
- CLI command: `cutver doctor [--check-changelog] [--check-notes] [--json] [--root <PATH>]`
- Machine contract & exit codes: `https://github.com/cutver/cutver/blob/main/docs/internals/machine-contract.md`
