# `cutver-mcp` Host Configuration Examples

All hosts launch `cutver-mcp` directly over stdio (never via `cutver mcp`). Pass
`["--cutver", "/path/to/cutver"]` in `args` when you need to pin a specific `cutver` binary instead of
resolving `cutver` from `PATH`.

> **Elicitation requirement:** Read-only tools (`release_plan`, `doctor`, `changelog_*`, `gate_list`,
> `plugin_list|info|search`, `repo_url`) work in every MCP client. Mutating tools (`release_bump`,
> `release_publish`, `config_init`, `gate_*`, `plugin_*`) require the host to advertise
> `capabilities.elicitation`; hosts without it receive a typed `elicitation_unsupported` refusal.

---

## Antigravity CLI / IDE

Global config (`~/.gemini/config/mcp_config.json`) or inside a plugin (`plugins/<name>/mcp_config.json`):

```json
{
  "mcpServers": {
    "cutver": {
      "command": "cutver-mcp",
      "args": []
    }
  }
}
```

---

## Claude Code

CLI registration:

```bash
claude mcp add cutver -- cutver-mcp
```

Or shared project file (`.mcp.json` at repository root):

```json
{
  "mcpServers": {
    "cutver": {
      "command": "cutver-mcp",
      "args": []
    }
  }
}
```

---

## Claude Desktop

`claude_desktop_config.json` (`~/Library/Application Support/Claude/claude_desktop_config.json` on macOS,
`%APPDATA%\Claude\claude_desktop_config.json` on Windows):

```json
{
  "mcpServers": {
    "cutver": {
      "command": "cutver-mcp",
      "args": []
    }
  }
}
```

---

## OpenAI Codex CLI

CLI registration:

```bash
codex mcp add cutver -- cutver-mcp
```

Or TOML config (`~/.codex/config.toml` or trusted project `.codex/config.toml`):

```toml
[mcp_servers.cutver]
command = "cutver-mcp"
args = []
```

---

## Pi Coding Agent

Global (`~/.pi/agent/mcp.json`) or project root (`.mcp.json`); run `/reload` in an active Pi session
after editing:

```json
{
  "mcpServers": {
    "cutver": {
      "command": "cutver-mcp",
      "args": []
    }
  }
}
```

---

## Cursor

Project (`.cursor/mcp.json`) or global (`~/.cursor/mcp.json`):

```json
{
  "mcpServers": {
    "cutver": {
      "command": "cutver-mcp",
      "args": []
    }
  }
}
```

---

## VS Code / GitHub Copilot

Workspace `.vscode/mcp.json`:

```json
{
  "servers": {
    "cutver": {
      "type": "stdio",
      "command": "cutver-mcp",
      "args": []
    }
  }
}
```

---

## OpenCode

Project or user `opencode.json`:

```json
{
  "mcp": {
    "cutver": {
      "type": "local",
      "command": ["cutver-mcp"]
    }
  }
}
```
