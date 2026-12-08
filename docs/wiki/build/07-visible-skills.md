---
title: Brief 7: Visible skills folder
section: Build
updated: 2026-12-08
status: Sent
---
# Brief 7: Visible skills folder

## Goal

The skills live in a visible `skills/` folder at the findmate root, so the project reads as self-contained. Every harness still discovers them.

## Decisions that apply

[FM-skills-visible](../decisions/index.md), FM-lean. Evidence: [harness research](../research/2026-12-08-harnesses.md). The layout with a real `skills/` and links from both hidden paths passed in both installed CLIs.

## Behavior

- `git mv .agents/skills skills`, then relative symlinks `.agents/skills -> ../skills` and `.claude/skills -> ../skills`.
- Point every reference at `skills/…`: the AGENTS.md task table, skill cross-references, the CLI help or tests if they mention the path, and the wiki pages that describe the current layout. Historical run records stay as written.
- `.gitignore` still ignores only `.agents/jstack/orchestrate/` (and `data/`, the generated reader), never `.agents/skills`.

## Checks

- Codex (`codex debug prompt-input`) and Claude Code (`/context all`, disposable settings as in Brief 1) discover all four skills from the findmate root.
- `node --test`, check-reports, wiki build and `--check`.
- `git ls-files` shows the four SKILL.md files under `skills/` and both links tracked as symlinks.

## Off limits

Skill content changes, other restructuring.
