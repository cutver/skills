---
name: cutver-mcp
description: "Trigger: cutver-mcp, cutver mcp, mcp server cutver, elicitation cutver, model context protocol cutver. Configure, operate, and troubleshoot the sibling cutver-mcp stdio server."
license: Apache-2.0
metadata:
  author: cutver
  version: "1.0"
---

## Activation Contract
Activate when asked to connect an MCP host (Claude Code/Desktop, Cursor, VS Code, Codex, Gemini CLI, Windsurf, Cline, Zed, OpenCode, Antigravity, Pi, or any stdio MCP client) to `cutver-mcp`, understand its 20 tools, or diagnose authorization/locking errors.

## Hard Rules
- Launch **`cutver-mcp` directly** in MCP host configs (`"command": "cutver-mcp"`), not `cutver mcp`, so closing stdio terminates the server cleanly without a wrapper process.
- `cutver-mcp` is a sibling binary over `cutver --root <PATH> --no-ci --json` (zero `cutver-core` coupling, zero ambient `.env` loading).
- Every tool requires an explicit `root` path and enforces `additionalProperties: false`: never pass invented `approved`, `confirm`, or `token` arguments (rejected with JSON-RPC `-32602`).
- Every mutating tool is structurally gated by `Planned -> Authorized -> Applied` via `elicitation/create` (60 s single-use bound nonce): clients without `capabilities.elicitation` receive `elicitation_unsupported` with no fallback flag or env var.
- `release_bump` supports `defer_publish` and `no_push` (`no_push: true` without `defer_publish: true` fails closed before elicitation with CLI error `bump`).
- `release_publish` refuses `notes_file: "-"` before elicitation (pass a file path instead).
- Never expose or expect `repo open` (browser launch) or external `cutver-<name>` subcommands: use `repo_url` instead.

## Decision Gates

| Need / Symptom | Action |
| :--- | :--- |
| Wire MCP host (Antigravity, Claude Code/Desktop, Codex, Gemini CLI, Pi, Cursor, VS Code, Windsurf, Cline, Zed, OpenCode) | Load `references/host-configs.md` for exact file path and JSON/TOML/CLI snippet |
| Read-only inspection | Use `release_plan`, `doctor`, `changelog_latest`, `changelog_show`, `gate_list`, `plugin_list|info|search`, `repo_url` (no lock, no elicitation) |
| Mutating operation | Use `release_bump`, `release_promote`, `release_publish`, `config_init`, `gate_attest|add|remove`, `plugin_add|update|remove|restore` (acquires per-root lock + sends `elicitation/create`) |
| `error.code == "elicitation_unsupported"` | Host did not declare `capabilities.elicitation` during `initialize`; use an elicitation-capable host or the CLI directly |
| `error.code == "busy"` | Another mutating tool holds the lock for that canonical `root`; retry after it finishes (distinct roots run in parallel) |

## Execution Steps
1. Verify both binaries ship on `PATH`:
   ```bash
   cutver --version
   cutver-mcp --version
   ```
2. Configure the user's host using the exact snippet from `references/host-configs.md` (JSON `mcpServers` for Antigravity/Claude/Pi/Cursor, TOML `[mcp_servers.cutver]` or `codex mcp add` for Codex, `servers` for VS Code, `mcp` for OpenCode).
3. Inspect server version/conformance via MCP resource `cutver://server/info` (`protocolVersion: "2025-06-18"`).

## Output Contract
- Provide the exact host-specific config path/snippet (from `references/host-configs.md`) and binary verification commands.
- When diagnosing failures, map the exact typed `error.code` (`elicitation_unsupported`, `authorization_declined`, `busy`, `invalid_root`, `bump`, `publish`, `-32602`) to its root cause.

## References
- Host configuration snippets (Antigravity, Claude Code/Desktop, Codex, Gemini CLI, Pi, Cursor, VS Code, Windsurf, Cline, Zed, OpenCode): `references/host-configs.md`
- MCP integration guide: `https://github.com/cutver/cutver/blob/main/docs/integrations/mcp.md`
- MCP tool reference (20 tools): `https://github.com/cutver/cutver/blob/main/docs/reference/mcp-tools.md`
- ADR-0010: `https://github.com/cutver/cutver/blob/main/docs/adr/0010-expose-cutver-through-a-sibling-mcp-binary.md`
