# OMSCS notes search

The "Search topics" palette on the OMSCS visual notes (`omscs/aos`, `omscs/cn`, `omscs/dc`, `omscs/nlp`) is made of three parts.

| File | What it is |
|---|---|
| `omscs/<course>/search.js` | The course's search index, one document per subsection with its full text. Generated, do not edit. |
| `omscs/shared/notes-search.js` | The palette, shared by every course page. It loads MiniSearch and the course index the first time the palette opens. |
| `omscs/shared/minisearch.min.js` | [MiniSearch](https://github.com/lucaong/minisearch) 7.3.0, vendored with its MIT licence. |

## After editing a lesson page

The pre-commit hook in `.githooks/pre-commit` does this for you.
When a commit includes a lesson page or a `course-data.js`, it rebuilds the indexes from the staged files, so unstaged edits are left out, and stages the result.
Enable it once per clone:

```sh
git config core.hooksPath .githooks
```

Without the hook, rebuild the indexes and commit them with the page:

```sh
python3 _scripts/omscs_search/build_search_index.py
```

CI runs the same script with `--check` and fails if an index does not match its pages, so a commit made without the hook, or with `--no-verify`, is still caught.

## How the index is built

`build_search_index.py` reads every lesson page of a course.
It indexes only the sections listed for that page in the course's `FLAT` array (in `omscs/<course>/course-data.js`), which is what the sidebar shows.
Each section becomes one document for its intro, plus one document per `<h4>` subsection.

A document holds:

- the lesson, section and subsection names, and the anchor that opens the subsection;
- the subsection's bold terms, as keywords;
- its full text, including figure captions, checkpoint questions and info-icon notes, but not SVG labels, labs, scripts or video timestamps.

## Links to subsections

A result links to `lesson.html#section-slug/subsection-slug`.
The router on each page opens the section, scrolls to the `<h4>` whose slug matches and briefly highlights it.
The slug rule is the same in three places: `slugify()` in `build_search_index.py`, `slugify()` in `notes-search.js` and `slugOf()` in each page's router.

## Matching

- Every word must match, unless no subsection has all of them, in which case subsections with some of them are shown.
- The last word matches as a prefix while it is being typed, and longer words match as prefixes too.
- Small typos are tolerated, and common suffixes are stripped, so "abdicate" finds "abdication".
- Matches in a subsection title count most, then section names and headings, then bold terms, then the text.
  Results from the lesson being read get a small boost.

## Tests

```sh
python3 -m unittest discover _scripts/omscs_search
node --test _scripts/omscs_search/*.test.mjs
```
