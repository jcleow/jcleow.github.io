"""The built OMSCS notes pages get their shared header, sidebar and scripts from _includes/omscs/.

Build the site first, then run:
    bundle exec jekyll build
    python3 -m unittest discover _scripts/site
Set SITE_DIR to test a build written somewhere other than _site.
"""
import os
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SITE_DIR = Path(os.environ.get('SITE_DIR', ROOT / '_site'))
# Courses whose pages use the includes. The other courses follow in later changes.
COURSES = ['dc']


def built_pages(course):
    """The built copy of each notes page, leaving out the redirect pages built from index.md and overview.md."""
    return [SITE_DIR / 'omscs' / course / p.name for p in sorted((ROOT / 'omscs' / course).glob('*.html'))]


def lesson_folders(html):
    """Each lesson folder in the sidebar, as (data-l, is it open)."""
    return [(m[2], 'open' in m[1].split()) for m in re.finditer(r'<div class="fd([^"]*)" data-l="([^"]+)">', html)]


class OmscsPagesTest(unittest.TestCase):
    def test_no_liquid_is_left_in_a_built_page(self):
        # Arrange
        pages = [p for c in COURSES for p in built_pages(c)]

        # Act
        leftover = [p.name for p in pages if re.search(r'\{[{%]-?\s*(include|if|assign|endif|raw)\b', p.read_text())]

        # Assert
        self.assertGreater(len(pages), 0)
        self.assertEqual(leftover, [])

    def test_sidebar_opens_only_the_current_lesson(self):
        # Arrange
        page = SITE_DIR / 'omscs' / 'dc' / 'l10.html'

        # Act
        opened = [l for l, is_open in lesson_folders(page.read_text()) if is_open]

        # Assert
        self.assertEqual(opened, ['l10'])

    def test_sidebar_opens_the_credits_folder_on_the_credits_page(self):
        # Arrange
        page = SITE_DIR / 'omscs' / 'dc' / 'credits.html'

        # Act
        html = page.read_text()
        opened = [l for l, is_open in lesson_folders(html) if is_open]

        # Assert
        self.assertEqual(opened, ['attr'])
        self.assertIn('<a class="fl gd cur" href="credits.html">', html)

    def test_every_page_has_the_shared_header_and_scripts(self):
        # Arrange
        pages = [p for c in COURSES for p in built_pages(c)]

        # Act
        missing = [p.name for p in pages
                   if '<header class="top">' not in (html := p.read_text()) or 'notes-sidebar.js' not in html]

        # Assert
        self.assertEqual(missing, [])

    def test_local_scripts_and_styles_carry_a_build_version(self):
        # Arrange
        pages = [p for c in COURSES for p in built_pages(c)]
        local = re.compile(r'(?:src|href)="((?:\.\./shared/)?[\w.-]+\.(?:js|css))"')

        # Act
        unversioned = sorted({f'{p.name}: {m[1]}' for p in pages for m in local.finditer(p.read_text())})

        # Assert
        self.assertEqual(unversioned, [])


if __name__ == '__main__':
    unittest.main()
