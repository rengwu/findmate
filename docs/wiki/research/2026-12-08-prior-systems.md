---
title: Prior systems
section: Research
updated: 2026-12-08
---
# Prior systems

What findmate can take from werk, findajob and jstack, observed on 2026-12-08. Measurements are from the local checkouts; no personal data is copied here.

## findajob (Codex-driven, approval-gated applications)

A private workspace driven from ChatGPT/Codex chats with the `job-application-review` skill installed in `~/.codex/skills`.

| Part | Observed |
| --- | --- |
| Records | `state/job-search.json` (268 KB, 23 top-level keys mixing facts, history, policy and session notes), `state/application-review-data.json` (280 KB panel data), `state/peer-state.sqlite3` (7 MB registry). |
| Applications | 170 company folders, about 500 files: 162 `research.json`, 50 `review.json`, 53 receipts plus screenshots, and stray `approval-*`, `outcome-*`, `duplicate-check-*` variants. |
| Coordination | `peer_state.py` (855 lines) plus a 101-line protocol: employer reservations, role claims, fencing tokens, guarded JSON writes, evidenced handoffs. Built so several equal chats could work in parallel without duplicate applications. |
| Approval | Packet = exact outgoing fields + CV path + SHA-256 + scope. Approved from a ChatGPT inline widget (`window.openai.sendFollowUpMessage`) or a chat message. |
| Submission | Browser tool fills the ATS form; receipt = confirmation page/screenshot or provider email ID. |
| CV | One corrected PDF, patched in place with pypdf (`scripts/update_resume.py`). |
| Rules | `AGENTS.md` accumulated dated user preferences (salary privacy, availability wording, confident writing, evidence selection) beside workflow rules. |

**Keep:** exact-packet approval with attachment hash; never retry an uncertain submission; check receipts before sending; one folder per role; candidate preferences as durable rules; verify live listings before preparing.

**Drop:** the monolithic ledgers (a shared file every session rewrites is what made guarded writes necessary); the SQLite registry and fencing protocol (heavy for one computer); the host-specific widget as the only approval surface; mixing user preferences with workflow rules in `AGENTS.md`; per-attempt file variants.

## werk (Electron app)

A desktop app for discovery, fit assessment, cover letters and a master LaTeX CV, with an embedded pi agent. About 6,000 lines of backend TypeScript plus React UI, Electron, packaging and a Windows Go sandbox.

| Part | Observed |
| --- | --- |
| Sources | `src/backend/sources/catalog.ts`: 22 RSS feeds and 8 JSON APIs on by default (Remote OK, Remotive, Jobicy, Himalayas, Working Nomads, 4 Day Week, Arbeitnow DE/UK); Ashby, Greenhouse and Lever company boards; 20 scraped public boards off by default. Connectors in `connectors.ts` and `discovery.ts`. |
| Matching | Deterministic criteria, eligibility, deduplication and job quality (`src/backend/matching/`, ~860 lines). |
| Profile | `build-user-profile/SKILL.md`: evidence-quoted, attributed edits; facts vs inferences vs open items; never invent. |
| CV | Master LaTeX generated from the profile, compiled with Tectonic inside an OS sandbox because LaTeX is untrusted input. No per-job CVs. |
| Boundary | Never submits or contacts anyone (a werk product rule). |

**Keep:** the source catalog and the Ashby/Greenhouse/Lever endpoints; profile evidence rules; deterministic pre-filtering before model judgment; a master CV.

**Drop:** the app shell, database, embedded agent runtime and LaTeX toolchain. In findmate the user's own agent is the runtime.

## jstack

- `wiki`: Markdown is authoritative, flat `key: value` frontmatter, offline HTML reader from one builder file, Node 22+ only.
- `orchestrate`: orchestrator and implementor sessions exchanging mail files; briefs in `docs/wiki/build/`.
- `stack-contract.md`: *agent and harness independence* (describe capabilities, not tools; portable scripts), the same principle findmate needs.
- `rule-lean`: KISS/YAGNI guidance used for the design.
- `grill-form` (through Fungi) for decisions.

## Environment on this computer

| Tool | State |
| --- | --- |
| Node | v24.22.3, so zero-dependency scripts can use `fetch`, `node:util` `parseArgs` and `node:crypto`. |
| Python | System 3.9.6 only. |
| PDF rendering | No LaTeX, Typst or pandoc. Helium (Chromium) prints HTML to PDF headlessly in about 1 s: `Helium --headless=new --no-pdf-header-footer --print-to-pdf=OUT file://IN`. |
| Browser automation | `browse` (opencode-browse) is registered as an MCP server for Codex and opencode, and is available to Claude Code here. It also has a CLI (`browse execute --file script.js`, `browse snapshot --tab N`) usable from any terminal agent. Codex also has its bundled browser and computer-use plugins. |
| Agents | `codex` 0.174.0, `claude` 2.1.337, Rex 1.0.1, Fungi v0.1.0-alpha.3. |
