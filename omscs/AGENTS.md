# OMSCS visual notes: guide for agents

Interactive study notes for Georgia Tech OMSCS courses, published at `https://jcleow.github.io/omscs/`.
Each course is a folder of hand-maintained HTML pages: one page per lesson, with step-through canvas animations, static SVG figures and checkpoint questions.
Each page is its own source file. Jekyll adds only the parts every page of a course shares: the header bar, the sidebar and the shared script tags, from `_includes/omscs/`.

Before working in a folder, read its `CONTEXT.md`.
It holds the facts about that folder that the code does not make obvious.

## Layout

| Path | What it is |
|---|---|
| `index.md` | The OMSCS landing page listing the courses. |
| `shared/` | Scripts every course loads: sidebar, search, highlights and export. See `shared/CONTEXT.md`. |
| `aos/`, `cn/`, `dc/`, `nlp/` | One folder per course. See each folder's `CONTEXT.md`. |
| `<course>/l02.html`, `m01.html`, … | Lesson pages. Their paths are their public URLs. |
| `<course>/course-data.js` | `FLAT`, the ordered list of every section in the course, plus `SITE_TITLE` and `THEME_KEY`. |
| `<course>/notes.js` | The course's own lab kit, where it has one (`CN_KIT`, `DC_KIT`). The toolkit `K` and the styles are in `shared/`. |
| `<course>/search.js` | The search index. Generated, never edit by hand. |
| `<course>/index.md`, `overview.md` | Redirects to the first lesson. |
| `<course>/credits.html` | Paper and author credits (not in NLP). |
| `../_includes/omscs/`, `../_data/omscs.yml` | The header, sidebar (`<course>/sidebar.html`) and shared scripts that Jekyll puts into every lesson page, and each course's settings for them. |

Build and test scripts live outside this folder, in `_scripts/omscs_notes/`, `_scripts/omscs_search/` and `_scripts/omscs_figures/`.

## Anatomy of a lesson page

In order:

1. Head: `<title>`, `meta name="description"`, a canonical link to the clean URL without `.html`, Open Graph tags, fonts, the theme bootstrap script, `../shared/notes.css`, an optional `<style>` for that page only, and the clean-URL script that defines `PAGE_EXT`.
2. `<body data-lesson="l10">`, then `{% include omscs/header.html %}` and `{% include omscs/<course>/sidebar.html %}`.
3. `<div class="lhead">`: the lesson number and module, title and lede, and in some courses a `p.src` line naming the sources.
4. `<main>`: one `<section class="ch" id="a" data-nav="CODE · Name">` per section, then `<section class="syn" id="syn">` (summary table) and `<section class="ch" id="papers">` (required papers).
5. Scripts: `course-data.js`, an inline `const PLACE={…}`, the toolkit `K` (`../shared/notes-core.js`), the course's lab kit if it has one, `../shared/notes-kit.js` if the page uses it, one or more inline `<script>{ … }</script>` blocks with the page's animations, then `{% include omscs/scripts.html %}` for the deferred scripts from `../shared/`.

A section looks like this (this one is from DC; the parts inside `.txt` vary by course):

```html
<section class="ch" id="h" data-nav="C3 · Causal+ consistency">
<h2><span>C3</span>Causal+ consistency</h2>
<p class="src"><b>From the paper</b> COPS paper, Section 3</p>
<div class="cols"><div class="txt">
<div class="intu"><b>Intuition:</b><ul><li>…</li></ul></div>
<h4>Subsection</h4>
<ul><li>…</li></ul>
<div class="cp"><h4 class="cph">Checkpoint</h4><details class="qa"><summary>Question?</summary><p>Answer.</p></details></div>
</div>
<div class="lab" id="wcausal"><div class="bar"><span class="ttl">Title</span></div><canvas style="--h:420px"></canvas><div class="stp"></div></div>
</div></section>
```

