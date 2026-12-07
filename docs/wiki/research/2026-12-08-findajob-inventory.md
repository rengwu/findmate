---
title: findajob migration inventory
section: Research
updated: 2026-12-08
---
# findajob migration inventory

The active `applications/` tree contains **178 role directories under 170 employer directories**. It has 162 canonical `research.json` files, 50 `review.json` files and 53 `receipt.json` files. The files overlap within roles. The counts below assign one migration disposition to each folder, including folders containing only older artifacts.

## Outcomes by role folder

| Migration disposition | Folders | Evidence and target |
| --- | ---: | --- |
| Submitted with receipt | 54 | 50 non-manual folders have a canonical receipt. Two earlier folders have a confirmed ledger row and a local confirmation screenshot. Two research-only folders contain role-matched provider confirmations in `duplicate_check`. Preserve the evidence in `receipt.md` and any later outcome in `job.md`. |
| Ready | 3 | Canonical ready review, matching `ready_packets` entry and no receipt. Reconstruct the exact packet, then recheck its current destination and attachment before presenting it. |
| Researched only | 50 | Includes blocked routes, unresolved eligibility, missing candidate information, unverified listings and an answer draft without a review packet. Preserve the reason and next question in `job.md`. |
| Manual | 4 | All four are in `manual_applications`. One has provider confirmation, two have user-reported completion and one has unconfirmed completion. Keep those evidence levels distinct. The confirmed manual case is counted here once. |
| Excluded or closed | 66 | Explicit closures, skips, ineligibility, deprioritization, missed deadlines or a search that found no suitable current role. Retain the specific reason and review date. Employer-level searches with no vacancy can go to `seen.tsv` without inventing a job ID. |
| Uncertain identity | 1 | One research folder and a receipted folder share a legacy ID. The research records an earlier application but lacks an exact ATS ID match. Hold for reconciliation. This is an identity question, separate from a submission attempt with an unknown result. |
| **Total** | **178** | Manual rows take precedence, then role-matched receipt evidence, then ready packets. The remaining records are classified from their research decision or held for reconciliation. |

The 54 entries in `applications_submitted` also resolve to 54 folders, but the sets differ. That ledger includes two completed manual cases and omits the two role-matched confirmations embedded in research. Nine of the twelve canonical reviews marked ready already have receipts. An employer-only confirmation in a closed folder explicitly lacks an exact role match. Keep it as an employer warning without assigning the submission to that vacancy.

Counts describe existing records. Two legacy confirmation screenshots contained acknowledgment or submission text on local inspection. The review did not contact providers or reopen mail. The manual row with unconfirmed completion stays under user control. A snapshot of the registry contained zero jobs with a pending sending or uncertain status.

## Other records to reconcile

| Input | Count | How it relates to the 178 |
| --- | ---: | --- |
| `preliminary_leads` | 65 rows | 61 linked to 60 role folders, using artifact path, then legacy ID, then normalized employer and role. Four remained ledger-only under this rule. |
| `excluded_or_unresolved` | 63 rows | 30 linked to individual folders, one matched two folders and 32 lacked a unique folder or ID match altogether. Keep their reasons for manual matching or historical exclusions. |
| `in_progress_packets` | 4 rows | All four linked to role folders. These are preparation references. |
| `application-review-data.json` | 60 rows | Derived review-panel entries. Use for reconciliation when a canonical record is missing. |
| `peer-state.sqlite3` | 203 application rows | 54 submitted, 2 manual, 35 blocked and 112 open. These include registrations with different granularity. The snapshot also has 800 aliases and 198 assignments. Preserve identity and evidence links before retiring the registry. |

The 36 ledger-only lead and exclusion rows are outside the folder denominator. Review their identifiers, source URLs, scope and reasons before counting additional jobs. The archived draft and `tmp/` staging files are outside the canonical counts.

## Field mapping

All proposed destinations below are under private `data/`. The original files include heterogeneous versions. Preserve a read-only original when a historic fact, attachment or receipt cannot be represented losslessly.

