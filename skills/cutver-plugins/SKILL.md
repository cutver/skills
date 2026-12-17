---
name: cutver-plugins
description: "Trigger: cutver plugin, cutver wasm plugin, cutver process plugin, plugin add, plugin restore, github-publish, cutver-pdk. Manage and configure Cutver WASM and process plugins."
license: Apache-2.0
metadata:
  author: cutver
  version: "1.0"
---

## Activation Contract
Activate when asked to search, install, restore, update, remove, or configure Cutver plugins (`[plugins.<name>]`), choose between WASM and process runtimes, or configure `github-publish`.

## Hard Rules
- WASM plugins (`runtime = "wasm"`) require a plugin-enabled `cutver` build (`cutver-plugins-*`, package managers, OCI image, or `cargo install cutver --features plugins`); lean builds fail closed with `WasmNotSupported`.
- Keep `source` and SHA-256 `hash` pinned in `cutver.toml` as the single source of truth; in CI always hydrate the cache with `cutver plugin restore` instead of pinning plugin versions in workflow YAML.
- Declare least-privilege capability grants explicitly under `[plugins.<name>.permissions]` (`network`, `env`, `filesystem`); Cutver fails closed when a granted env var is unset at invocation time.
- When using `github-publish` in a workflow that uploads release assets afterward, ALWAYS set `draft = true` under `[plugins.github-publish.config]` and promote the draft only after asset upload succeeds.
- Preview mutating plugin operations with `--dry-run --json` before applying.

## Decision Gates

| Slot / Task | Choice / Command |
| :--- | :--- |
| Custom manifest format | `manifest.v1` capability |
| Pre-bump / post-bump / post-release hooks (e.g. `github-publish`) | `lifecycle.v1` capability (`events = ["on_pre_bump", "on_post_release"]`) |
| Custom changelog rendering | `changelog.v1` capability |
| Custom SemVer deduction | `versioning.v1` capability |
| Runtime selection | `runtime = "wasm"` (sandboxed Extism/Wasmtime, portable) vs `runtime = "process"` (timeout-bounded executable in any language over JSON stdio) |
| Discover / install / hydrate in CI | `cutver plugin search` -> `cutver plugin add <name> --dry-run` -> `cutver plugin restore` in CI |

## Execution Steps
1. Discover or inspect plugins from the registry:
   ```bash
   cutver plugin search --json
   cutver plugin info github-publish --json
   ```
2. Preview and install into `cutver.toml` + local cache:
   ```bash
   cutver plugin add github-publish --dry-run
   cutver plugin add github-publish
   ```
3. In CI workflows, restore exact pinned artifacts and verify health:
   ```bash
   cutver plugin restore
   cutver plugin list --json
   cutver doctor --check-changelog
   ```

## Output Contract
- List configured plugin names, runtimes (`wasm` | `process`), capabilities, pinned digests, and required permission grants.
- Confirm `cutver plugin list` and `cutver doctor` status.

## References
- Plugin Overview: `https://github.com/cutver/cutver/blob/main/docs/guides/plugin-overview.md`
- Process Runtime: `https://github.com/cutver/cutver/blob/main/docs/guides/plugin-process-runtime.md`
- Authoring & Reference: `https://github.com/cutver/cutver/blob/main/docs/reference/plugins.md`
- Reference `github-publish` plugin: `https://github.com/cutver/cutver/blob/main/docs/guides/plugin-github-publish.md`
