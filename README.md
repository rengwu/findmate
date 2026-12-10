# findmate

**A job search your coding agent runs from local files.**

Open this folder in Claude Code, Codex or opencode. Your agent builds a profile from
your evidence, finds roles, tailors your CV and prepares each application. Nothing is
sent until you approve the exact packet.

There is no app, account or database. Four skills hold the judgment. A zero-dependency
Node CLI does the parts that must be exact: fetching, deduplicating, hashing, approval
checks and PDF rendering.

<img alt="A fictional two-page CV rendered by findmate in its LaTeX-style template" src="docs/wiki/evidence/2026-12-08-cv/fictional-pages.png" width="640">

## Features

- **Profile from evidence.** Each career fact cites its source and is marked confirmed, inferred or open. Agents never invent facts.
- **Search.** Fetches Himalayas, Remotive, Working Nomads, Remote OK, any RSS or Atom feed, and watched Ashby, Greenhouse and Lever boards concurrently. Filters by title and age, and skips leads you have already seen or shortlisted. The agent then browses freely for roles the feeds miss and confirms each listing is live.
- **CVs.** Markdown renders to a LaTeX-style PDF with bundled Latin Modern fonts. Text extracts in reading order for resume scanners. A tailored copy selects and rephrases supported facts and never adds claims.
- **Form and email applications.** The agent inspects the live form, writes every answer into a packet and fills it in with the harness's browser once you approve. Login, 2FA, CAPTCHA and payment are handed to you.
- **Approval bound to the bytes.** Approval records your words with hashes of the packet and every attachment. Any later change blocks submission until you review it again.
- **One attempt.** A final check runs right before the submit click. An unclear result becomes `uncertain` and is never retried blindly.
- **Parallel sessions.** Subagents, terminal panes or extra chats split the work through atomic claim files.
- **Plain records.** One Markdown file per record, with flat frontmatter. Read or edit any of them yourself.

## Get started

Requires:

- Node 22 or later
- A Chromium-family browser for CV PDFs: Chrome, Chromium, Helium, Brave or Edge in `/Applications`, or `google-chrome` or `chromium` on `PATH`. Set `FINDMATE_CHROME` to use another.
- An agent that reads `AGENTS.md` and Agent Skills, such as Claude Code, Codex (CLI or ChatGPT app) or opencode. Applying needs its browser tool; email applications need a mail tool.

```sh
git clone https://github.com/rengwu/findmate.git
cd findmate
bin/findmate help
```

Open the folder in your agent. It finds the skills through `.claude/skills` and
`.agents/skills`, which both link to `skills/`. Then ask in your own words:

- “Build my profile from ~/Documents/cv.pdf and my portfolio site.”
- “Set up search for remote frontend roles posted in the last 60 days.”
- “Find jobs and shortlist the good fits.”
- “Prepare applications for the top three.”

| Task | Skill |
| --- | --- |
| Establish facts, preferences and reusable answers | [profile](skills/profile/SKILL.md) |
| Write, tailor and check a CV | [cv](skills/cv/SKILL.md) |
| Find and shortlist jobs | [search](skills/search/SKILL.md) |
| Prepare, present and submit applications | [apply](skills/apply/SKILL.md) |

## How an application goes

1. **Shortlist.** `findmate add` creates `data/jobs/<company>--<role>/job.md`. It refuses a URL or company and title that is already recorded.
2. **Prepare.** The agent writes `packet.md` with the destination, each exact form answer or the exact email, and the attachments. The job becomes `ready`.
3. **Review.** `findmate review` prints each ready packet with a review hash. The agent shows it in chat, or as a [Fungi](https://github.com/rengwu/fungi) form with **Approve** per packet.
4. **Approve.** Name the job in chat or choose **Approve**. `findmate approve` records your words and the packet's hashes in `approval.md`.
5. **Submit.** The agent fills in the form, compares every value with the packet, runs `findmate check`, then submits once.
6. **Record.** The confirmation goes in `receipt.md` with a screenshot, and the job becomes `applied`. Interviews, rejections and offers are later statuses with dated notes.

Statuses: `shortlisted → preparing → ready → approved → submitting → applied`, plus
`uncertain`, `manual`, `skipped`, `closed`, `ineligible`, `interviewing`, `rejected` and `offer`.

## Your data

Everything personal lives in `data/`, which git ignores:

```text
data/
  profile/       profile.md, preferences.md, answers.md and original sources/
  cv/master.md   master CV, rendered beside it as master.pdf
  sources.md     feeds and watched boards
  leads/         one JSONL file per search run
  seen           leads already shown
  jobs/<id>/     job.md, packet.md, approval.md, receipt.md and attachments
```

Set `FINDMATE_DATA` to keep it elsewhere. Back it up yourself, or make it its own
private git repository.

findmate has no server or telemetry. Your agent's model provider sees what the agent
reads. The approval gate depends on the agent following `AGENTS.md`; it is not a sandbox.

## Commands

Agents run these. `bin/findmate help` lists the details.

| Command | Does |
| --- | --- |
| `add --company C --title T --url U` | Shortlist a job |
| `ls [--status S]` | List jobs |
| `claim` / `release <key> --session S` | Reserve a job or employer for one session |
| `search` | Collect new leads from `data/sources.md` |
| `cv <file.md> [--out PATH]` | Render a CV to PDF |
| `review [job…]` | Show ready packets and their review hashes |
| `approve <job> --quote "…" --hash H` | Record approval of a ready packet |
| `check <job>` | Verify the approval and set `submitting` |

## Development

```sh
node --test                         # tests, with fictional data only
node docs/wiki/_build.mjs --check   # wiki pages and links
```

Tests run against temporary data folders. Never use personal data in tests.

The apply flow is verified end to end against a local fictional form. The first real
submission has not been watched yet; see the [open questions](docs/wiki/open-questions.md).

Design, decisions and verification runs are in [the project wiki](docs/wiki/index.md).
The CV fonts derive from Latin Modern under the [GUST Font License](assets/cv/fonts/GUST-FONT-LICENSE.txt).
Source field mappings adapt MIT-licensed code from werk ([license](lib/werk-LICENSE.txt)).
