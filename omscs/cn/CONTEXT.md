# CN: CS 6250 Computer Networks

Notes on the CS 6250 lecture modules, one page per module.

## Modules

| Page | Title | Group |
|---|---|---|
| `m1` | Introduction, History and Internet Architecture | Internet Architecture |
| `m2` | Transport and Application Layers | Transport |
| `m3` | Routing Algorithms | Routing |
| `m4` | AS Relationships and Interdomain Routing | Routing |
| `m5` | Router Design and Algorithms, Part 1 | Router Design |
| `m6` | Router Design and Algorithms, Part 2 | Router Design |
| `m7` | SDN, Part 1 | Software-Defined Networking |
| `m8` | SDN, Part 2 | Software-Defined Networking |
| `m9` | Internet Security | Security and Censorship |
| `m10` | Internet Surveillance and Censorship | Security and Censorship |
| `m11` | Applications: Video and Multimedia | Applications |
| `m12` | Content Distribution Networks | Applications |

Page names are not zero-padded (`m1`, not `m01`), unlike NLP.

## Sources

Course material is in `~/Desktop/OMSCS/Computer Networks/`: the syllabus, the study questions and the Kurose and Ross textbook.
Worked examples use the numbers from the lecture slides.

## House style

- Every section opens with an intuition box and ends with a checkpoint.
- Under each `h4`, text mixes short paragraphs with bullet and numbered lists.
- About half of the sections (54 of 104) have a lab.
- The pages use the shared toolkit and styles (`../shared/notes-core.js`, `../shared/notes.css`). `notes.js` holds only the CN lab kit.
- Labs are built with the CN lab kit in `notes.js`: `NET` (boxes, links, numbered messages, tables), `SEQ` (time runs down), `PLOT` (curves), and the helpers `chip`, `tw`, `tone` and `drawn`. A lesson script imports them with `const {TN,tone,tw,chip,drawn,NET,SEQ,PLOT}=CN_KIT;`. Never copy the kit into a page.

## Page specifics

- The sidebar is `_includes/omscs/cn/sidebar.html`. The header and shared scripts read their settings from `cn` in `_data/omscs.yml`, and the scripts are loaded with `data-course="cn"` and `data-unit="module"`.
- Theme preference is stored under `cn-vn-theme`.
- `credits.html` lists the sources.
