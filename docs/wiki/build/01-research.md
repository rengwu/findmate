---
title: Brief 1: Research
section: Build
updated: 2026-12-08
status: Sent
---
# Brief 1: Research

## Goal

Establish the facts the [design](../design.md) depends on, while the user answers the design questions. No product code in this brief: the output is research pages in this wiki.

## Context

Read [prior systems](../research/2026-12-08-prior-systems.md) and the [design](../design.md) first. The design is a proposal; push back on anything your findings contradict. Reference checkouts, all read-only: `../werk`, `../findajob`, `../jstack`.

## Tasks

### 1. Job sources: `research/2026-12-08-sources.md`

For every default-enabled source in `../werk/src/backend/sources/catalog.ts` (22 RSS, 8 APIs), and the Ashby, Greenhouse and Lever board APIs (use one public company board each, for example one found in `../werk` tests or fixtures), make **one** read-only request with Node's `fetch` and record:

- HTTP status, response time, item count;
- whether items carry location, remote/arrangement, salary, posted date and a full description;
- anything that needs paging, a key, or a non-default User-Agent (use a generic one; never include personal details).

Then list the 20 scraped boards from `boards/catalog.ts` without fetching them, noting which need a browser. End with a recommended default set for a frontend/product engineer searching remote and APAC roles, with reasons.

Keep any probe script in a temporary directory outside the repo. Put only the summary table in the wiki; a raw JSON result may go under `docs/wiki/evidence/2026-12-08-sources/`.

### 2. Harness discovery: `research/2026-12-08-harnesses.md`

Find out, from each tool's current docs or `--help` and a small experiment in a scratch directory outside this repo, how each of these discovers **project instructions** and **project skills**:

- Codex CLI 0.174 (`codex`); note whether the ChatGPT desktop app's Codex uses the same locations;
- Claude Code 2.1 (`claude`, and the desktop app);
- opencode (not on PATH here; use its docs).

Answer: which file names (`AGENTS.md`, `CLAUDE.md`) and skill directories (`.agents/skills`, `.claude/skills`, `.opencode/skills`, others) each reads, and whether symlinks are followed. Recommend the smallest layout that makes `skills/` discoverable in all three. Do not install anything or change any global config.

### 3. Browser tool from a plain terminal: append to the harnesses page

Using the `browse` CLI (`~/.local/bin/browse`, not the MCP), open `https://example.com` in a new tab, take a snapshot, read the heading and close the tab you opened. Record the exact commands and output shape. This shows whether an agent without MCP support can still drive the browser. Touch no other site, tab or account.

### 4. findajob migration inventory: `research/2026-12-08-findajob-inventory.md`

Map `../findajob` onto the proposed `data/` layout in the design:

- counts by outcome (submitted with receipt, ready, researched only, manual, excluded/closed, uncertain);
- which fields in `review.json`, `receipt.json`, `research.json`, `state/job-search.json` and `profile/project-evidence.json` map to which proposed file, and what would be lost or need judgment;
- the dated user preferences in `../findajob/AGENTS.md` that belong in `data/profile/preferences.md` (list their topics only).

**Privacy:** no names, contact details, salary figures, messages or employer correspondence in the wiki. Counts, field names and file names only. Do not modify `../findajob`.

## Checks

- Every page has frontmatter (`title`, `section: Research`, `updated`) and is linked from `index.md` under a Research heading.
- `node docs/wiki/_build.mjs` and `node docs/wiki/_build.mjs --check` pass.
- No files written outside `docs/wiki/` in this repo; scratch work lives outside it.

## Off limits

Product code, `data/`, package installs, global config changes, any request beyond the bounded read-only fetches above, any write to `../findajob`, `../werk` or `../jstack`.