- Section ids are single letters in page order, and the sidebar link, `FLAT` entry and anchor all derive from them.
- At load time, the toolkit moves each `.lab` to the end of the `h4` block named for it in `PLACE`, or the closest matching heading if it has no entry. Anchor a lab to an `h4` that is not the last one in its section, or the lab lands after the checkpoint.
- A lab with `<div class="tabs" data-k="k">` buttons becomes one copy per tab, with ids `wcausal-ev`, `wcausal-cops` and so on. `PLACE` needs an entry for each copy.
- Animations use the toolkit: `K.steps(id, {build, draw})` for step-through labs and `K.lab(id, {draw})` for slider-driven ones.
- Before writing a drawing helper, look for it in `../shared/notes-kit.js` (`NOTES_KIT`, shared by every course) and in the course's own kit (`DC_KIT` in `dc/notes.js`, `CN_KIT` in `cn/notes.js`). Never copy a helper into a page; add it to a kit.

## Writing conventions

Each course has its own house style, described in its `CONTEXT.md`: whether sections open with an intuition box, end with a checkpoint, have labs, link to lecture videos, or use bullets or paragraphs.
Match the style of the course you are in.
In every course:

- Use only facts from the course's source material, with its numbers. Mark anything that goes beyond it.
- Never use the em dash in new text. Use a plain hyphen or rephrase. Older AOS pages still contain some.
- Redraw figures as SVG with the page's own figure classes. Never copy images from papers or slides.

## Recipes

Each course's sidebar is one file, `_includes/omscs/<course>/sidebar.html`, shared by all its pages.

**Add or rename a section in an existing lesson**

1. Add or edit the `<section>` in the lesson page.
2. Add or edit its entry in `FLAT` in `course-data.js`, in page order.
3. Update the sidebar in `_includes/omscs/<course>/sidebar.html` to match.
4. Add `PLACE` entries for any new labs.

**Add a lesson**

1. Copy the closest existing lesson page and replace the head tags, `data-lesson`, the lesson header and `<main>`.
2. Add its sections to `FLAT` in course order.
3. Add the lesson's folder to `_includes/omscs/<course>/sidebar.html`, with the same `{% if here == … %}` test as the other folders.
4. Add its papers to `credits.html`, if the course has one.

After either change, commit through the pre-commit hook so `search.js` is rebuilt.

**Add a course**

Create the course folder and its `_includes/omscs/<course>/sidebar.html` by following an existing one, add the course to `_data/omscs.yml`, list it in `omscs/index.md`, and add it to `COURSES` in `shared/notes-courses.js` in the same order, so the header menu offers it. The course test checks that the two lists match.

## Checks before committing

```sh
git config core.hooksPath .githooks                      # once per clone: rebuilds search.js on commit
python3 _scripts/omscs_search/build_search_index.py --check
python3 -m unittest discover _scripts/omscs_search
python3 -m unittest discover _scripts/omscs_notes        # description, canonical and preview tags
python3 -m unittest discover _scripts/omscs_figures      # generated figures match their pages
node --test _scripts/omscs_search/*.test.mjs _scripts/omscs_notes/*.test.mjs
bundle exec jekyll build && python3 -m unittest discover _scripts/site   # the built site: sitemap and includes
./_scripts/serve.sh                                      # preview at http://localhost:4000/omscs/<course>/
```

CI runs the same checks on every pull request.
Also open each changed page, step every animation to its last frame, and look at the console for errors.

## Things that are easy to break

- Moving or renaming a lesson page changes its public URL.
- Lesson pages go through Jekyll, so open them through `serve.sh`, not from disk, and wrap any literal `{{` or `{%` in `{% raw %}`.
- Every local script and stylesheet URL ends in `?v={{ site.time | date: '%s' }}`, so browsers fetch it again after a deploy. Give new ones the same suffix; `test_omscs_pages.py` checks it.
- `test_page_meta.py` checks every `omscs/*/*.html` for one non-empty description, a canonical clean URL and matching preview tags.
- Every course uses the same toolkit and styles in `shared/`, so a change there shows up on every page of every course. Check all four courses, not just the one you are working on.
- These guide files are excluded from the Jekyll build in `_config.yml`. Keep new guide files on that list so they are not published.
