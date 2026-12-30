"""Tests for build_search_index.py. Run with: python3 -m unittest discover _scripts/omscs_search"""
import json
import os
import subprocess
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.dirname(__file__))
import build_search_index as b  # noqa: E402

FLAT = [
    {"l": "l09", "num": "L09", "title": "Spanner", "id": "a", "code": "9a", "name": "Structure", "s": "structure"},
    {"l": "l09", "num": "L09", "title": "Spanner", "id": "papers", "code": "", "name": "Required papers", "s": "papers"},
    {"l": "l10", "num": "L10", "title": "COPS", "id": "a", "code": "10a", "name": "Other", "s": "other"},
]

PAGE = f"""<!doctype html><html><head><title>x</title><style>.a{{color:red}}</style></head>
<body data-lesson="l09"><main>
<section class="ch" id="a" data-nav="9a · Structure">
<h2><span>9a</span>How Spanner is organized</h2>
<p class="src"><b>From the paper</b> Spanner paper, Section 2</p>
<div class="cols"><div class="txt">
<div class="intu"><b>Intuition:</b><ul><li>Data is sharded across <b>Paxos</b> groups.</li></ul></div>
<h4>Inside a spanserver<span class="ts">0:46</span></h4>
<ul><li>Each spanserver serves 100 to 1,000 <b>tablets</b>, stored on
<span class="tipw">Colossus<button type="button" class="tip" data-tip="Google’s distributed file system.">i</button></span>.</li></ul>
<figure class="dia"><div class="dw"><svg><text>svg label must not be indexed</text></svg></div>
<figcaption><b>Figure 0.</b> One tablet replicated in three datacenters.</figcaption></figure>
<h4>Why Lamport’s T₁ clocks fail</h4>
<p><b>Leases.</b> Real-time order can bypass the database.</p>
<div class="cp"><h4 class="cph">Checkpoint</h4><details class="qa"><summary>What is a tablet?</summary><p>A bag of mappings.</p></details></div>
</div></div>
<div class="lab" id="wx"><canvas></canvas><div class="stp"></div></div>
</section>
<section class="ch" id="papers" data-nav="Required papers"><h2>Required papers</h2><div class="cols"><div class="txt">
<ol><li><span class="pt">Spanner: Google’s Globally-Distributed Database</span></li></ol></div></div></section>
<section class="ch" id="hidden-extra" data-nav="Not in FLAT"><h2>Not navigable</h2><div class="txt"><p>skip me</p></div></section>
</main>
<script>const FLAT={json.dumps(FLAT)};</script>
<script>console.log("script text must not be indexed")</script>
</body></html>"""


class SlugifyTest(unittest.TestCase):
    def test_lowercases_and_joins_words_with_hyphens(self):
        # Arrange
        title = "Inside a spanserver"

        # Act
        slug = b.slugify(title)

        # Assert
        self.assertEqual(slug, "inside-a-spanserver")

    def test_folds_subscripts_and_drops_punctuation(self):
        # Arrange
        title = "Why Lamport’s T₁ clocks fail?"

        # Act
        slug = b.slugify(title)

        # Assert
        self.assertEqual(slug, "why-lamport-s-t1-clocks-fail")


