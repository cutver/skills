---
name: cutver-open
description: "Trigger: cutver repo open, cutver open, open release notes, open release tag, compare tags, open cutver repo. Resolve or open repository, release tag, or tag comparison URLs."
license: Apache-2.0
metadata:
  author: cutver
  version: "3.0"
---

## Activation Contract
Activate when asked to open or print the URL for a repository remote, a release tag, or a tag comparison using `cutver repo open` or `cutver changelog open`.

## Hard Rules
- Use canonical 2.x syntax: `cutver repo open [TARGET]` (or `cutver changelog open [TARGET]`), never legacy `cutver open`.
- Pass `--print-url` (alias `--dry-run`) first in headless, SSH, container, or agent contexts to read the URL without launching a browser.
- `TARGET` grammar:
  - omitted: normalized remote URL (`git@host:owner/repo.git` -> `https://host/owner/repo`).
  - `compare` (case-insensitive): comparison view headed at `HEAD`.
  - `<base>...<head>` (three dots): comparison between two tags.
  - any other token: version templated with `[git] tag_prefix` into a release tag URL.
- Works for both GitHub and GitLab-shaped remotes (`/-/releases/<tag>`, `/-/compare/...`).

## Decision Gates

| Environment / Goal | Command |
| :--- | :--- |
| Agent / headless / inspect URL only | `cutver repo open [TARGET] --print-url` |
| Interactive desktop browser navigation | `cutver repo open [TARGET]` (optional `--browser <PROGRAM>`) |
| MCP host | Call read-only `repo_url` tool (never launches a browser) |

## Execution Steps
1. Resolve the URL cleanly first:
   ```bash
   cutver repo open --print-url
   cutver repo open 2.2.0 --print-url
   cutver repo open v2.1.0...v2.2.0 --print-url
   ```
2. Launch in a browser only when the user explicitly asked to open it interactively:
   ```bash
   cutver repo open 2.2.0
   ```

## Output Contract
- With `--print-url`: return the exact resolved URL and confirm exit code `0`.
- Without `--print-url`: report launcher exit status (`0` opened, `1` missing remote/config or launcher failure).

## References
- CLI Reference: `https://github.com/cutver/cutver/blob/main/docs/reference/cli.md`
- MCP `repo_url` tool: `https://github.com/cutver/cutver/blob/main/docs/reference/mcp-tools.md`
