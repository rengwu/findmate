---
title: findmate
updated: 2026-12-08
---
# findmate

A lightweight, file-based job-search system: private records plus portable skills and a small CLI, driven by any agent (ChatGPT/Codex app, Claude Code, terminal agents with a browser tool).

## Start here

- [Design](design.md): accepted shape, records, CLI, skills and approval.
- [Decisions](decisions/index.md)
- [Open questions](open-questions.md)

## Research

- [Prior systems](research/2026-12-08-prior-systems.md)
- [Job source probe and recommended defaults](research/2026-12-08-sources.md)
- [Project discovery and terminal browser](research/2026-12-08-harnesses.md)
- [findajob migration inventory](research/2026-12-08-findajob-inventory.md)
- [Brief 1 verification run](verification/runs/2026-12-08-research.md)

## Build

Briefs for the implementor, in order:

- [Brief 1: Research](build/01-research.md): live sources, harness discovery, browser CLI, findajob inventory.

All planned briefs are complete and committed; later briefs follow the list:

2. [Brief 2: Skeleton and records](build/02-skeleton.md): `AGENTS.md`, `bin/findmate` with `add`, `ls`, `claim`/`release`, `approve`, `check`; `node --test` with fictional data. [Verification run](verification/runs/2026-12-08-skeleton.md)
3. [Brief 3: CV](build/03-cv.md): LaTeX-look HTML template matching the current CV, bundled Latin Modern, `findmate cv` through headless Chromium, the `cv` skill, scanner-readability check. [Verification run](verification/runs/2026-12-08-cv.md)
4. [Brief 4: Search](build/04-search.md): `data/sources.md`, ported feed/API/ATS normalizers, concurrent `findmate search` with filters, dedupe and `seen`; the `search` skill with free browser use and claim-based parallel work. [Verification run](verification/runs/2026-12-08-search.md)
5. [Brief 5: Apply](build/05-apply.md): `packet.md` format, `findmate review` for Fungi approval, the `apply` skill (prepare, present, submit once, receipt), end to end against a local fictional form. [Verification run](verification/runs/2026-12-08-apply.md)
6. [Brief 6: Profile and migration](build/06-profile-migration.md) covers the `profile` skill, master CV and private application history. [Profile and CV checkpoint](verification/runs/2026-12-08-profile-cv.md) · [Migration verification](verification/runs/2026-12-08-migration.md)
7. [Brief 7: Visible skills folder](build/07-visible-skills.md) moves all four skills to `skills/`, with discovery links at `.agents/skills` and `.claude/skills`. [Verification run](verification/runs/2026-12-08-visible-skills.md)
