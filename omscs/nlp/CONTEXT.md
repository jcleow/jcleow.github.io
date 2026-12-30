# NLP: CS 7650 Natural Language Processing

Notes that follow the CS 7650 lecture videos, one page per module.
Work in progress, as the OMSCS index says.

## Modules

| Page | Title | Group |
|---|---|---|
| `m01` | Introduction to NLP | Foundations |
| `m02` | Foundations | Foundations |
| `m03` | Classification | Core models |
| `m04` | Language Modeling | Core models |
| `m05` | Semantics | Core models |
| `m06` | Modern Neural Architectures | Core models |
| `m07` | Information Retrieval | Applications |
| `m08` | Task-Oriented Dialogue | Applications |
| `m09` | Summarization | Applications |
| `m10` | Machine Reading | Applications |
| `m11` | Open-Domain Question Answering | Applications |
| `m12` | Machine Translation | Applications |
| `m13` | Privacy-Preserving NLP | Responsible NLP |
| `m14` | Responsible AI | Responsible NLP |
| `recap` | Course Recap | Responsible NLP |

## Sources

Lecture notes and transcripts are in `~/Desktop/OMSCS/NLP/Lecture Notes/`, one `.docx` per module plus the course recap.

## House style

This course differs from the others: it is a written companion to the videos, with redrawn slide figures but without labs, intuition boxes or checkpoints.

- Each section is one lecture video, with a `.srcl` link to it on Ed and its length.
- Each `h4` carries the video timestamp where that part starts, as `<span class="ts">`.
- Under each `h4`, write bullets, nested as on that heading's slide: a slide's sub-points become a `<ul>` inside their parent `<li>`.
  The `.docx` lists are all one level, so read the levels off the slide image, not the text.
  A bullet from the transcript goes under the point it explains; never reorder bullets just to nest them.
  When one sentence holds a slide point and its sub-points ("X, where k is ... and d is ..."), split it into the parent and nested children instead of folding them together.
- The lesson header has a `p.src` "Lectures" line with the lecturer, the number of videos and their total length.
  `_scripts/omscs_notes/test_nlp_lectures.py` checks the count and total against the `.srcl` links.
- Math is written in TeX between `\(` and `\)` and rendered by KaTeX, loaded from jsDelivr on every page.
- A worked example that goes beyond the lecture goes in a `<details class="xmp" open>` box under the bullets it explains, with "(not from the lecture)" in its `summary` and the body in `<div class="wkb">`, as in 3g.
  Never use `details.wk` for it: the toolkit treats that as a step-through walkthrough and expects its step controls.
  Keep its math inline where you can, since display equations get cut off at phone width.

## Figures

Each module's `.docx` embeds the lecture slides as screenshots, with no alt text.
A text-only extraction drops them, which is how the first pages ended up with no figures.

- Pull the slides out of the `.docx` with `unzip`. They are `word/media/image*.jpg`.
  Each one sits in `word/document.xml` right before the timestamped heading it belongs to; map its `r:embed` id to a file through `word/_rels/document.xml.rels`, since the file numbers need not follow document order.
- Figures are generated: each module's figures live in `_scripts/omscs_figures/nlp/<page>.py`, and `python3 _scripts/omscs_figures/build.py` writes them into the page.
  Edit the module, never the SVG in the page. See `_scripts/omscs_figures/README.md`.
- Redraw each slide that carries a diagram (network, pipeline, table of values, plot) as an inline SVG in a `figure.dia`, styled with the `.dia` classes in `shared/notes.css`.
  Skip slides that are only bullet text.
- Never embed the slide images themselves.
- Put the figure under the `h4` whose timestamp it belongs to, after that heading's bullets, with a `figcaption` and an `aria-label` that says what it shows.
- Keep each figure's labels and numbers exactly as on the slide.
  Leave out the lecturer's hand-drawn annotations.
- A slide that labels the parts of a formula with typed callouts becomes a `figure.fbd` breakdown, as in 3j, with the callouts' wording as on the slide.
  Wrap each part in `\htmlClass{fp-b}{…}` and give its callout the same colour letter in `data-fp`; `shared/notes-formula.js` draws the leader lines.
  Write breakdowns by hand in the page, never as `figure.dia`: the figure build replaces every `figure.dia` on a page that has a figure module.

## Page specifics

- The sidebar is `_includes/omscs/nlp/sidebar.html`. The header and shared scripts read their settings from `nlp` in `_data/omscs.yml`, and the scripts are loaded with `data-course="nlp"` and `data-unit="module"`.
- Theme preference is stored under `nlp-vn-theme`.
- There is no `credits.html`, and no course `notes.js` or `notes.css`: the pages use the shared toolkit and styles directly.
