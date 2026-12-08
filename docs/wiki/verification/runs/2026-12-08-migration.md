---
title: Application history migration
section: Verification
updated: 2026-12-08
result: Passed
---
# Application history migration

The private repository contains 163 job folders from 178 archive folders. The user accepted the two-page master CV at the visual checkpoint. The source ledger matched its snapshot again immediately before the first private commit. [Brief 6](../../build/06-profile-migration.md) · [Profile and CV checkpoint](2026-12-08-profile-cv.md)

| Source | Snapshot UTC | SHA-256 |
| --- | --- | --- |
| `state/job-search.json` | 2026-12-08T05:18:17Z | `b78014880e8d522263ca0c57924cad57f8a968288fa77d82d559640f29dcaa46` |

## Reconciliation

| Archive disposition | Folders | Private result |
| --- | ---: | --- |
| Applied | 54 | 54 applied. Evidence comprises 50 canonical receipts, 2 confirmed ledger entries with screenshots and 2 role-matched provider notifications in archived research. |
| Manual | 4 | 4 manual. The provider confirmed 1, the user reported 2 and completion remains unconfirmed for 1. |
| Ready | 3 | 3 preparing. Each links its archived review and calls for rebuilding the packet and rechecking the destination, fields and attachments. |
| Researched | 50 | 49 shortlisted with findings or open questions. The remaining employer search was inconclusive and identified no vacancy. |
| Excluded or closed | 66 | 32 closed, 12 skipped and 8 ineligible. The other 14 folders were employer searches without a specific vacancy to track. |
| Uncertain identity | 1 | 1 uncertain. A previous provider message names a similar role and lacks an exact requisition match. |
| **Total** | **178** | **163 job folders and 15 archive-only employer searches.** |

Of the 15 employer-only folders, 0 supported a durable employer exclusion. Two cited geographic restrictions on individual roles. One separate ledger entry cited an employer-wide hiring policy and supplied the single dated employer note. The ledger also supplied 40 distinct URLs across 4 ledger-only leads, 32 unmatched exclusion or unresolved entries and 1 exclusion entry linked ambiguously to 2 folders. With known historical job URLs, `seen` holds 99 URL spellings covering 98 normalized identities.

The earlier inventory described the uncertain record's sibling as receipted. Both folders contain research, and neither has a canonical receipt. They share a legacy ID and a normalized employer and title. Two other pairs of research folders point to the same listing. The private records cross-reference the three pairs. [Archive inventory](../../research/2026-12-08-findajob-inventory.md)

## Checks

| Scenario | Observed | Result |
| --- | --- | --- |
| Records and provenance | `bin/findmate ls` read all 163 committed job records. All 179 archive references listed in 58 receipt files resolve to existing local files. The other 105 job folders have no receipt. All 3 preparing records have archived reviews. The imported jobs contain zero packets or approvals. | Passed |
| Duplicate add | In a private test copy, the CLI refused all 54 applied roles by company and title with changed case, whitespace and a new URL. It also refused all 42 with an independent role URL when the employer label and title changed. The other 12 rely on the employer and role for matching. | Passed |
| Uncertain identity | With inert packet bytes and matching fixture hashes in an isolated copy, `check` refused the uncertain record on its status. It separately refused the related record solely on the duplicate uncertain identity. Both retained their starting status. | Passed |
| Live search | Five feeds and 20 employer boards returned 1,563 listings without a source error. An initial run returned 155 leads including 2 applied roles whose board-slug case and employer label differed. After the URL fix, the same 25 sources returned 153 leads. Zero matched a known applied URL, role, recorded employer/title alias or an extracted applied ATS posting ID. The run used a copy of the imported records, preserving the user's unseen leads. | Passed |
| Controlled search | A local feed presented 54 applied company/title variants, 42 applied URL variants, all 99 imported `seen` spellings and 1 new role. The CLI saved only the new role. | Passed |
| URL regression | A fictional ATS test reproduced the duplicate before the fix. Identity comparison now lowercases the full normalized URL. The tests exercised `add`, `check` and search with an existing mixed-case `seen` entry. All 40 project tests passed with zero skips. | Passed |
| Private repository | The first local commit contains 230 files. The private repository has zero remotes and a clean working tree. The outer repository ignores the private data. | Passed |
| Project records | The report checker accepted 7 runs. The wiki built and checked 20 pages and their internal links. The diff check passed. A scan found zero matches for 132 private contact, path and listing strings in changed project text. | Passed |

**Remaining identity limitation.** Legacy IDs and aliases remain available in frontmatter for manual reconciliation. In an isolated copy, 1 applied role with no independent permalink could be added under a documented alternate employer name and a new fixture URL. The CLI checks normalized URLs and the stored employer/title pair. An agent must consult the archived aliases when both change.

The tested project working tree was based on `0c4ced4ce9ba02192b14964924792fe68ed65552`.
