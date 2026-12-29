"""Every OMSCS notes page carries the tags search engines and link previews read.

Run with: python3 -m unittest discover _scripts/omscs_notes
"""
import html
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SITE = 'https://jcleow.github.io'
PAGES = sorted(ROOT.glob('omscs/*/*.html'))


def head_of(page):
    text = page.read_text(encoding='utf-8')
    return text[:text.index('</head>')]


def metas(head, attr, name):
    pattern = rf'<meta {attr}="{re.escape(name)}" content="([^"]*)">'
    return [html.unescape(v) for v in re.findall(pattern, head)]


def clean_url(page):
    return f'{SITE}/{page.relative_to(ROOT).with_suffix("").as_posix()}'


class PageMetaTest(unittest.TestCase):
    def test_there_are_pages_to_check(self):
        # Arrange, Act
        count = len(PAGES)

        # Assert
        self.assertGreater(count, 50)

    def test_each_page_has_one_non_empty_description(self):
        for page in PAGES:
            with self.subTest(page=page.relative_to(ROOT).as_posix()):
                # Arrange
                head = head_of(page)

                # Act
                found = metas(head, 'name', 'description')

                # Assert
                self.assertEqual(len(found), 1)
                self.assertTrue(found[0].strip())

    def test_descriptions_skip_the_shared_boilerplate(self):
        for page in PAGES:
            with self.subTest(page=page.relative_to(ROOT).as_posix()):
                # Arrange
                head = head_of(page)

                # Act
                description = metas(head, 'name', 'description')[0]

                # Assert
                self.assertNotIn('Each sub-lecture has an animated canvas', description)

    def test_the_old_custom_search_tag_is_gone(self):
        for page in PAGES:
            with self.subTest(page=page.relative_to(ROOT).as_posix()):
                # Arrange
                head = head_of(page)

                # Act
                found = metas(head, 'name', 'claude:search')

                # Assert
                self.assertEqual(found, [])

    def test_canonical_url_is_the_clean_address_without_html(self):
        for page in PAGES:
            with self.subTest(page=page.relative_to(ROOT).as_posix()):
                # Arrange
                head = head_of(page)

                # Act
                found = re.findall(r'<link rel="canonical" href="([^"]*)">', head)

                # Assert
                self.assertEqual(found, [clean_url(page)])

    def test_link_preview_tags_match_the_page(self):
        for page in PAGES:
            with self.subTest(page=page.relative_to(ROOT).as_posix()):
                # Arrange
                head = head_of(page)
                title = html.unescape(re.search(r'<title>([^<]*)</title>', head).group(1))
                description = metas(head, 'name', 'description')[0]

                # Act
                og = {k: metas(head, 'property', f'og:{k}')
                      for k in ('type', 'site_name', 'title', 'description', 'url')}

                # Assert
                self.assertEqual(og, {
                    'type': ['article'],
                    'site_name': ['Jit Corn'],
                    'title': [title],
                    'description': [description],
                    'url': [clean_url(page)],
                })


if __name__ == '__main__':
    unittest.main()
