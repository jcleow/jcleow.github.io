# shared: scripts every course loads

Each file's header comment documents its behaviour in full.
This file lists what each one needs from a page, and where its tests are.

| File | What it does | Page must provide | Tests |
|---|---|---|---|
| `notes-sidebar.js` | Shows one subsection at a time, routes `#section/subsection` links, fills the previous and next cards, stars papers and marks sections done. | `FLAT`, `PAGE_EXT`, `SITE_TITLE`; `data-course` and `data-unit` on its tag. Load it after the page's own scripts. | `_scripts/omscs_notes/notes_sidebar.test.mjs` |
| `notes-annotate.js` | Highlights and notes, stored per course and re-anchored by their text when the page changes. | `data-course`. Load it after `notes-sidebar.js`. | `_scripts/omscs_notes/notes_annotate.test.mjs` |
| `notes-export.js` | Saves a course's highlights, notes, stars and progress as Markdown or a JSON backup. | `FLAT`, `SITE_TITLE`, `data-course`. Load it after `notes-sidebar.js`. | `_scripts/omscs_notes/notes_export.test.mjs` |
| `notes-search.js` | The "Search topics" palette. Loads MiniSearch and the course's `search.js` the first time it opens. | `data-placeholder` with example search terms for the course. | `_scripts/omscs_search/notes_search.test.mjs` |
| `notes-formula.js` | Formula breakdowns: draws a leader line from each part of a `figure.fbd` formula to its callout, and drops the lines when the callouts wrap. | KaTeX allowed to use `\htmlClass` (the `trust` option), and the markup in its header comment. | `_scripts/omscs_notes/notes_formula.test.mjs` |
| `notes-core.js` | The canvas toolkit `K` (`K.steps`, `K.lab`, drawing primitives, palette), the theme toggle, lab placement and page layout. Used by every course. | `course-data.js` (`FLAT`, `SITE_TITLE`, `THEME_KEY`) and `PLACE`, loaded before it. | Every lab frame and every page screenshot must stay identical. |
| `notes.css` | Styles for the lesson pages. Used by every course. | | |
| `notes-kit.js` | Drawing helpers shared across courses: `pr`, `scale`, `chip`, `B` and the `seq` message-sequence chart, as `NOTES_KIT`. | `K`: load it after `notes-core.js` and before the lesson scripts. A lesson imports what it uses with `const {pr,scale,chip,B,seq}=NOTES_KIT;`. | No unit tests yet. Changes must keep every lab frame identical. |
| `notes-courses.js` | Turns the course name in the header breadcrumb into a menu of every course, plus a link to the OMSCS index. On screens narrower than 420 px it replaces the "OMSCS /" part. | `PAGE_EXT` (from the clean-URL script) and `data-course` on its tag. The list of courses lives in its `COURSES` array, in the order of `omscs/index.md`. | `_scripts/omscs_notes/notes_courses.test.mjs` |
| `minisearch.min.js` | Vendored MiniSearch 7.3.0 (MIT). Never edit it. | Loaded by `notes-search.js`, not by pages. | |

## Rules

- Put a drawing helper in `notes-kit.js` when a second course could use it, instead of copying it into lesson pages or into one course's kit. Course-specific kits (`CN_KIT`, `DC_KIT`) are for helpers only that course uses.

- These scripts are shared by every course. Never put a course name or course-specific logic in them: take it from a `data-` attribute or a global the page defines.
- Every reader's data lives in that browser's `localStorage`, under keys built from `data-course`: `<course>-vn-star`, `<course>-vn-done` and `<course>-vn-hl`. Renaming a key or changing the stored shape loses existing readers' data, so migrate old entries instead.
- Each script keeps its pure logic in a block marked "pure logic", exported for the Node tests. Put new logic there and test it.
- `notes-search.js` must use the same anchor rule as `slugify()` in `_scripts/omscs_search/build_search_index.py` and the page router.

Run the tests with:

```sh
node --test _scripts/omscs_search/*.test.mjs _scripts/omscs_notes/*.test.mjs
```
