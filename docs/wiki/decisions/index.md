---
title: Decisions
section: Decisions
updated: 2026-12-08
---
# Decisions

Accepted decisions with their source. The [design](../design.md) describes how they fit together. Round 2 accepted every recommendation offered; the user's notes are quoted.

| ID | Decision | Source |
| --- | --- | --- |
| FM-jstack | Project records live in this jstack wiki; work runs through jstack `orchestrate`, with decisions asked through `grill-form`. | User, 2026-12-08 |
| FM-lean | jstack `rule-lean` applies to all findmate work (“rule-lean applies. keep it lean.”): simplest complete solution, no speculative commands, options or machinery; remove what a change makes unnecessary. Briefs and reviews hold the implementation to it. | User, 2026-12-08 |
| FM-implementor | The implementor is Codex CLI with its default launch settings (`codex`), in a Rex pane beside the orchestrator. | User, grill-form round 1, 2026-12-08 |
| FM-git | findmate is a local git repository with no remote; the implementor commits after review. | User, grill-form round 1, 2026-12-08 |
| FM-audience | Shareable: the tool stays generic; everything specific to the user (preferences, writing rules, history) lives in `data/`, never in skills or `AGENTS.md`. | Round 2, #4 |
| FM-data | Private data lives in `findmate/data/`, gitignored; it may become its own private git repository. | Round 2, #5 |
| FM-format | Records are Markdown with flat `key: value` frontmatter, one file per record, no shared ledger; summaries are computed from the folders. | Round 2, #6 |
| FM-language | The CLI and scripts are Node with zero dependencies. | Round 2, #7 |
| FM-cv-render | CVs are Markdown → HTML/CSS → PDF through headless Chromium. “default style should be latex-style. make sure its resume-scanner friendly”: the default template looks like a LaTeX résumé and produces real, correctly ordered, extractable text. | Round 2, #8 |
| FM-cv-tailor | A master CV, plus a tailored copy per job only when the role warrants it. Tailoring selects and rephrases supported facts and never adds claims. | Round 2, #9 |
| FM-cv-look | The default template matches the user's current CV (an sb2nov-style LaTeX résumé: Latin Modern serif, small-caps section rules, two-column entry headers, nested bullets). Private source file noted in conversation; not copied here. | Round 2, #10 |
| FM-sources | Search uses job feeds/APIs, watched companies' ATS boards (Ashby, Greenhouse, Lever) and agent web search with live-listing checks. “the searcher agent has browser use. let it go wild.”: the search agent may browse any public board freely; no scrapers are built into the CLI. | Round 2, #11 |
| FM-parallel | The CLI fetches sources concurrently; agents split judgment and preparation through claim files, using whatever parallelism their harness offers. No launcher for now. | Round 2, #12 |
| FM-coordination | One computer at a time: atomic claim files plus the pre-submit hash check replace findajob's SQLite registry. | Round 2, #13 |
| FM-autonomy | Agents research, shortlist and prepare complete packets on their own and bring finished applications for approval, asking only for genuinely missing facts. | Round 2, #14 |
| FM-approval | Approval by chat message naming the job, and by a Fungi review form with Approve per packet. Both are recorded with `findmate approve`. | Round 2, #15 |
| FM-email | Email applications and recruiter replies are in scope; each email is its own packet with its own approval, sent with the harness's mail tool. | Round 2, #16 |
| FM-tracking | After applying, statuses (`interviewing`, `rejected`, `offer`) and notes only. | Round 2, #17 |
| FM-findajob | Import the profile, preferences and full application history (for duplicate prevention); `../findajob` stays as a read-only archive. | Round 2, #18 |
| FM-werk | findmate supersedes werk for the user's own search; reuse its source list and profile rules; werk is left untouched. | Round 2, #19 |
| FM-skills-visible | Skills live in a visible top-level `skills/` folder; `.agents/skills` and `.claude/skills` are relative symlinks to it so Codex, opencode and Claude Code still discover them. Supersedes the post-Brief-1 choice of a real `.agents/skills/`. User: “why are the findmate skills outside of the findmate folder? relocate them into findmate folder itself. it should be self-contained.” | User, 2026-12-08 |
