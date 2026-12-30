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

This course differs from the others: it is a written companion to the videos, without labs, intuition boxes or checkpoints.

- Each section is one lecture video, with a `.srcl` link to it on Ed and its length.
- Each `h4` carries the video timestamp where that part starts, as `<span class="ts">`.
- Under each `h4`, write bullets.
- The lesson header has a `p.src` "Lectures" line with the lecturer and the number of videos.
- Math is written in TeX between `\(` and `\)` and rendered by KaTeX, loaded from jsDelivr on every page.

## Page specifics

- The sidebar is `_includes/omscs/nlp/sidebar.html`. The header and shared scripts read their settings from `nlp` in `_data/omscs.yml`, and the scripts are loaded with `data-course="nlp"` and `data-unit="module"`.
- Theme preference is stored under `nlp-vn-theme`.
- There is no `credits.html`, and no course `notes.js` or `notes.css`: the pages use the shared toolkit and styles directly.
