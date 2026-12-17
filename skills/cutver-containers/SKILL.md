---
name: cutver-containers
description: "Trigger: cutver container, cutver docker, cutver podman, cutver wslc, ghcr.io/cutver/cutver. Run Cutver and cutver-mcp inside Docker, Podman, or WSL Containers."
license: Apache-2.0
metadata:
  author: cutver
  version: "3.0"
---

## Activation Contract
Activate when asked to run `cutver` or `cutver-mcp` via Docker, Podman, WSL Containers (`wslc`), or OCI image `ghcr.io/cutver/cutver`.

## Hard Rules
- Mount the workspace to `/workspace` (`-v "$PWD:/workspace" -w /workspace`) and configure `safe.directory=/workspace` when Git ownership differs.
- Use valid image tags (no `v` prefix): `:latest`, `:<version>` (e.g. `:2.2.0`), `:<major>.<minor>` (`:2.2`), `:<major>` (`:2`), `:main`, `:sha-<sha>`.
- Plain and plugin tags (`:latest` / `:plugins`, `:2.2.0` / `:2.2.0-plugins`) point to the exact same plugin-enabled image digest; there is no `:2-plugins` or `:latest-plugins`.
- The OCI image installs both `/usr/local/bin/cutver` and `/usr/local/bin/cutver-mcp`.
- Default to read-only commands (`doctor`, `release plan`) or `--dry-run` unless the user explicitly asks to mutate.

## Decision Gates

| Runtime / Need | Invocation |
| :--- | :--- |
| Docker | `docker run --rm -v "$PWD:/workspace" -w /workspace ghcr.io/cutver/cutver:2 <cmd>` |
| Podman (rootless / SELinux) | Append `:Z` to volume mount: `-v "$PWD:/workspace:Z"` |
| WSL Containers (`wslc`) | `wslc run --rm -v "${PWD}:/workspace" -w /workspace ghcr.io/cutver/cutver:2 <cmd>` |
| Run `cutver-mcp` stdio server from container | Pass `-i --entrypoint cutver-mcp` with mounted workspace |

## Execution Steps
1. Detect available runtime (`docker`, `podman`, or `wslc`).
2. Run health check or read-only release plan first:
   ```bash
   docker run --rm -v "$PWD:/workspace" -w /workspace \
     -e GIT_CONFIG_COUNT=1 -e GIT_CONFIG_KEY_0=safe.directory -e GIT_CONFIG_VALUE_0=/workspace \
     ghcr.io/cutver/cutver:2 release plan auto --json
   ```
3. Run dry-run simulation before any mutating release bump:
   ```bash
   docker run --rm -v "$PWD:/workspace" -w /workspace \
     -e GIT_CONFIG_COUNT=1 -e GIT_CONFIG_KEY_0=safe.directory -e GIT_CONFIG_VALUE_0=/workspace \
     ghcr.io/cutver/cutver:2 release bump auto --dry-run
   ```

## Output Contract
- Provide the exact container invocation matching the user's runtime and pinned tag.
- Report stdout/stderr and exit code (`0` ok, `1` error, `2` drift).

## References
- Container guide: `https://github.com/cutver/cutver/blob/main/docs/integrations/containers.md`
- Registry: `ghcr.io/cutver/cutver`
