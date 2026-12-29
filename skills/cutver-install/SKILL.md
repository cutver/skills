---
name: cutver-install
description: "Trigger: install cutver, setup cutver cli, winget cutver, brew install cutver, scoop install cutver, download cutver. Install cutver and cutver-mcp via package managers, Cargo, or verified release archives."
license: Apache-2.0
metadata:
  author: cutver
  version: "3.0"
---

## Activation Contract
Activate when asked to install or upgrade `cutver` (and its sibling binary `cutver-mcp`) on Windows, macOS, Linux, or CI runners.

## Hard Rules
- Detect OS and available package managers before recommending a channel.
- Current releases publish one plugin-enabled archive per target (`cutver-plugins-<version>-<slug>`) containing both `cutver` and `cutver-mcp`; Homebrew, Scoop, winget, and `ghcr.io/cutver/cutver` all ship both binaries on `PATH`.
- The lean build (no WASM plugin runtime) is built only from source via `cargo install cutver --locked`; lean builds refuse `cutver plugin <op>` with `WasmNotSupported`.
- Never pipe a downloaded archive into a shell; verify direct downloads against `SHA256SUMS` and its Cosign signature `SHA256SUMS.bundle`.
- Verify installation with both `cutver --version` and `cutver-mcp --version`.

## Decision Gates

| Environment | Command |
| :--- | :--- |
| Windows (winget) | `winget install cutver.cutver` |
| Windows (Scoop) | `scoop bucket add cutver https://github.com/cutver/scoop-bucket` then `scoop install cutver` |
| macOS / Linux (Homebrew) | `brew install cutver/tap/cutver` |
| Rust / Cargo (with WASM plugins) | `cargo install cutver --locked --features plugins` |
| Rust / Cargo (lean core, no plugins) | `cargo install cutver --locked` |
| GitHub Actions CI | `uses: cutver/setup@v1` with `plugins: true` |
| Container | `docker pull ghcr.io/cutver/cutver:latest` |

## Execution Steps
1. Detect host platform and preferred package manager.
2. Run the channel install command above (or download `cutver-plugins-<version>-<slug>.tar.gz`/`.zip` from GitHub Releases and verify `SHA256SUMS` + `SHA256SUMS.bundle` with Cosign before extracting).
3. Confirm both binaries resolve on `PATH`:
   ```bash
   cutver --version
   cutver-mcp --version
   ```

## Output Contract
- Report the install channel used, verification mechanism (package-manager hash, `SHA256SUMS` + Cosign, or Cargo lockfile), and confirmed `cutver --version` / `cutver-mcp --version` output.

## References
- Installation guide: `https://github.com/cutver/cutver/blob/main/docs/guides/installation.md`
- GitHub Releases: `https://github.com/cutver/cutver/releases`
- Cargo crate: `https://crates.io/crates/cutver`
