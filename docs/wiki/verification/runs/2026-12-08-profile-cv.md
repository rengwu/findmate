---
title: Profile and master CV checkpoint
section: Verification
updated: 2026-12-08
result: Passed
---
# Profile and master CV checkpoint

The profile and master CV are ready for the user's visual review. Job migration and reconciliation are pending at the requested checkpoint. [Brief 6](../../build/06-profile-migration.md)

## Source snapshot

| File | Snapshot UTC | SHA-256 |
| --- | --- | --- |
| `state/job-search.json` | 2026-12-08T05:18:17Z | `b78014880e8d522263ca0c57924cad57f8a968288fa77d82d559640f29dcaa46` |

The ignored private repository has zero remotes. Both source copies matched the originals byte for byte. It holds `original-cv.pdf`, `project-evidence.json`, `profile.md`, `preferences.md`, `answers.md`, `master.md` and `master.pdf`. The archive was read-only. The private repository has zero commits at this checkpoint.

## Checks

| Scenario | Observed | Result |
| --- | --- | --- |
| Profile | The profile includes 5 professional experience records and 34 catalogued projects with source references and attribution. Preferences retain the dated rules and original recorded wording. The answer file has 18 question headings. | Passed |
| Skill discovery | The validator passed. With network access denied, Codex included the profile skill description and Claude listed it as a project skill with zero model turns. | Passed |
| Transcription | Reading-order text from the original PDF matched all 782 visible words in the Markdown. The 15 Markdown link destinations matched the original in order. | Passed |
| Master layout | The first render took 3 pages and split 4 hyphenated words. The corrected render fits the original 2 A4 pages. Both have 50 text lines on page one and 49 on page two. Of 99 line endings, 98 match the original. Matching lines and section headings sit within 3 pt of the original vertical positions. Both pages were compared side by side in the private workspace. | Passed |
| Master extraction | PDFKit recovered all 782 words in source order with their hard hyphens intact. All 15 link annotations matched after normalizing bare-host trailing slashes. The PDF embeds 4 TrueType font subsets with Unicode maps. | Passed |
| Fictional regression | The fictional sample was rendered again through the CLI. Its 2 pages, 657 extracted words in order and 12 link targets were verified. The screenshot was regenerated from those two fictional pages. [Fictional render](../../evidence/2026-12-08-cv/fictional-pages.png) | Passed |
| Project checks | All 7 CV tests and all 39 tests in the full suite passed with zero skips. The report checker, wiki build and wiki check passed. | Passed |

The converter keeps hyphenated compounds on one line while preserving their literal text. The shared template uses a 10.96 pt body, 12.45 pt line height and revised spacing between entries, detail bullets and paragraphs.

The working tree was based on `0c4ced4ce9ba02192b14964924792fe68ed65552`.