| Legacy file and field families | Target | Judgment required |
| --- | --- | --- |
| `research.json` — `id`, `company`, `role`, `company_aliases`, `employer_domains`, `source_url`, `source_urls`, `listing_urls`, `checked_at`, `checked_on`, `status`, `decision`, `fit`, `requirements`, `location`, `geography`, `arrangement`, `pay`, `salary`, `blockers`, `findings`, `duplicate_check` | `jobs/<key>/job.md` for role identity, source, verification time, fit, status and open questions. `seen.tsv` for discarded leads. A role-matched confirmation belongs in `receipt.md`. | Keep hiring geography distinct from office location. Keep same-employer prior applications distinct from the same role. A missing or inaccessible listing can remain an open question. |
| `review.json` — `version`, `destination`, `fields`, `resume`, `resume_sha256`, `constraints`, `approval_scope`, `recipient_evidence`, `form_verified`, `fact_sources`, `prepared_at` | `packet.md` for exact outgoing fields, destination, attachment reference, scope and version. `cv.pdf` for the actual referenced bytes. `job.md` for preparation evidence. | Keep field ordering, labels, blank values, repeated choices, and attachment identity. A rendered Markdown approximation cannot reproduce an old fingerprint. A draft or preparation authorization supplies no authority to send. |
| `approval*.json`, review `approval`, `packet_fingerprint`, `approved_at`, `evidence_id`, `approval_text`, `approved_packet`, `resume_sha256` | `approval.md` as historical evidence associated with the exact packet version and original hash scheme. | Record missing timestamp, quote, attachment or scope explicitly. Reformatting changes the bytes. A legacy approval cannot authorize a newly reconstructed packet. |
| `receipt.json` and `outcome*.json` — `attempt_id`, `status`, `confirmed`, `submitted_at`, `confirmed_at`, `timezone`, `source`, `confirmation_url`, `gmail_message_id`, `gmail_thread_id`, `receipt_screenshot`, `packet_fingerprint`, `sent_attachment_sha256`, `submitted_fields`, `limitation` | `receipt.md`, its local evidence files and a dated outcome in `job.md`. | Separate provider acknowledgment, verified outgoing mail and self-reported completion. Unknown submitted fields, timestamps and attachments stay unknown. Preserve the exact sent version separately from later drafts and rejections. |
| `state/job-search.json` — `candidate`, `preferences`, `facts_to_resolve`, `fact_corrections`, `resume_source`, `resume_for_applications`, `presentation_preferences`, `application_policy` | `profile/profile.md` for sourced facts, `profile/preferences.md` for dated choices, `profile/answers.md` for confirmed reusable answers, `profile/sources/` for originals. The verified master PDF can seed `cv/`. | Some fields are nested under `candidate`. Role-specific answers remain with the job. A PDF provides a source for reconstructing `cv/master.md` but cannot supply its editable history. Keep generic workflow policy distinct from personal preferences. |
| Same ledger — `applications_submitted`, `manual_applications`, `ready_packets`, `in_progress_packets`, `preliminary_leads`, `excluded_or_unresolved`, `prior_application_checks`, `search_passes`, `research_sessions` | Dated `leads/<run>.jsonl` when identifiable, `seen.tsv`, `job.md`, `packet.md` and `receipt.md`. Explicitly enabled sources and saved queries can seed `sources.md`. | Join references before counting. A historical search result does not establish that a source was enabled. Preserve ambiguous rows with provenance. |
| Same ledger — `next_action`, `stage`, `application_drafts`, `application_preparation_status`, `workspace_layout`, `parallel_preparation`, `skill_draft`, `reusable_skill_draft`, `updated_on`, `updated_at`, `timezone` | Keep historical timestamps and applicable next actions with individual jobs. Archive aggregate guidance, stale queues and session routing with the originals. | The proposed layout has no direct equivalent for old session ownership or fencing. Resolve active handoffs before retiring that information. |
| `profile/project-evidence.json` — `professional_experience`, `confirmed_experience_levels`, `projects`, `role_evidence_map`, `open_source_contributions`, `related_components`, `resume_only_examples`, `professional_work_samples` | Attributed facts in `profile/profile.md`, intact evidence file in `profile/sources/`, supported selections in `cv/master.md`. | Retain `commit_sha`, `inspection_depth`, `authorship_evidence`, `maturity_and_limits`, `attribution`, `source_visibility` and `sharing_boundary`. The 34 project records and five professional experience entries have different evidence bases. |
| Same evidence file — `repository_inventory`, `selection_policy`, `scope`, `schema_version`, `updated_at`, `purpose` | Original catalog under `profile/sources/`, dated selection rules in `profile/preferences.md`. | The 70 inventory entries include different inspection depths. A repository listing alone does not establish a personal contribution. |

There are 14 versioned review files alongside the 50 canonical reviews, plus 32 approval files, 27 outcome files and 32 duplicate-check files. A single current packet and receipt per role need a way to reference the exact historical evidence. A single status also loses information for a manually completed application that was later rejected. Preserve who acted, what was observed and what happened afterward as separate fields.

## Dated preference topics

| Date | Topics for `profile/preferences.md` |
| --- | --- |
| 2026-11-19 | Role-specific technical detail |
| 2026-11-20 | Availability wording, evidence selection per application, dashboard example attribution, confident writing |
| 2026-11-21 | Salary privacy and confirmation |
