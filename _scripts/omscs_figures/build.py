"""Writes the generated SVG figures into the OMSCS lesson pages.

Each `<course>/<page>.py` here defines `F`, a dict from a subsection key to a `figure.dia`.
The key is the subsection's anchor, `<section slug>/<h4 slug>`, as in the page's own links.
A page with a figure module gets all of its `figure.dia` figures from it: placing removes the old ones first.

Run with: python3 _scripts/omscs_figures/build.py [--check]
"""
import importlib.util
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE))
sys.path.insert(0, str(ROOT / '_scripts' / 'omscs_search'))
from build_search_index import slugify  # noqa: E402

# a generated figure, or a collapsible box holding one (svgkit.collapsible)
FIGURE = re.compile(r'\n(?:<details class="xmp" data-figwrap>.*?</details>|<figure class="dia" data-fig="[^"]+">.*?</figure>)', re.S)
HEADING = re.compile(r'<h2><span>[^<]*</span>([^<]*)</h2>|<h4>([^<]*)<span class="ts">')


def subsections(text):
    """Each subsection's key and the position just after the last list under its h4."""
    found, section = {}, None
    for m in HEADING.finditer(text):
        if m.group(1) is not None:
            section = slugify(m.group(1))
            continue
        key = f'{section}/{slugify(m.group(2))}'
        if key in found:
            raise ValueError(f'two subsections share the key {key}')
        nxt = [x for x in (text.find('<h4>', m.end()), text.find('</section>', m.end())) if x != -1]
        block_end = min(nxt) if nxt else len(text)
        # the bullets, not a list inside a figure such as a formula breakdown's callouts
        block = re.sub(r'<figure\b.*?</figure>', lambda f: ' ' * len(f.group(0)), text[m.end():block_end], flags=re.S)
        last_list = block.rfind('</ul>')
        if last_list != -1:
            last_list += m.end()
        if last_list == -1:
            raise ValueError(f'subsection {key} has no list to put a figure after')
        found[key] = last_list + len('</ul>')
    return found


def place(text, figures):
    """The page with exactly the given figures, each after the bullets of its subsection."""
    text = FIGURE.sub('', text)
    where = subsections(text)
    for key in figures:
        if key not in where:
            raise KeyError(f'no subsection {key}')
    for key in sorted(figures, key=lambda k: where[k], reverse=True):
        at = where[key]
        text = text[:at] + '\n' + figures[key] + text[at:]
    return text


def modules():
    """Each lesson page that has a figure module, with the loaded module."""
    for path in sorted(HERE.glob('*/*.py')):
        page = ROOT / 'omscs' / path.parent.name / f'{path.stem}.html'
        spec = importlib.util.spec_from_file_location(f'figures_{path.parent.name}_{path.stem}', path)
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        yield page, module


def main(check):
    stale = []
    for page, module in modules():
        text = page.read_text(encoding='utf-8')
        new = place(text, module.F)
        if new == text:
            continue
        stale.append(page.relative_to(ROOT).as_posix())
        if not check:
            page.write_text(new, encoding='utf-8')
    if check and stale:
        print('out of date, run python3 _scripts/omscs_figures/build.py:', *stale, sep='\n  ')
        return 1
    print(('checked' if check else 'wrote') + (f' {len(stale)} page(s)' if stale else ', all pages up to date'))
    return 0


if __name__ == '__main__':
    sys.exit(main('--check' in sys.argv[1:]))