class ExtractDocsTest(unittest.TestCase):
    def setUp(self):
        # Arrange
        self.docs = b.extract_docs(PAGE, "l09")
        self.by_anchor = {(d["s"], d["a"]): d for d in self.docs}

    def test_only_sections_listed_in_flat_for_this_page_are_indexed(self):
        # Act
        sections = sorted({d["s"] for d in self.docs})

        # Assert
        self.assertEqual(sections, ["papers", "structure"])

    def test_each_h4_starts_its_own_document_after_the_section_intro(self):
        # Act
        anchors = [d["a"] for d in self.docs if d["s"] == "structure"]

        # Assert
        self.assertEqual(anchors, ["", "inside-a-spanserver", "why-lamport-s-t1-clocks-fail", "checkpoint"])

    def test_video_timestamps_are_not_part_of_headings(self):
        # Act
        doc = self.by_anchor.get(("structure", "inside-a-spanserver"))

        # Assert
        self.assertIsNotNone(doc)
        self.assertEqual(doc["t"], "Inside a spanserver")
        self.assertNotIn("0:46", doc["x"])

    def test_document_carries_lesson_and_section_metadata(self):
        # Act
        doc = self.by_anchor[("structure", "inside-a-spanserver")]

        # Assert
        self.assertEqual(
            {k: doc[k] for k in ("l", "num", "lt", "code", "name", "h", "t")},
            {"l": "l09", "num": "L09", "lt": "Spanner", "code": "9a", "name": "Structure",
             "h": "How Spanner is organized", "t": "Inside a spanserver"},
        )

    def test_text_includes_prose_captions_and_info_notes(self):
        # Act
        text = self.by_anchor[("structure", "inside-a-spanserver")]["x"]

        # Assert
        self.assertIn("Each spanserver serves 100 to 1,000 tablets, stored on Colossus.", text)
        self.assertIn("Google’s distributed file system.", text)
        self.assertIn("One tablet replicated in three datacenters.", text)

    def test_formula_part_markers_are_not_part_of_the_text(self):
        # Arrange
        text = r"\[\theta^* = \htmlClass{fp-v}{\arg\min} \htmlClass{fp-n}{\sum_{i=1}^{n}} \mathrm{loss}\]"

        # Act
        cleaned = b.clean(text)

        # Assert
        self.assertEqual(cleaned, r"\[\theta^* = {\arg\min} {\sum_{i=1}^{n}} \mathrm{loss}\]")

    def test_text_excludes_svg_scripts_styles_and_icon_glyphs(self):
        # Act
        everything = " ".join(d["x"] for d in self.docs)

        # Assert
        self.assertNotIn("svg label", everything)
        self.assertNotIn("script text", everything)
        self.assertNotIn("color:red", everything)
        self.assertNotIn("Coloss usi", everything)
        self.assertNotIn("Colossusi", everything)

    def test_bold_terms_become_keywords_of_their_subsection(self):
        # Act
        intro = self.by_anchor[("structure", "")]
        sub = self.by_anchor[("structure", "inside-a-spanserver")]

        # Assert
        self.assertIn("Paxos", intro["k"])
        self.assertIn("tablets", sub["k"])
        self.assertNotIn("tablets", intro["k"])

    def test_figure_numbers_and_intuition_labels_are_not_keywords(self):
        # Act
        keywords = " ".join(d["k"] for d in self.docs)

        # Assert
        self.assertNotIn("Figure 0.", keywords)
        self.assertNotIn("Intuition:", keywords)

    def test_keywords_drop_trailing_punctuation(self):
        # Act
        keywords = self.by_anchor[("structure", "why-lamport-s-t1-clocks-fail")]["k"]

        # Assert
        self.assertEqual(keywords, "Why Lamport’s T₁ clocks fail Leases")

    def test_intuition_label_is_not_part_of_the_text(self):
        # Act
        text = self.by_anchor[("structure", "")]["x"]

        # Assert
        self.assertEqual(text, "Data is sharded across Paxos groups.")

    def test_checkpoint_questions_and_answers_are_searchable(self):
        # Act
        doc = self.by_anchor[("structure", "checkpoint")]

        # Assert
        self.assertIn("What is a tablet?", doc["x"])
        self.assertIn("A bag of mappings.", doc["x"])

    def test_section_without_h4_is_one_document(self):
        # Act
        papers = [d for d in self.docs if d["s"] == "papers"]

        # Assert
        self.assertEqual(len(papers), 1)
        self.assertIn("Globally-Distributed Database", papers[0]["x"])


class BuildCourseTest(unittest.TestCase):
    def _course(self, tmp):
        os.makedirs(os.path.join(tmp, "dc"))
        with open(os.path.join(tmp, "dc", "l09.html"), "w", encoding="utf-8") as f:
            f.write(PAGE)
        with open(os.path.join(tmp, "dc", "overview.html"), "w", encoding="utf-8") as f:
            f.write(f'<html><body><script>const FLAT={json.dumps(FLAT)};</script></body></html>')
        return os.path.join(tmp, "dc")

    def test_writes_a_script_that_defines_the_index(self):
        with tempfile.TemporaryDirectory() as tmp:
            # Arrange
            course = self._course(tmp)

            # Act
            changed = b.build_course(course)

            # Assert
            out = b.read(os.path.join(course, "search.js"))
            self.assertTrue(changed)
            self.assertIn("generated by _scripts/omscs_search/build_search_index.py", out)
            docs = json.loads(out[out.index("["):out.rindex("]") + 1])
            self.assertEqual(len(docs), 5)

    def test_rebuilding_unchanged_pages_reports_no_change(self):
        with tempfile.TemporaryDirectory() as tmp:
            # Arrange
            course = self._course(tmp)
            b.build_course(course)

            # Act
            changed = b.build_course(course)

            # Assert
            self.assertFalse(changed)

    def test_check_mode_reports_a_stale_index_without_writing(self):
        with tempfile.TemporaryDirectory() as tmp:
            # Arrange
            course = self._course(tmp)
            b.build_course(course)
            page = b.read(os.path.join(course, "l09.html"))
            with open(os.path.join(course, "l09.html"), "w", encoding="utf-8") as f:
                f.write(page.replace("Real-time order", "Wall-clock order"))
            before = b.read(os.path.join(course, "search.js"))

            # Act
            changed = b.build_course(course, check=True)

            # Assert
            self.assertTrue(changed)
            self.assertEqual(b.read(os.path.join(course, "search.js")), before)


