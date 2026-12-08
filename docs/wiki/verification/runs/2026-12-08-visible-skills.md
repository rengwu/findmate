---
title: Visible project skills
section: Verification
updated: 2026-12-08
result: Passed
---
# Visible project skills

Codex and Claude Code each discovered all four findmate skills from the project root. The skill files now live in `skills/`. The staged layout was checked against revision `7550ff91bc48a9e964e64634b200bb5522312f3d`. [Brief 7](../../build/07-visible-skills.md)

| Check | Observed | Result |
| --- | --- | --- |
| Tracked files | `git ls-files --stage` listed four regular `SKILL.md` files under `skills/` and two symlinks with mode `120000`. Both links contain `../skills`. Each skill's Git blob matched its previous revision and its working copy. | Passed |
| Relocation | Exported the six staged entries into a fresh directory. Both hidden paths resolved inside the export, and all eight lookups reached the corresponding visible files. All four links in the project's `AGENTS.md` also resolved. | Passed |
| Codex CLI 0.174.0 | With network access denied, `codex debug prompt-input` listed each project skill exactly once. Each entry's root resolved to this repository's `skills/` directory. | Passed |
| Claude Code 2.1.339 | With disposable settings and network access denied, `/context all` listed `apply`, `cv`, `profile` and `search` as project skills. The command used zero model turns. | Passed |
| Project tests | On Node 24.22.3, `node --test` passed all 40 tests with zero skips. | Passed |
| Wiki | The report checker accepted all 8 verification runs. The wiki built and checked all 23 pages and their internal links. | Passed |

OpenCode was unavailable on this machine. Desktop app discovery was outside this CLI check.
