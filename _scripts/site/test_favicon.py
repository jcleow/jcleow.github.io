"""Every page has a favicon: /favicon.ico at the root, which browsers request on their own, and an SVG linked from the blog's head.

Build the site first, then run:
    bundle exec jekyll build
    python3 -m unittest discover _scripts/site
Set SITE_DIR to test a build written somewhere other than _site.
"""
import os
import struct
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SITE_DIR = Path(os.environ.get('SITE_DIR', ROOT / '_site'))


def ico_sizes(data):
    """The (width, height) of each image in an .ico file; 0 in the header means 256."""
    reserved, kind, count = struct.unpack('<HHH', data[:6])
    if reserved != 0 or kind != 1:
        raise ValueError('not an icon file')
    return [(data[6 + 16 * i] or 256, data[7 + 16 * i] or 256) for i in range(count)]


class FaviconTest(unittest.TestCase):
    def test_root_favicon_is_an_icon_with_small_and_large_sizes(self):
        # Arrange
        icon = SITE_DIR / 'favicon.ico'

        # Act
        sizes = ico_sizes(icon.read_bytes())

        # Assert
        self.assertIn((16, 16), sizes)
        self.assertIn((32, 32), sizes)
        self.assertIn((48, 48), sizes)

    def test_blog_pages_link_the_svg_favicon(self):
        # Arrange
        page = (SITE_DIR / 'index.html').read_text(encoding='utf-8')

        # Act
        linked = '<link rel="icon" href="/favicon.svg" type="image/svg+xml">' in page

        # Assert
        self.assertTrue(linked)
        self.assertTrue((SITE_DIR / 'favicon.svg').is_file())
