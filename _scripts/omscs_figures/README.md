# OMSCS notes figures

Generates the static SVG figures (`figure.dia`) in lesson pages from Python, so a figure is edited in one place and every page stays consistent.
Only pages with a figure module are touched; hand-written figures in other pages (AOS, CN, DC) are left alone.

| File | What it is |
|---|---|
| `svgkit.py` | Helpers that draw with the `.dia` classes in `omscs/shared/notes.css`: `text`, `box`, `circle`, `arrow`, `curve`, `cells`, `Plot`, `layer`, `connect` and `figure`. |
| `<course>/<page>.py` | One module per lesson page, for example `nlp/m03.py` for `omscs/nlp/m03.html`. It defines `F`, a dict from subsection key to figure. |
| `build.py` | Writes every module's figures into its page. `--check` only reports pages that are out of date. |
| `test_figures.py` | Tests for the helpers and the placement, and a check that every committed page matches its module. |

## Keys and placement

A key is the subsection's anchor, `<section slug>/<h4 slug>`, as in the page's links: `bag-of-words/word-frequency-instead-of-presence`.
Each figure goes right after the last list under its `h4`.
A page with a module gets all of its `figure.dia` figures from it, so placing first removes the old ones: delete an entry from `F` and its figure goes.

## Writing a figure

- `text` takes `_{sub}` and `^{sup}`. With `math=True` it uses the KaTeX fonts, so labels match the page's formulas; write `ϕ`, not `φ`, to match KaTeX's `\phi`.
- Use the colour letters `n` (ink), `m` (muted), `b`, `t`, `g`, `r` and `v`, never raw colours, so both themes work.
- `figure` caps the SVG at 1.2 times its viewBox width, so text never grows past 1.2 times its drawn size. Give a `minw` for figures that must scroll on phones instead of shrinking.
- Give every figure an `aria-label` that says what it shows, and a caption without "Figure N": the page numbers figures itself.

## After editing a module

```sh
python3 _scripts/omscs_figures/build.py
python3 -m unittest discover _scripts/omscs_figures
```

Then commit the page with the module, so the pre-commit hook rebuilds `search.js` from the new captions.
Open the page through `./_scripts/serve.sh` and look at each changed figure in both themes and at phone width.
