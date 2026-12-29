<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/cutver-mark-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/cutver-mark-light.svg">
  <img alt="Cutver logo: a geometric C monogram cleaved by a Larimar cyan diagonal blade" src="assets/cutver-mark-dark.svg" width="84" height="84" />
</picture>

# cutver/skills

Official agent skills for the [Cutver](https://github.com/cutver/cutver) 2.x release ecosystem —
teaching AI coding assistants (Claude Code, Cursor, Codex, Copilot, Pi, Antigravity, and others)
Cutver's canonical noun-first CLI, two-phase releases, `schemaVersion: 1` `--json` contract,
rolling Release PRs (`cutver/release-pr`), sibling MCP server (`cutver-mcp`), `[gates]`, and WASM/process plugins.

[![CI](https://github.com/cutver/skills/actions/workflows/ci.yml/badge.svg)](https://github.com/cutver/skills/actions/workflows/ci.yml)
[![Release](https://github.com/cutver/skills/actions/workflows/release.yml/badge.svg)](https://github.com/cutver/skills/actions/workflows/release.yml)
[![released with: cutver](https://img.shields.io/badge/released%20with-cutver-096270?style=flat-square&labelColor=0b0e0f&logo=git&logoColor=75ddea)](https://github.com/cutver/cutver)
[![Skills: 12](https://img.shields.io/badge/skills-12-096270?style=flat-square&labelColor=0b0e0f)](skills)
[![Cutver: 2.2+](https://img.shields.io/badge/cutver-2.2%2B-196942?style=flat-square&labelColor=0b0e0f)](https://github.com/cutver/cutver)
[![License: MIT](https://img.shields.io/badge/license-MIT-196942?style=flat-square&labelColor=0b0e0f)](LICENSE)

<p align="center">
  <a href="#installation">Install</a> •
  <a href="#skills-catalog">Catalog</a> •
  <a href="#golden-rule-for-agents">Golden rule</a> •
  <a href="#ecosystem-links">Ecosystem</a>
</p>

</div>

## Installation

Install all 12 Cutver skills into your workspace:

```bash
npx skills add cutver/skills
# or
pnpm dlx skills add cutver/skills
# or
bunx skills add cutver/skills
```

Install one specific skill:

```bash
npx skills add cutver/skills --skill cutver-release
```

---

## Skills Catalog

### Core Lifecycle

| Skill | Purpose | Common Triggers |
| :--- | :--- | :--- |
| [`cutver-init`](./skills/cutver-init/SKILL.md) | Autodiscover manifests and generate Cutver 2.x `cutver.toml` via `cutver config init`. | `cutver config init`, `onboard cutver`, `scaffold cutver` |
| [`cutver-doctor`](./skills/cutver-doctor/SKILL.md) | Diagnose manifest drift, changelog alignment (`--check-changelog`), and `.github/releases/` notes (`--check-notes`). | `cutver doctor`, `check changelog drift`, `verify manifests` |
| [`cutver-release`](./skills/cutver-release/SKILL.md) | Plan (`release plan`), cut (`release bump --defer-publish [--no-push]`), promote prerelease channels, publish (`release publish`), and `--resume`. | `cutver release plan`, `cutver release bump`, `semver bump`, `resume publish` |
| [`cutver-changelog`](./skills/cutver-changelog/SKILL.md) | Extract release notes (`changelog latest`/`show`), render MiniJinja templates, and separate `CHANGELOG.md` from `.github/releases/<tag>.md`. | `cutver changelog`, `changelog latest`, `changelog template` |
| [`cutver-open`](./skills/cutver-open/SKILL.md) | Resolve (`--print-url`) or open repository, release tag, or comparison URLs via `cutver repo open`. | `cutver repo open`, `open release tag`, `compare tags` |

### Safety, Gates & Plugins

| Skill | Purpose | Common Triggers |
| :--- | :--- | :--- |
| [`cutver-gates`](./skills/cutver-gates/SKILL.md) | Declare `[gates] require`, attest CI/smoke verdicts (`cutver gate attest`), and recover failed publishes with `--resume`. | `cutver gate`, `gate attest`, `require-gate`, `release attestations` |
| [`cutver-plugins`](./skills/cutver-plugins/SKILL.md) | Discover, pin, restore, and configure WASM (`runtime = "wasm"`) and process (`runtime = "process"`) plugins including `github-publish`. | `cutver plugin`, `plugin restore`, `github-publish`, `cutver-pdk` |

### CI/CD, Adapters & Distribution

| Skill | Purpose | Common Triggers |
| :--- | :--- | :--- |
| [`cutver-actions`](./skills/cutver-actions/SKILL.md) | Wire `cutver/setup@v1` (`plugins: true`) and two-phase `workflow_dispatch` pipelines; migrate off deprecated `cutver/release@v1`. | `cutver action`, `cutver/setup`, `github actions cutver` |
| [`cutver-release-pr`](./skills/cutver-release-pr/SKILL.md) | Configure rolling Release PRs with `cutver/release-pr@v1` (Phase A `--defer-publish --no-push`, human note preservation, Phase B `release publish`). | `cutver/release-pr`, `release pr`, `--no-push`, `adr-0011` |
| [`cutver-mcp`](./skills/cutver-mcp/SKILL.md) | Wire and troubleshoot the sibling `cutver-mcp` stdio server (19 tools, `elicitation/create`, per-root locking, `no_push`). | `cutver-mcp`, `mcp server cutver`, `elicitation cutver` |
| [`cutver-install`](./skills/cutver-install/SKILL.md) | Install `cutver` and `cutver-mcp` via winget, Scoop, Homebrew, Cargo, or `SHA256SUMS` + Cosign verified release archives. | `install cutver`, `winget cutver`, `brew install cutver` |
| [`cutver-containers`](./skills/cutver-containers/SKILL.md) | Run `cutver` and `cutver-mcp` inside Docker, Podman, or WSL Containers (`ghcr.io/cutver/cutver`). | `cutver container`, `cutver docker`, `ghcr.io/cutver/cutver` |

---

## Golden Rule for Agents

> **Read-Only Plan Before Any Mutation**: Agents operating Cutver **must always** run
> `cutver doctor --check-changelog --check-notes` and `cutver release plan auto --json` (or
> `cutver release bump auto --dry-run --json`) first to inspect the version bump, affected manifests,
> rendered notes, `[gates]`, `[needs]`, and `blockers` before mutating files, commits, or tags.

---

## Ecosystem Links

- [Cutver Engine (`cutver/cutver`)](https://github.com/cutver/cutver) — CLI, `cutver-mcp`, `cutver-core`, and `cutver-pdk`
- [Cutver Release PR Action (`cutver/release-pr`)](https://github.com/cutver/release-pr) — zero-dependency Node 24 rolling Release PR adapter
- [Cutver Setup Action (`cutver/setup`)](https://github.com/cutver/setup) — verified CLI installer for GitHub Actions runners
- [Machine Contract](https://github.com/cutver/cutver/blob/main/docs/internals/machine-contract.md) — `schemaVersion: 1` `--json` and `--report` specification

---

## License

MIT © [Cutver Contributors](https://github.com/cutver/cutver)
