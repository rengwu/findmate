---
title: Brief 4: Search
section: Build
updated: 2026-12-08
status: Sent
---
# Brief 4: Search

## Goal

`bin/findmate search` fetches every configured source concurrently and writes the new, plausibly relevant leads to one file. The `search` skill turns leads, plus whatever the agent finds by browsing, into shortlisted jobs.

## Decisions that apply

FM-lean, FM-sources (“the searcher agent has browser use. let it go wild.”), FM-parallel, FM-coordination, FM-autonomy, FM-language. Evidence: [source probe](../research/2026-12-08-sources.md).

## Behavior

### `data/sources.md`

Frontmatter holds the only hard filters the CLI applies: `include` and `exclude` (comma-separated, case-insensitive substrings matched against the title) and `max_age_days`. The body lists sources, one per `- ` line, and other lines are ignored:

```text
- himalayas frontend
- remotive
- workingnomads
- rss https://weworkremotely.com/categories/remote-programming-jobs.rss
- ashby linear
- greenhouse cloudflare
- lever palantir
```

Types: `rss` (RSS and Atom, tolerant of the malformed XML seen in the probe), `himalayas`, `remotive`, `workingnomads`, `remoteok`, `ashby`, `greenhouse`, `lever`. Port the normalizers from `../werk/src/backend/sources/` (same author, MIT), keeping only what these types need. No other types until a search needs them.

### `search`

- Fetch all sources concurrently with a small cap, one timeout per request, and a generic User-Agent. A failing source is reported and doesn't stop the others.
- Normalize each item to: `source`, `company`, `title`, `url`, `location`, `remote`, `salary`, `posted`, `description` (plain text, trimmed to a sensible length).
- Drop items that fail the filters, items older than `max_age_days` when a date exists, duplicates within the run, items matching an existing job (the same identity rules as `add`), and items already in `seen`.
- Write the survivors to `data/leads/<UTC timestamp>.jsonl` and append their identities to `data/seen` (one normalized URL per line), so the next run shows only new leads. Unjudged leads stay recoverable from their leads file. There is no skip command.
- Print one line per source (count or error), then the leads file path and total.

### `search` skill: `.agents/skills/search/SKILL.md`

- Read `data/profile/` (criteria, authorization, exclusions) and `data/sources.md`. Run `bin/findmate search`. Judge each lead against the profile, open the official listing to confirm it is live, where it hires and how to apply, and `bin/findmate add` the ones worth preparing, with fit notes and open eligibility questions in the job.md body.
- Beyond the feeds, use the browser freely: public job boards (the probe's starting list for the user's markets), company careers pages, ATS boards, web search. Add companies worth watching to `data/sources.md` as `ashby`/`greenhouse`/`lever` lines.
- Parallel work: a coordinator can split a leads file by line ranges among subagents, panes or chats. Uncoordinated sessions `claim company:<slug>` before researching an employer and skip employers someone else holds.
- Never invent listing facts. A broad "remote" is not eligibility. Hiring country comes from the official listing.

## Checks

- `node --test` with fictional fixtures: each normalizer; filters; age cutoff; dedupe within the run, against jobs and against `seen`; one failing source alongside successful ones (a local `node:http` server can stand in for RSS). No network in tests.
- One bounded live run with the five recommended default sources and a fictional `include` filter, outside the repo (`FINDMATE_DATA` in a temp dir). Report per-source counts and wall time, then a second run showing zero repeats.
- Codex and Claude Code discover the `search` skill.
- Run record, check-reports, wiki build and `--check`. Report the added lines.

## Off limits

Scraping boards in the CLI, scheduling, scoring or ranking in the CLI (judgment is the agent's), the user's real `data/`, new dependencies.
