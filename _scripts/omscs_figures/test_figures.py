"""The figure generator: SVG helpers, placement in a lesson page, and committed pages matching the generator.

Run with: python3 -m unittest discover _scripts/omscs_figures
"""
import unittest

import build
import svgkit

PAGE = '''<main><section class="ch" id="a" data-nav="1a · Alpha Topic">
<h2><span>1a</span>Alpha Topic</h2>
<div class="cols"><div class="txt">
<h4>First part<span class="ts">0:00</span></h4>
<ul><li>one</li></ul>
<h4>Second part<span class="ts">1:00</span></h4>
<ul><li>two</li></ul>
<div class="eq">x</div>
<ul><li>three</li></ul>
</div></div></section>
<section class="ch" id="b" data-nav="1b · Beta">
<h2><span>1b</span>Beta</h2>
<div class="cols"><div class="txt">
<h4>First part<span class="ts">0:00</span></h4>
<ul><li>four</li></ul>
</div></div></section></main>'''


def fig(key):
    return f'<figure class="dia" data-fig="{key}"><svg></svg><figcaption>c</figcaption></figure>'


class RichTextTest(unittest.TestCase):
    def test_subscript_shifts_down_then_restores_the_baseline(self):
        # Arrange
        source = 'x_{i} + y'

        # Act
        out = svgkit.rich(source, 10)

        # Assert
        self.assertEqual(out, 'x<tspan dy="3" font-size="7.2">i</tspan><tspan dy="-3"> + y</tspan>')

    def test_math_digits_are_set_upright_in_katex_main(self):
        # Arrange
        source = 'θ_{11}'

        # Act
        out = svgkit.rich(source, 10, math=True)

        # Assert
        self.assertIn('<tspan font-family="KaTeX_Main" font-style="normal">11</tspan>', out)

    def test_text_is_escaped(self):
        # Arrange
        source = 'a < b & c'

        # Act
        out = svgkit.rich(source, 10)

        # Assert
        self.assertEqual(out, 'a &lt; b &amp; c')


class ArrowTest(unittest.TestCase):
    def test_arrowhead_tip_sits_on_the_end_point(self):
        # Arrange
        points = [(0, 0), (100, 0)]

        # Act
        out = svgkit.arrow(points, 't')

        # Assert
        self.assertIn('class="ah f-t" points="100.0,0.0 ', out)
        self.assertIn('class="ln s-t"', out)


class ConnectTest(unittest.TestCase):
    def test_edges_end_in_an_arrowhead_on_the_target_node_edge(self):
        # Arrange
        sources, target = [0, 100], [100]

        # Act
        out = svgkit.connect(sources, 200, target, 0, r=10, head=6)

        # Assert
        self.assertEqual(out.count('class="ah f-n"'), 2)
        self.assertIn('points="100.0,10.0 ', out)

    def test_edges_are_plain_lines_by_default(self):
        # Arrange
        sources, target = [0], [100]

        # Act
        out = svgkit.connect(sources, 200, target, 0)

        # Assert
        self.assertNotIn('class="ah', out)


class CollapsibleTest(unittest.TestCase):
    def test_wraps_the_figure_in_a_closed_box_with_its_summary(self):
        # Arrange
        inner = fig('w')

        # Act
        out = svgkit.collapsible('A worked example', inner)

        # Assert
        self.assertTrue(out.startswith('<details class="xmp" data-figwrap><summary>A worked example</summary>'))
        self.assertIn(inner, out)
        self.assertNotIn(' open', out.split('>', 1)[0])


class PlaceTest(unittest.TestCase):
    def test_figure_goes_after_the_last_list_of_its_subsection(self):
        # Arrange
        figures = {'alpha-topic/second-part': fig('k')}

        # Act
        out = build.place(PAGE, figures)

        # Assert
        self.assertIn('<ul><li>three</li></ul>\n' + fig('k') + '\n</div>', out)

    def test_lists_inside_other_figures_are_not_the_subsection_bullets(self):
        # Arrange
        breakdown = '<figure class="fbd"><div class="fbdw"><ul class="fbdl"><li>callout</li></ul></div></figure>'
        page = PAGE.replace('<ul><li>four</li></ul>', '<ul><li>four</li></ul>\n' + breakdown)
        figures = {'beta/first-part': fig('k')}

        # Act
        out = build.place(page, figures)

        # Assert
        self.assertIn('<ul><li>four</li></ul>\n' + fig('k') + '\n' + breakdown, out)

    def test_same_heading_in_another_section_is_told_apart(self):
        # Arrange
        figures = {'beta/first-part': fig('k')}

        # Act
        out = build.place(PAGE, figures)

        # Assert
        self.assertIn('<ul><li>four</li></ul>\n' + fig('k'), out)
        self.assertNotIn('<ul><li>one</li></ul>\n' + fig('k'), out)

    def test_placing_again_replaces_instead_of_duplicating(self):
        # Arrange
        figures = {'alpha-topic/first-part': fig('k')}
        once = build.place(PAGE, figures)

        # Act
        twice = build.place(once, figures)

        # Assert
        self.assertEqual(twice, once)

    def test_figures_dropped_from_the_module_are_removed(self):
        # Arrange
        placed = build.place(PAGE, {'alpha-topic/first-part': fig('k')})

        # Act
        out = build.place(placed, {})

        # Assert
        self.assertEqual(out, PAGE)

    def test_a_collapsible_figure_is_replaced_and_removed_like_any_other(self):
        # Arrange
        both = fig('k') + '\n' + svgkit.collapsible('A worked example', fig('w'))
        once = build.place(PAGE, {'alpha-topic/first-part': both})

        # Act
        twice = build.place(once, {'alpha-topic/first-part': both})
        dropped = build.place(once, {})

        # Assert
        self.assertEqual(twice, once)
        self.assertEqual(once.count('<details'), 1)
        self.assertEqual(dropped, PAGE)

    def test_unknown_subsection_is_an_error(self):
        # Arrange
        figures = {'alpha-topic/no-such-part': fig('k')}

        # Act, Assert
        with self.assertRaises(KeyError):
            build.place(PAGE, figures)


class CommittedPagesTest(unittest.TestCase):
    def test_every_page_with_a_figure_module_matches_the_generator(self):
        for page, module in build.modules():
            with self.subTest(page=page.name):
                # Arrange
                text = page.read_text(encoding='utf-8')

                # Act
                expected = build.place(text, module.F)

                # Assert
                self.assertEqual(text, expected, f'run: python3 _scripts/omscs_figures/build.py')

    def test_there_is_at_least_one_module(self):
        # Arrange, Act
        count = len(list(build.modules()))

        # Assert
        self.assertGreater(count, 0)
