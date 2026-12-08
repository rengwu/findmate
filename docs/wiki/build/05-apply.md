---
title: Brief 5: Apply
section: Build
updated: 2026-12-08
status: Draft
---
# Brief 5: Apply

## Goal

Agents prepare complete application packets, get the user's approval by chat or a Fungi form, and submit approved packets with whatever browser or mail tool the harness has, without ever sending twice or sending something the user didn't see.

## Decisions that apply

FM-lean, FM-autonomy, FM-approval, FM-email, FM-tracking, FM-audience. The approve/check gate from [Brief 2](02-skeleton.md) is the core and doesn't change.

## Behavior

### `packet.md`

Frontmatter: `channel` (`form` or `email`), `destination` (application URL or email address), `attachments`, and for email `subject`, plus `cc` when used. Body: for a form, one `## <exact field label>` heading per field with the exact answer below it (an empty section means deliberately blank); for an email, the exact body. The file is what gets hashed, so it is the single record of what will be sent.

### `bin/findmate review [job…]`

Prints a grill-form input (JSON) for the given jobs, or every `ready` job: one question per packet, with its id as the question id, the packet text verbatim, attachments with their hashes, and the packet hash in the context, and one option, "Approve". Notes carry revisions. This is the only new command: it guarantees the form shows the hashed file exactly. Rendering and collecting stay with the jstack grill-form skill and Fungi when the harness has them.

### `apply` skill: `.agents/skills/apply/SKILL.md`

- **Prepare** (no approval needed): claim the job; open the live listing and form read-only to capture the exact fields, options and destination; draft answers from `data/profile/` (reusable answers from `answers.md`) and `preferences.md`; ask the user only for what the profile can't answer, such as salary for this job (per their preferences) or a role-specific personal question; render the CV (tailored copy when warranted); write `packet.md`; set `ready`; release the claim.
- **Present**: show complete ready packets. In chat: packet text and its hash. With Fungi: `bin/findmate review` → grill-form. Record each approval with `bin/findmate approve <job> --quote "…" --hash <shown hash>`. Revisions mean editing and presenting again.
- **Submit** an approved packet: claim; `bin/findmate check <job>` immediately before the final action; fill the form with the harness's browser tool (browse MCP or CLI, Codex browser, Claude in Chrome…); compare the filled form with the packet before submitting; submit once; confirm on the confirmation page or by email; save a screenshot and write `receipt.md` (time, confirmation text or message ID, URL); set `applied`; release. Email: send with the harness's mail tool; the receipt is the sent message's ID.
- **Unclear outcomes**: set `uncertain` with notes, check the inbox or the ATS before anything else, and never retry blindly. Login, 2FA, CAPTCHA and payment go to the user through the tool's handoff.
- **After applying**: interview, rejection and offer updates go into `status` and dated notes in job.md.

Keep the skill short. Browser-specific steps belong in a reference only if a real site forces them.

## Checks

- `node --test`: `review` output for fixture packets (verbatim text, hashes, only `ready` jobs by default); its output is accepted by the grill-form assembler when jstack is present (test skipped otherwise).
- End to end, without contacting any employer: a fictional application form served locally by `node:http` (text fields, a select, a file upload, a confirmation page). An agent following only the `apply` skill prepares the packet, takes a scripted approval, submits through the `browse` CLI, and writes the receipt. A second submit attempt is refused by `check`. Record the run with screenshots of the fictional form.
- Codex and Claude Code discover the `apply` skill.
- Run record, check-reports, wiki build and `--check`. Report the added lines.

## Off limits

Any real application or email, the user's `data/`, mail-provider integrations in the CLI, more commands than `review`.
