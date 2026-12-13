# AGENTS.md

Guidance for AI agents (and people) working in this repository: the ECE 321 Electronics I (Fall 2026) study website.

## What this is

A static site with no build step and no external dependencies. Open `index.html` in a browser; it also deploys unchanged from the `main` branch root to GitHub Pages (`.nojekyll` is present). All paths are relative so the site works from a subdirectory. Keep it that way: no bundlers, no CDN links, no absolute URLs.

## Layout

| Path | Contents |
| --- | --- |
| `index.html` | Landing page: syllabus table (one row per lesson, with guide chips), lesson list, homework list, study sessions |
| `lesson-guides/lesson-NN.html` | One filled notetaker per lesson (single self-contained page, inline SVG and MathML) |
| `reading-guides/hwN.html` | Homework problem reading guides |
| `quiz-reviews/`, `cram/`, `gr1.html`, `gr2.html` | Quiz reviews and the general-review (GR) hubs, cram decks, study banks |
| `practice-finals/` | Practice final exams A–C and their worked-solution keys (PDF downloads), the merged full equation sheet PDF, and the `index.html` hub that links them |
| `equation-sheets/`, `course-docs/` | Equation sheets and course documents (syllabus, labs, policies) |
| `assets/` | Shared CSS and JS (`lesson-base.css`, `guide-screen.css`, `navbar.css`, `nav.js`, `app.js`, `ai.js`), `course-data.json`, `search-index.js`, `study/`, `cram/` |

## Conventions that matter

- **No source PDFs in the repo.** Instructor and textbook PDFs (for example `ECE321_L41_B.pdf`) are inputs only; leave them untracked and never publish them. The site contains no source downloads.
- **Shared navbar.** Every page embeds the same `<header class="sn">` block with `data-prefix` (`""` at the root, `"../"` one folder down). When the navbar changes, it changes on every page; copy it from an existing page of the same depth rather than rewriting it.
- **Search.** `assets/search-index.js` defines `window.SITE_SEARCH` as one line of `{t, u, g, k}` entries (title, url relative to the site root, group, keywords). Add an entry for every new page.
- **Lesson chips.** A lesson's row in the `index.html` syllabus table (`<td class="guides" data-lesson="N">`) and its entry in the lesson list both link to `lesson-guides/lesson-NN.html`. Update both, plus `assets/search-index.js`, when adding a lesson guide. `assets/course-data.json` holds lesson topics, readings, assignments and due dates, not guide links.
- **Syllabus version.** Pages cite the current syllabus version (now Version 6). Do not mix versions.
- **Links never look like links** inside guide bodies, and printing always uses the printer-friendly tokens.

## Lesson guide pages (filled notetakers)

Each lesson guide reproduces a scanned guided-notes packet exactly, in order, with every blank filled, then adds an appendix. Follow `lesson-guides/lesson-36.html` as the model.

- `<title>` and `<h1>` read "Lesson N: <what the lesson covers>"; header holds only the controls, course line and `<h1>`.
- Body sections follow the notetaker page by page, with a page marker (`<span class="pg">41-3</span>`). Fills are `<span class="fill">…</span>`; a value that could only be inferred carries `<sup class="inf">†</sup>`. The body adds nothing except `<details class="xp">` expansion notes (closed on screen, "Expansion note: <question>").
- Appendix: A problem types (each with method, checks, common mistakes, worked-in pages), B topics, C equations, all as `<details class="ap">`.
- Math is MathML (pre-rendered; no MathJax). Diagrams are inline SVG using `currentColor`; hover definitions come from the `<script type="application/json" id="glossary">` block (`math` keys like `V_GS`, `text` keys like `CMOS`). Terms are never underlined.
- Printer-friendly switch (`#mode-switch`) opens every dropdown and restores the reader's set when turned off.
- Recompute every number (Python is fine), say where a printed value disagrees with a computed one, and mention it in the hand-off.

## Verifying a change

There is no test suite. Check visually: open the page in a browser (Playwright with Chromium works), confirm there are no console errors, screenshot each section with dropdowns open, and look at every figure against its source at full size. Check both modes (dark and printer-friendly), a 400 px wide viewport for horizontal scroll, and that equations do not overflow the column. For site-wide edits, grep for every page that embeds the changed block.

## Commits

Keep commits focused (for example "Lesson 41 guide; index chip and search entry"). Do not commit secrets, local settings, or source PDFs.