class SharedCourseDataTest(unittest.TestCase):
    def test_flat_is_read_from_course_data_when_the_page_has_none(self):
        with tempfile.TemporaryDirectory() as tmp:
            # Arrange
            course = os.path.join(tmp, "dc")
            os.makedirs(course)
            with open(os.path.join(course, "index.md"), "w", encoding="utf-8") as f:
                f.write("---\n---\n")
            page = PAGE.replace(f"<script>const FLAT={json.dumps(FLAT)};</script>", '<script src="course-data.js"></script>')
            with open(os.path.join(course, "l09.html"), "w", encoding="utf-8") as f:
                f.write(page)
            with open(os.path.join(course, "course-data.js"), "w", encoding="utf-8") as f:
                f.write(f'const FLAT={json.dumps(FLAT)};const SITE_TITLE="DC visual notes";\n')

            # Act
            b.build_course(course)

            # Assert
            out = b.read(os.path.join(course, "search.js"))
            docs = json.loads(out[out.index("["):out.rindex("]") + 1])
            self.assertEqual(sorted({d["s"] for d in docs}), ["papers", "structure"])


class StagedBuildTest(unittest.TestCase):
    def _git(self, repo, *args):
        subprocess.run(["git", "-C", repo, *args], check=True, capture_output=True)

    def test_staged_build_indexes_what_is_staged_not_unstaged_edits(self):
        with tempfile.TemporaryDirectory() as repo:
            # Arrange
            course = os.path.join(repo, "omscs", "dc")
            os.makedirs(course)
            page = os.path.join(course, "l09.html")
            with open(page, "w", encoding="utf-8") as f:
                f.write(PAGE.replace("Real-time order", "Staged wording"))
            self._git(repo, "init", "-q")
            self._git(repo, "add", "omscs/dc/l09.html")
            with open(page, "w", encoding="utf-8") as f:
                f.write(PAGE.replace("Real-time order", "Unstaged wording"))

            # Act
            changed = b.build_course(course, staged_root=repo)

            # Assert
            out = b.read(os.path.join(course, "search.js"))
            self.assertTrue(changed)
            self.assertIn("Staged wording", out)
            self.assertNotIn("Unstaged wording", out)

    def test_staged_build_ignores_pages_that_are_not_tracked(self):
        with tempfile.TemporaryDirectory() as repo:
            # Arrange
            course = os.path.join(repo, "omscs", "dc")
            os.makedirs(course)
            with open(os.path.join(course, "l09.html"), "w", encoding="utf-8") as f:
                f.write(PAGE)
            self._git(repo, "init", "-q")

            # Act
            b.build_course(course, staged_root=repo)

            # Assert
            out = b.read(os.path.join(course, "search.js"))
            self.assertIn("window.NOTES_SEARCH=[];", out)


class CoursesTest(unittest.TestCase):
    def test_finds_every_course_folder_with_lesson_pages(self):
        with tempfile.TemporaryDirectory() as root:
            # Arrange
            for course in ("dc", "cn"):
                os.makedirs(os.path.join(root, "omscs", course))
                with open(os.path.join(root, "omscs", course, "index.md"), "w", encoding="utf-8") as f:
                    f.write("---\nredirect_to: l01\n---\n")
            os.makedirs(os.path.join(root, "omscs", "shared"))
            with open(os.path.join(root, "omscs", "shared", "notes-search.js"), "w", encoding="utf-8") as f:
                f.write("")

            # Act
            found = b.courses(root)

            # Assert
            self.assertEqual(found, [os.path.join(root, "omscs", c) for c in ("cn", "dc")])


if __name__ == "__main__":
    unittest.main()
