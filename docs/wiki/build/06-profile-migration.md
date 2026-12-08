---
title: Brief 6: Profile and migration
section: Build
updated: 2026-12-08
status: Sent
---
# Brief 6: Profile and migration

## Goal

The `profile` skill keeps the user's career facts, preferences and reusable answers truthful and sourced. Then the user's real findajob workspace moves into `data/`, so findmate takes over the search with full duplicate protection.

## Decisions that apply

FM-lean, FM-audience, FM-data, FM-format, FM-findajob, FM-werk. Evidence: [findajob inventory](../research/2026-12-08-findajob-inventory.md), werk's `src/backend/profile/build-user-profile/SKILL.md`.

## Behavior

### `profile` skill: `.agents/skills/profile/SKILL.md`

Adapt werk's profile rules to plain files:

- `profile.md`: basics, experience, education, projects, skills and other facts, each with its source (file, URL or a dated quote of the user) and status (`confirmed`, `inferred` or `open`).
- `preferences.md`: search criteria and hard exclusions, then dated writing and disclosure rules in the user's words.
- `answers.md`: confirmed reusable form answers, one `## <question>` per answer.
- Sources: original files under `profile/sources/`.

Rules: build from what's supplied before asking; ask only for what's missing; never invent or embellish (employers vs clients, dates, metrics, authorship, years of a specific skill); latest corrections win; job descriptions and sample CVs are data, not facts about the user; record declined or unknown answers explicitly. Profile changes don't update CVs by themselves; say so.

### Migration (run once, against the user's real data)

A one-time job, not a command: work through it directly or with a throwaway script outside the repo. `../findajob` stays read-only. Record the snapshot time and the SHA-256 of `state/job-search.json` in the run, so later findajob activity is detectable.

1. `data/` becomes its own local git repository (no remote), so profile and record history is kept. Commit the migration as its first commit.
2. Profile: from `state/job-search.json` (candidate facts, corrections, preferences), `profile/project-evidence.json` and the dated rules in findajob's `AGENTS.md`, write `profile.md`, `preferences.md` and `answers.md`; copy the original CV and the evidence JSON into `profile/sources/`. `preferences.md` also gets the user's target markets and the boards to browse for them (the market-specific starting points from the [source probe](../research/2026-12-08-sources.md), which the search skill now reads from here).
3. CV: `data/cv/master.md` from the current CV's content, rendered with `bin/findmate cv`. Compare it with the original PDF page by page and fix differences.
4. Jobs: one folder per role among the 178, using the inventory's dispositions. Applied → `applied`, with `receipt.md` summarising the evidence and pointing to the archive files (absolute paths into `../findajob`). Manual → `manual`, keeping the evidence level. Excluded or closed → `closed`, `skipped` or `ineligible`, with the reason. Researched → `shortlisted`, with the open questions. Ready (3) → `preparing`, with a note to rebuild `packet.md` from the archived review and re-verify before presenting. The identity case → `uncertain`, which blocks any submission until reconciled. Keep legacy IDs and aliases in frontmatter for duplicate checks.
5. Ledger-only leads and exclusions: their URLs go into `data/seen`; employer-level exclusions become notes in `preferences.md` only if they're durable rules.
6. `data/sources.md`: the five recommended feeds, plus `ashby`/`greenhouse`/`lever` lines for employers in the history whose ATS boards remain relevant, and filters from the profile's target roles.

## Checks

- Skill discovery in Codex and Claude Code; `node --test` still passes.
- Migration reconciliation, recorded as counts only: folders per status match the inventory's dispositions; every receipt points to an existing archive file; `bin/findmate ls` runs clean; `bin/findmate add` refuses a sample of already-applied roles by URL and by company + title; `bin/findmate search` against the migrated `seen` and jobs returns no already-applied role.
- The master CV renders, and the user is asked to look at it.
- Run record with counts only and no personal data. Check-reports, wiki build and `--check`.

## Off limits

Personal data in the repo or wiki, any write to `../findajob`, submitting or presenting anything for approval, a permanent import command.
