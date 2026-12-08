---
title: Project discovery and terminal browser
section: Research
updated: 2026-12-08
---
# Project discovery and terminal browser

All three tools can share the same project instructions and skill bodies. On the tested versions, `AGENTS.md` alone works with default project instruction discovery. Keeping a one-line `CLAUDE.md` import provides compatibility when a parent Claude instruction file or an older client would suppress that fallback.

## Project discovery

| Harness | Project instructions | Project skills and symlinks |
| --- | --- | --- |
| Codex CLI 0.174.0 | From repository root to working directory, reads one file per level. Priority is `AGENTS.override.md`, `AGENTS.md`, then configured fallback names. The scratch prompt included the marker from `AGENTS.md` and omitted the one unique to `CLAUDE.md`. A symlinked `AGENTS.md` also loaded. | Discovers `.agents/skills/<name>/SKILL.md` from working directory up to repository root. A linked skills root worked. User skills can live in `~/.agents/skills`. [Instruction discovery](https://learn.chatgpt.com/docs/agent-configuration/agents-md) and [skill discovery](https://learn.chatgpt.com/docs/build-skills) |
| Codex in ChatGPT desktop on macOS | The bundled Codex 0.174.0-alpha.17 produced the same instruction markers from the same working directory. | The bundled binary discovered the same linked project skill. The desktop app documents local standalone skills. The experiment exercised its bundled runtime directly. [Desktop skill support](https://learn.chatgpt.com/docs/build-skills) |
| Claude Code 2.1.337 | Reads project `CLAUDE.md`, `.claude/CLAUDE.md` and `CLAUDE.local.md`. Ancestors load at startup. With default settings, 2.1.277+ falls back to `AGENTS.md` and `.claude/AGENTS.md` when no qualifying Claude instruction file exists in the working directory or an ancestor. It can load nested instructions when it reads files there. Both an explicit `@AGENTS.md` import and a symlinked `CLAUDE.md` worked locally. | Project skills live under `.claude/skills/<name>/SKILL.md`. User skills live under `~/.claude/skills`. The documentation supports linked skill folders and the scratch test also exercised a linked skills root. [Claude project instructions](https://code.claude.com/docs/en/memory) and [Claude skills](https://code.claude.com/docs/en/skills) |
| Claude desktop, local Code session | Uses the Claude Code engine and project memory for the selected folder. | Anthropic documents shared CLI and desktop settings and skills. The desktop interface was not exercised. [Desktop and CLI configuration](https://code.claude.com/docs/en/desktop) |
| OpenCode, current v2 documentation | Reads `AGENTS.md` through the project tree and falls back to `CLAUDE.md` per directory. A link between the two loads once. | Recognizes `.opencode/skills`, `.claude/skills` and `.agents/skills`. Its user locations include `~/.config/opencode/skills`, `~/.claude/skills` and `~/.agents/skills`. The upstream scanner change reports tests of symlinked skill files and cycles. Local execution and a whole-root symlink were untested because this machine has no `opencode` command on PATH. [Instructions](https://opencode.ai/docs/instructions/), [skills](https://opencode.ai/docs/skills/) and [upstream scanner verification](https://github.com/anomalyco/opencode/pull/55597) |

## Brief 1 layout recommendation

Findmate adopted the alternative tested below. The files live in `skills/`, and both harness paths link to it. [Current layout](../design.md)

Store the real skill collection at a path OpenCode and Codex both document. Expose the same directory to Claude and to anyone opening the proposed top-level `skills/` path. This takes two relative symlinks regardless of the number of skills.

```text
AGENTS.md
.agents/skills/search/SKILL.md
.claude/skills -> ../.agents/skills
skills -> .agents/skills
```

For mixed Claude configurations add `CLAUDE.md` containing exactly `@AGENTS.md`. A separate `.opencode/skills` tree adds no coverage. Keeping `skills/` as the real directory and linking both hidden paths, as proposed in the design, also passed on both installed CLIs. The layout above gives OpenCode a real documented path even if a particular build handles root symlinks differently.

## Scratch checks

A disposable Git repository held distinct markers in `AGENTS.md` and `CLAUDE.md`, a third marker in the skill description, and relative links from both hidden skill directories to `skills/`. The Claude file also imported `@AGENTS.md`. Only marker presence or absence and the local context listing were recorded.

- `codex debug prompt-input` rendered the agent instruction and skill description markers. The Claude-only marker was absent. Repeating the command with the executable at `/Applications/ChatGPT.app/Contents/Resources/codex-cli/bin/codex` gave the same result.
- In a separate Codex-only fixture, both `AGENTS.md` and `.agents/skills` were symlinks. The instruction and skill description appeared in the rendered prompt.
- `claude -p '/context all' --no-session-persistence --strict-mcp-config --setting-sources project --output-format json` listed both imported memory files and one project skill. A second fixture with the recommended layout and only `AGENTS.md` listed that file and the skill. A third fixture with a symlinked `CLAUDE.md` and only `.claude/skills` as the discovery path also listed its memory file and skill. Claude used disposable state, with nonessential traffic disabled and the model endpoint pointed at an unused loopback port. The context command required zero model turns.

## Browser from a plain terminal

`browse` 0.3.1 opened a fresh read-only tab, produced a snapshot, and closed the exact tab it returned. These were the commands as run. The numeric ID belongs to this run.

```sh
~/.local/bin/browse navigate https://example.com --readOnly --allowedOrigins '["https://example.com"]'
~/.local/bin/browse snapshot --tab 451611153
~/.local/bin/browse execute --tab 451611153 --code 'return await page.getByRole("heading", {level: 1}).innerText()'
~/.local/bin/browse tabs close --tab 451611153
```

| Command | Observed output |
| --- | --- |
| Navigate | JSON object with `tab`, `url` and `title`. The title was `Example Domain`. |
| Snapshot | Six paragraph entries and `- link "Learn more" [ref=e1]`. No heading appeared. |
| Read heading | `TimeoutError` after 10,000 ms. The CLI reported `The page has no heading.` The document title was available from navigation. |
| Close | `{"closed":[451611153]}` |

The heading read failed on the actual page. Navigation, observation and cleanup succeeded without an MCP client.
