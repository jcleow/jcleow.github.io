# AOS: CS 6210 Advanced Operating Systems

Notes on the CS 6210 lectures, one page per lecture lesson.
This was the first course built and the model the others followed.

## Lessons

| Page | Title | Module |
|---|---|---|
| `l02` | OS Structures | OS Structure & Virtualization |
| `l03` | Virtualization | OS Structure & Virtualization |
| `l04` | Parallel Systems | Parallel Systems |
| `l05` | Distributed Systems | Distributed Systems & Objects |
| `l06` | Distributed Objects & Middleware | Distributed Systems & Objects |
| `l07` | Distributed Subsystems | Distributed Subsystems & Recovery |
| `l08` | Failures & Recovery | Distributed Subsystems & Recovery |
| `l09` | Internet-Scale Computing | Internet Scale, Real-Time & Security |
| `l10` | Real-Time & Multimedia | Internet Scale, Real-Time & Security |
| `l11` | Security | Internet Scale, Real-Time & Security |

Numbering follows the course, which starts its content at lesson 2.

## Sources

Lecture material is in `~/Desktop/OMSCS/AOS/`: `Lecture Notes/` (lecture PDFs, lecture and hangout summaries) and `papers/`.
`Lecture Notes/AOS Visual Notes/` is an older copy of these pages. Edit the pages here, not that copy.

## House style

- Every section has a `.srcl` row under its heading: a link to the lecture video on Ed, and a button to the student's own lecture notes in Google Docs.
- The lesson header shows the estimated video time (`span.vid`).
- Sections open with an intuition box and use bullets under each `h4`. Most (29 of 34) end with a checkpoint.
- Every section has at least one lab, many with several tabs.
- Older pages contain em dashes. Do not add new ones, and replace them when editing nearby text.

## Page specifics

- The sidebar is `_includes/omscs/aos/sidebar.html`. The header and shared scripts read their settings from `aos` in `_data/omscs.yml`, and the scripts are loaded with `data-course="aos"` and `data-unit="lesson"`.
- Theme preference is stored under `aos-theme` (`THEME_KEY` in `course-data.js`). The name predates the `<course>-vn-theme` pattern of the other courses; keep it so readers keep their setting.
- AOS has no course lab kit: the pages use the shared toolkit and styles directly.
- `credits.html` lists the papers and sources.
