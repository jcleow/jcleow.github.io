# DC: CS 7210 Distributed Computing

Notes on the papers in the CS 7210 reading list, one lesson page per syllabus lesson.

## Lessons

| Page | Title | Module |
|---|---|---|
| `l01` | Models and Fallacies | Foundations |
| `l03` | Logical Time | Foundations |
| `l04` | Consistent Global States | Foundations |
| `l05` | Impossibility of Consensus | Consensus and replication |
| `l06` | Chain Replication | Consensus and replication |
| `l07` | Rollback-Recovery | Consensus and replication |
| `l08` | Paxos and Raft | Consensus and replication |
| `l09` | Spanner | Distributed transactions |
| `l10` | Memcache and COPS | Systems at scale |
| `l11` | Chord and Mobile Networks | Systems at scale |
| `l12` | Spark RDDs | Systems at scale |
| `l13` | LegoOS and Persistent Memory | Systems at scale |
| `l14` | Borg | Systems at scale |
| `l15` | Edge Computing and Gaia | Systems at scale |
| `l16` | Practical Byzantine Fault Tolerance | Consensus and replication |

There is no `l02`: the syllabus lesson has no required paper.
`l16` is an assumption: the PBFT paper came without a lesson number, and its Required papers list says so.
Move it if the syllabus places it elsewhere.

## Sources

The papers are in `~/Desktop/OMSCS/Distributed Computing/CS7210_papers/`, split into `Required/` and `Optional/`.
File names start with the lesson number, for example `L10 Scaling Memcache at Facebook.pdf`.
`MISSING.txt` there lists papers still to download.
Notes come from the papers only, not lectures, so every number should trace back to a paper.

## House style

- Every section opens with `<p class="src"><b>From the paper</b> …</p>` naming the paper and its sections, then an intuition box.
- Under each `h4`, write bullets, one idea per bullet.
- Every section ends with a checkpoint, and some add a `.cq` "Clarifying questions" block before it.
- About half of the sections (53 of 107) have a lab.
- Labs in L01 to L09 are built with `DC_KIT`, the whole of `notes.js`: the `TL` timeline and `NL` box-and-arrow engines, plus `scale`, `proc`, `tick`, `go`, `tag`, `poly`, `area` and the subscript helpers. A lesson script imports them with `const {SUB,SUP,E_,SG,pr,scale,proc,tick,go,tag,poly,area,fv,live,TL,NLd,NL}=DC_KIT;`. Never copy the kit into a page.
- Labs in L10 to L16 use the cross-course `NOTES_KIT` from `../shared/notes-kit.js` (`pr`, `scale`, `chip`, `B`, `seq`). The first animation script in `l10` keeps its own `seq`, which adds a progress bar and automatic label placement.
- The lesson header has a `p.src` "Paper sections" line listing what each paper's notes cover.
- Sections drawn from an optional paper use `<b>Optional paper</b>` instead of "From the paper" (some in `l08`).

## Section codes

- One-paper lessons use the paper's own section numbers (`3.1`, `IV-D`), or the lesson letter style (`5a`, `5b`).
- In a lesson with two papers, the second paper's sections carry a paper prefix: `C3` for COPS Section 3, `M2` for the mobile networks paper, `R4` for remote persistent memory.
- Figures are numbered from the section code, for example Figure C4.2.

## Lessons with two papers

These lessons show one sidebar subfolder per paper:

| Lesson | Papers (sidebar names) |
|---|---|
| `l01` | What Good are Models, Fallacies Explained |
| `l08` | Paxos Made Simple, Logical Clock to Raft |
| `l10` | Scaling Memcache, COPS |
| `l11` | Chord, Mobile Networks |
| `l13` | LegoOS, Remote Persistent Memory |
| `l15` | Computing Landscape, Gaia |

A lesson with one paper has no subfolder: its sections sit directly under the lesson.
The subfolders are written into the sidebar of every page, so adding a paper to a lesson means editing every page.

## Page specifics

- The pages are built by Jekyll: each starts with front matter (`layout: null`, so no site layout wraps it) and takes its header, sidebar and shared scripts from `_includes/omscs/`.
  The sidebar is `_includes/omscs/dc/sidebar.html`, and the course's header and script settings are under `dc` in `_data/omscs.yml`.
- Liquid reads `{{` and `{%` in a page, so wrap any that are page code or text in `{% raw %}` … `{% endraw %}`, as `l04.html` does.
- Shared scripts are loaded with `data-course="dc"` and `data-unit="paper"`.
- Theme preference is stored under `dc-vn-theme`.
- `credits.html` lists every paper and its authors, in lesson order.
