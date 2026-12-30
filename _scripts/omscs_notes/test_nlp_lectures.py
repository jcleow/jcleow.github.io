"""Each NLP module header states its video count and total lecture time, matching its video links.

Run with: python3 -m unittest discover _scripts/omscs_notes
"""
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PAGES = sorted((ROOT / 'omscs' / 'nlp').glob('*.html'))
VIDEO_LENGTH = re.compile(r'<div class="srcl"><a [^>]*>.*?<span>([\d:]+) ↗</span></a></div>')
LECTURES = re.compile(r'<p class="src"><b>Lectures</b> ([^<]*)</p>')


def seconds(length):
    total = 0
    for part in length.split(':'):
        total = total * 60 + int(part)
    return total


def duration(total_seconds):
    minutes = round(total_seconds / 60)
    hours, minutes = divmod(minutes, 60)
    return f'{hours}h {minutes:02d}m' if hours else f'{minutes}m'


class NlpLecturesTest(unittest.TestCase):
    def test_there_are_pages_to_check(self):
        # Arrange, Act
        count = len(PAGES)

        # Assert
        self.assertEqual(count, 15)

    def test_duration_reads_as_hours_and_minutes(self):
        # Arrange
        cases = {7 * 60 + 21: '7m', 47 * 60 + 31: '48m', 60 * 60: '1h 00m', 112 * 60 + 10: '1h 52m'}

        for total, expected in cases.items():
            with self.subTest(total=total):
                # Act
                text = duration(total)

                # Assert
                self.assertEqual(text, expected)

    def test_header_states_video_count_and_total_time(self):
        for page in PAGES:
            with self.subTest(page=page.name):
                # Arrange
                text = page.read_text(encoding='utf-8')
                lengths = VIDEO_LENGTH.findall(text)
                count = len(lengths)
                noun = 'video' if count == 1 else 'videos'
                expected_tail = f' · {count} {noun} · {duration(sum(map(seconds, lengths)))}'

                # Act
                lectures = LECTURES.findall(text)

                # Assert
                self.assertGreater(count, 0)
                self.assertEqual(len(lectures), 1)
                self.assertTrue(lectures[0].endswith(expected_tail), f'{lectures[0]!r} should end with {expected_tail!r}')
