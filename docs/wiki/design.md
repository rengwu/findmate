---
title: Design
section: Design
updated: 2026-12-08
status: Accepted
---
# Design

Accepted on 2026-12-08 through grill-form round 2; see the [decision register](decisions/index.md) for each choice and the user's notes. Command names and file names are still the implementation's to refine. Built from the [research](research/2026-12-08-prior-systems.md).

## Shape

findmate is a folder any agent can open. It does not run its own agent and needs no app.

```text
findmate/
  AGENTS.md          entry point for every harness: rules and a task → skill table
  CLAUDE.md          @AGENTS.md
  skills/            portable Agent Skills (SKILL.md): profile/ cv/ search/ apply/
  .agents/skills  -> ../skills   (Codex, opencode)
  .claude/skills  -> ../skills   (Claude Code)
  bin/findmate       one zero-dependency Node CLI for the mechanical parts
  data/              private records, gitignored (optionally its own private git repo)
  docs/wiki/         development wiki: decisions, design, briefs
```

The skills live in the visible `skills/` folder ([FM-skills-visible](decisions/index.md)). Codex (CLI and ChatGPT app) and opencode discover them through the `.agents/skills` link, Claude Code through `.claude/skills`, and all three read `AGENTS.md` ([harness research](research/2026-12-08-harnesses.md)). The skills hold judgment: what to ask, what counts as evidence, how to tailor, how to submit safely. The CLI holds the parts that must be exact or fast: fetching sources in parallel, deduplicating, hashing, approval checks and PDF rendering. Every harness can read files and run a command, so the same workflow works from the ChatGPT app (Codex), the Claude Code app and terminal agents.

## Records

One file per thing, Markdown with flat frontmatter, so people and agents read and edit them directly and scripts parse them without a YAML library. No shared ledger that every session rewrites: listings and summaries are computed from the folders.

```text
data/
  profile/
    profile.md       career facts with sources; confirmed vs inferred vs open
    preferences.md   search criteria, hard exclusions, writing rules (salary privacy and so on)
    answers.md       confirmed reusable form answers (contact, links, authorization)
    sources/         original CVs and other evidence files
  cv/master.md       master CV source → master.pdf
  sources.md         enabled feeds/APIs, watched company ATS boards, search queries
  leads/<run>.jsonl  raw search output, one file per run
  seen               normalized URLs of leads search has already shown
  jobs/<company>--<role>/   ASCII slug; real names stay in frontmatter
    job.md           listing snapshot, status, fit notes, eligibility uncertainties
    cv.md, cv.pdf    tailored CV when the role warrants it
    packet.md        exact outgoing answers, destination, attachment
    approval.md      who approved, when, the quoted message, packet and CV hashes
    receipt.md       confirmation evidence, plus screenshots
```

Job statuses: `shortlisted → preparing → ready → approved → submitting → applied`, plus `uncertain`, `manual`, `skipped`, `closed`, `ineligible`, and after applying `interviewing`, `rejected`, `offer`. Leads that never become jobs stay in their `leads/` file; `seen` keeps them from reappearing. `submitting` is set by `findmate check` immediately before the final submit, so a crash or unclear result can never lead to a blind second attempt: from `submitting` the only ways out are `applied` (confirmation seen), `approved` (provably never sent) or `uncertain`.

## CLI

Only what must be exact or fast gets a command; everything else is an agent editing files. Per [rule-lean](decisions/index.md), add a command only when a skill would otherwise repeat fragile work.

| Command | Does |
| --- | --- |
| `findmate add --company C --title T --url U` | Create a job folder; refuse a duplicate by normalized URL or company + title. |
| `findmate ls [--status S]` | List jobs from the folders. |
| `findmate claim <key>` / `release <key>` | Atomic claim file so parallel sessions split work without collisions. Replaces findajob's SQLite registry. |
| `findmate cv <file.md>` | Markdown → HTML template → PDF through headless Chromium. The default template reproduces a LaTeX résumé look and must produce extractable, correctly ordered text for resume scanners. |
| `findmate approve <job> --quote "…" --hash H` | Record approval only when the required review hash matches the current packet and attachment hashes. Use the hash shown by `review` in the presentation the user approved. |
| `findmate search` | Fetch every source in `sources.md` concurrently (bounded pages), filter by title words and age, drop known jobs and `seen` URLs, write `leads/<time>.jsonl`, then append to `seen`. |
| `findmate review [job…]` | Print a grill-form input showing each ready packet verbatim with its review hash; used for Fungi approval and as the hash source for chat approval. |
| `findmate check <job>` | Run immediately before the final submit or send: status `approved`, hashes unchanged, no `receipt.md`, no other applied job with the same identity. On success sets `submitting`; non-zero exit blocks submission. |

## Skills

- **profile**: build and correct the profile from CVs, conversation and public work (adapted from werk's `build-user-profile`): quote evidence, never invent, keep confirmed facts apart from inferences.
- **cv**: maintain the master CV and tailored copies, render, inspect the PDF; tailoring selects and phrases supported facts and never adds claims.
- **search**: run `findmate search`, judge fit for surviving leads, verify live listings, and use the browser freely on any public board or careers page to find roles the feeds miss; add shortlisted jobs. Parallel: the CLI fetches concurrently; judgment can be split across subagents, Rex panes or extra chats through claims.
- **apply**: inspect the live form, draft the packet, present it for approval, and after explicit approval `check` → submit with whatever browser tool the harness has (browse MCP or CLI, Codex browser, Claude in Chrome) → verify the confirmation → write `receipt.md` and set `status: applied`. One attempt; an unclear outcome becomes `uncertain` and is never retried blindly. Login, CAPTCHA and payment go to the user.

## Approval

Approval is a chat message from the user naming the job. The agent records it with `findmate approve`, which binds it to the exact packet and CV bytes. Any change after approval fails `check` and needs a new review. A Fungi review form can present several ready packets with Approve per packet; its result is recorded the same way. Fungi is optional: without it, chat approval works everywhere. Email packets follow the same rule, one approval per email.
