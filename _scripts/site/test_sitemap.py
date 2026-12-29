"""The built sitemap lists every page once, at the address the site shows.

Build the site first, then run:
    bundle exec jekyll build
    python3 -m unittest discover _scripts/site
Set SITE_DIR to test a build written somewhere other than _site.
"""
import os
import unittest
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SITE_DIR = Path(os.environ.get('SITE_DIR', ROOT / '_site'))
SITE = 'https://jcleow.github.io'
NS = {'sm': 'http://www.sitemaps.org/schemas/sitemap/0.9'}


def listed_urls():
    tree = ET.parse(SITE_DIR / 'sitemap.xml')
    return [loc.text for loc in tree.getroot().findall('sm:url/sm:loc', NS)]


def clean_url(page):
    return f'{SITE}/{page.relative_to(ROOT).with_suffix("").as_posix()}'


class SitemapTest(unittest.TestCase):
    def setUp(self):
        self.urls = listed_urls()

    def test_every_url_is_absolute_on_the_live_domain(self):
        # Arrange, Act
        outside = [u for u in self.urls if not u.startswith(f'{SITE}/')]

        # Assert
        self.assertEqual(outside, [])

    def test_no_url_is_listed_twice(self):
        # Arrange, Act
        repeated = sorted({u for u in self.urls if self.urls.count(u) > 1})

        # Assert
        self.assertEqual(repeated, [])

    def test_each_notes_page_is_listed_at_its_clean_url(self):
        # Arrange
        pages = sorted(ROOT.glob('omscs/*/*.html')) + sorted(ROOT.glob('notes/*/*.html'))

        # Act
        missing = [clean_url(p) for p in pages if clean_url(p) not in self.urls]

        # Assert
        self.assertGreater(len(pages), 55)
        self.assertEqual(missing, [])

    def test_notes_pages_are_not_listed_with_html(self):
        # Arrange, Act
        with_html = [u for u in self.urls
                     if u.endswith('.html') and ('/omscs/' in u or '/notes/' in u)]

        # Assert
        self.assertEqual(with_html, [])

    def test_redirect_pages_are_left_out(self):
        # Arrange
        redirects = [f'{SITE}/omscs/{c}/' for c in ('aos', 'cn', 'dc', 'nlp')]

        # Act
        listed = [u for u in redirects if u in self.urls]

        # Assert
        self.assertEqual(listed, [])

    def test_blog_posts_and_pages_are_still_listed(self):
        # Arrange
        expected = [f'{SITE}/', f'{SITE}/archive.html', f'{SITE}/omscs/']

        # Act
        posts = [u for u in self.urls if u.startswith(f'{SITE}/20')]

        # Assert
        self.assertGreater(len(posts), 0)
        for url in expected:
            self.assertIn(url, self.urls)


if __name__ == '__main__':
    unittest.main()
