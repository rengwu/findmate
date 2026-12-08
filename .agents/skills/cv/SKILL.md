---
name: cv
description: Write, tailor, render and inspect findmate CVs from local profile evidence.
---
# Prepare a CV

Read `data/profile/preferences.md` and the relevant evidence in `data/profile/`. Maintain the master at `data/cv/master.md`. For a tailored CV, copy it to `data/jobs/<id>/cv.md` and edit the copy. Select, order and rephrase supported facts. Never add employers, dates, titles, metrics or skills without supporting evidence.

Use `#` for the name and `##` for section headings. Blank lines separate paragraphs. Use `**bold**`, `*italic*` and `[label](url)`. To make an address readable in extracted text, use the URL as its visible label. Use ` | ` between the left and right parts of a line. The same separator can follow the name. Text inside a link stays together.

Use `- ` for an entry and indent its details by two spaces. A two-column continuation can hold the role and dates. For example:

```md
- **Example Studio** | Northport
  *Designer* | *2022–2025*
  - Designed an accessible search interface.
```

Run `bin/findmate cv <file.md>` after every edit. It writes a sibling PDF. Use `--out PATH` to choose another destination. Open every rendered page and read the PDF’s extracted text back in order. Check names, dates, links, wrapping and page breaks against the source. List the finished PDF in the job packet’s `attachments:` field using its path relative to the job folder.
