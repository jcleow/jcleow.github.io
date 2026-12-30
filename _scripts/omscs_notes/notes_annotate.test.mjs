// Tests for the highlight anchoring logic in omscs/shared/notes-annotate.js. Run with: node --test _scripts/omscs_notes/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const ctx = {};
ctx.window = ctx;
vm.createContext(ctx);
vm.runInContext(readFileSync(path.join(root, 'omscs/shared/notes-annotate.js'), 'utf8'), ctx);
const core = ctx.NOTES_ANNOTATE_CORE;

const PAGE = 'Chain replication keeps a chain of servers. Writes go to the head and travel down the chain. ' +
  'Reads go to the tail, so a read only sees writes that every server has applied. ' +
  'If the head fails, its successor becomes the new head. If the tail fails, its predecessor becomes the new tail.';
const at = (text, quote, from = 0) => { const s = text.indexOf(quote, from); return [s, s + quote.length]; };
const plain = x => JSON.parse(JSON.stringify(x));

/* ---------- text built from the page's text nodes ---------- */

test('each course keeps its highlights under its own key', () => {
  // Arrange
  const course = 'dc';

  // Act
  const key = core.storeKey(course);

  // Assert
  assert.equal(key, 'dc-vn-hl');
});

test('runs of whitespace collapse to one space, also across text nodes', () => {
  // Arrange
  const chunks = [{ data: '  Reads go\n   to ', block: 1 }, { data: '  the tail', block: 1 }];

  // Act
  const { text } = core.buildText(chunks);

  // Assert
  assert.equal(text, 'Reads go to the tail');
});

test('text from separate blocks is separated by a space', () => {
  // Arrange
  const chunks = [{ data: 'retried safely.', block: 1 }, { data: 'A set carries', block: 2 }];

  // Act
  const { text } = core.buildText(chunks);

  // Assert
  assert.equal(text, 'retried safely. A set carries');
});

test('inline elements in the same block join without a space', () => {
  // Arrange
  const chunks = [{ data: 'the ', block: 1 }, { data: 'head', block: 1 }, { data: '’s successor', block: 1 }];

  // Act
  const { text } = core.buildText(chunks);

  // Assert
  assert.equal(text, 'the head’s successor');
});

test('a point in a text node maps to its index in the text, and back', () => {
  // Arrange
  const t = core.buildText([{ data: 'Reads  go', block: 1 }, { data: 'to the tail', block: 2 }]);

  // Act
  const i = t.toIndex(1, 3);
  const start = t.toStart(i);
  const end = t.toEnd(t.text.length);

  // Assert
  assert.equal(t.text.slice(i), 'the tail');
  assert.deepEqual(plain(start), { chunk: 1, offset: 3 });
  assert.deepEqual(plain(end), { chunk: 1, offset: 11 });
});

test('a point inside collapsed whitespace maps to the next kept character', () => {
  // Arrange
  const t = core.buildText([{ data: 'Reads   go', block: 1 }]);

  // Act
  const i = t.toIndex(0, 7);

  // Assert
  assert.equal(t.text.slice(i), 'go');
});

test('the space between two blocks belongs to neither block', () => {
  // Arrange
  const t = core.buildText([{ data: 'safely.', block: 1 }, { data: 'A set', block: 2 }]);

  // Act
  const end = t.toEnd(t.text.indexOf(' ') + 1);
  const start = t.toStart(t.text.indexOf(' '));

  // Assert
  assert.deepEqual(plain(end), { chunk: 0, offset: 7 });
  assert.deepEqual(plain(start), { chunk: 1, offset: 0 });
});

/* ---------- describing a selection ---------- */

test('a highlight saves its text, the words around it and its position', () => {
  // Arrange
  const [s, e] = at(PAGE, 'travel down the chain');

  // Act
  const d = core.describe(PAGE, s, e);

  // Assert
  assert.equal(d.exact, 'travel down the chain');
  assert.equal(d.prefix, 'vers. Writes go to the head and ');
  assert.equal(d.prefix.length, core.CONTEXT);
  assert.equal(d.suffix, '. Reads go to the tail, so a rea');
  assert.equal(d.start, s);
  assert.equal(d.end, e);
});

test('the context is cut short at the start and end of the text', () => {
  // Arrange
  const [s, e] = at(PAGE, 'Chain replication');

  // Act
  const d = core.describe(PAGE, s, e);

  // Assert
  assert.equal(d.prefix, '');
  assert.equal(d.suffix.length, core.CONTEXT);
});

/* ---------- finding a highlight again ---------- */

test('an unchanged page finds the highlight where it was', () => {
  // Arrange
  const [s, e] = at(PAGE, 'every server has applied');
  const saved = core.describe(PAGE, s, e);

  // Act
  const m = core.locate(PAGE, saved);

  // Assert
  assert.deepEqual(plain(m), { start: s, end: e, errors: 0 });
});

test('text added before the highlight does not lose it', () => {
  // Arrange
  const [s, e] = at(PAGE, 'every server has applied');
  const saved = core.describe(PAGE, s, e);
  const edited = 'A new opening sentence about the protocol. ' + PAGE;

  // Act
  const m = core.locate(edited, saved);

  // Assert
  assert.equal(edited.slice(m.start, m.end), 'every server has applied');
  assert.equal(m.errors, 0);
});

test('a repeated phrase picks the copy whose surrounding words match', () => {
  // Arrange: "becomes the new" appears twice; the highlight is on the second one
  const [s, e] = at(PAGE, 'becomes the new', PAGE.indexOf('tail fails'));
  const saved = core.describe(PAGE, s, e);
  const edited = PAGE.replace('Chain replication keeps', 'In chain replication, the system keeps');

  // Act
  const m = core.locate(edited, saved);

  // Assert
  assert.equal(m.start, edited.indexOf('becomes the new', edited.indexOf('tail fails')));
});

test('identical copies with identical context fall back to the saved position', () => {
  // Arrange
  const text = 'ack ack ack ack ack ack ack ack ack ack ack ack ack ack ack ack ack ack ack ack';
  const s = 40;
  const saved = core.describe(text, s, s + 3);

  // Act
  const m = core.locate(text, saved);

  // Assert
  assert.equal(m.start, s);
});

test('a small edit inside the highlight still finds it, at the new wording', () => {
  // Arrange
  const [s, e] = at(PAGE, 'so a read only sees writes that every server has applied');
  const saved = core.describe(PAGE, s, e);
  const edited = PAGE.replace('so a read only sees writes', 'so a read only ever sees writes');

  // Act
  const m = core.locate(edited, saved);

  // Assert
  assert.equal(edited.slice(m.start, m.end), 'so a read only ever sees writes that every server has applied');
  assert.equal(m.errors, 5);
});

test('a typo fixed inside the highlight still finds it', () => {
  // Arrange
  const typo = PAGE.replace('predecessor', 'predecesor');
  const [s, e] = at(typo, 'its predecesor becomes the new tail');
  const saved = core.describe(typo, s, e);

  // Act
  const m = core.locate(PAGE, saved);

  // Assert
  assert.equal(PAGE.slice(m.start, m.end), 'its predecessor becomes the new tail');
  assert.equal(m.errors, 1);
});

test('a rewritten passage is not found, so the highlight becomes an orphan', () => {
  // Arrange
  const [s, e] = at(PAGE, 'If the head fails, its successor becomes the new head.');
  const saved = core.describe(PAGE, s, e);
  const edited = PAGE.replace('If the head fails, its successor becomes the new head.', 'A failed head is replaced by the next server in line.');

  // Act
  const m = core.locate(edited, saved);

  // Assert
  assert.equal(m, null);
});

test('a short highlight must match exactly', () => {
  // Arrange
  const [s, e] = at(PAGE, 'tail');
  const saved = core.describe(PAGE, s, e);
  const edited = PAGE.replaceAll('tail', 'tall');

  // Act
  const m = core.locate(edited, saved);

  // Assert
  assert.equal(m, null);
});

test('an empty highlight is never found', () => {
  // Arrange
  const saved = { exact: '', prefix: '', suffix: '', start: 0, end: 0 };

  // Act
  const m = core.locate(PAGE, saved);

  // Assert
  assert.equal(m, null);
});

test('exact-only search skips fuzzy matching', () => {
  // Arrange
  const typo = PAGE.replace('predecessor', 'predecesor');
  const [s, e] = at(typo, 'its predecesor becomes the new tail');
  const saved = core.describe(typo, s, e);

  // Act
  const m = core.locate(PAGE, saved, { fuzzy: false });

  // Assert
  assert.equal(m, null);
});

/* ---------- fuzzy search ---------- */

test('fuzzy search finds the closest substring within the error budget', () => {
  // Arrange
  const text = 'the quick brown fox jumps over the lazy dog';

  // Act
  const found = core.approxSearch(text, 'brwn fox', 1);

  // Assert
  assert.deepEqual(plain(found), [{ start: 10, end: 19, errors: 1 }]);
});

test('fuzzy search returns nothing when every match costs too much', () => {
  // Arrange
  const text = 'the quick brown fox jumps over the lazy dog';

  // Act
  const found = core.approxSearch(text, 'purple cat', 2);

  // Assert
  assert.deepEqual(plain(found), []);
});

/* ---------- clicking a highlight ---------- */

test('a click inside overlapping highlights picks the shortest one', () => {
  // Arrange
  const placed = [{ id: 'long', start: 0, end: 50 }, { id: 'short', start: 10, end: 20 }, { id: 'apart', start: 60, end: 70 }];

  // Act
  const hit = core.hitTest(placed, 15);
  const miss = core.hitTest(placed, 55);

  // Assert
  assert.equal(hit.id, 'short');
  assert.equal(miss, null);
});

test('a click on the character just after a highlight misses it', () => {
  // Arrange
  const placed = [{ id: 'a', start: 10, end: 20 }];

  // Act
  const hit = core.hitTest(placed, 20);

  // Assert
  assert.equal(hit, null);
});

/* ---------- a new highlight over existing ones ---------- */

test('a new highlight leaves highlights it does not touch alone', () => {
  // Arrange
  const placed = [{ id: 'before', start: 0, end: 10 }, { id: 'after', start: 40, end: 50 }];

  // Act
  const changes = core.overwrite(placed, 10, 40, PAGE);

  // Assert
  assert.deepEqual(plain(changes), []);
});

test('a new highlight replaces a highlight it covers', () => {
  // Arrange
  const [s, e] = at(PAGE, 'Writes go to the head');
  const placed = [{ id: 'old', start: s + 7, end: s + 12 }];

  // Act
  const changes = core.overwrite(placed, s, e, PAGE);

  // Assert
  assert.deepEqual(plain(changes), [{ id: 'old', pieces: [] }]);
});

test('a new highlight trims the end of a highlight it overlaps, without its trailing space', () => {
  // Arrange
  const [s, e] = at(PAGE, 'Writes go to the head');
  const [ns] = at(PAGE, 'the head');
  const placed = [{ id: 'old', start: s, end: e }];

  // Act
  const changes = core.overwrite(placed, ns, e, PAGE);

  // Assert
  const [k0, k1] = at(PAGE, 'Writes go to');
  assert.deepEqual(plain(changes), [{ id: 'old', pieces: [{ start: k0, end: k1 }] }]);
});

test('a new highlight inside an older one splits it in two', () => {
  // Arrange
  const [s, e] = at(PAGE, 'Writes go to the head and travel down the chain');
  const [ns, ne] = at(PAGE, 'the head');
  const placed = [{ id: 'old', start: s, end: e }];

  // Act
  const changes = core.overwrite(placed, ns, ne, PAGE);

  // Assert
  const [a0, a1] = at(PAGE, 'Writes go to'), [b0, b1] = at(PAGE, 'and travel down the chain');
  assert.deepEqual(plain(changes), [{ id: 'old', pieces: [{ start: a0, end: a1 }, { start: b0, end: b1 }] }]);
});

test('a leftover piece shorter than two characters is dropped', () => {
  // Arrange
  const [s, e] = at(PAGE, 'Writes go');
  const placed = [{ id: 'old', start: s, end: e }];

  // Act
  const changes = core.overwrite(placed, s + 1, e, PAGE);

  // Assert
  assert.deepEqual(plain(changes), [{ id: 'old', pieces: [] }]);
});

/* ---------- math: any part of a formula can be highlighted, and is painted as smooth bands ---------- */

const MATH = [{ start: 10, end: 20 }, { start: 30, end: 45 }];

test('a highlight is split into plain text parts and the parts of each formula it covers', () => {
  // Arrange
  const [start, end] = [5, 35];

  // Act
  const parts = core.splitAtMath(start, end, MATH);

  // Assert
  assert.deepEqual(plain(parts), { text: [{ start: 5, end: 10 }, { start: 20, end: 30 }], math: [{ i: 0, start: 10, end: 20 }, { i: 1, start: 30, end: 35 }] });
});

test('a highlight inside a formula keeps exactly the selected part of it', () => {
  // Arrange
  const [start, end] = [12, 17];

  // Act
  const parts = core.splitAtMath(start, end, MATH);

  // Assert
  assert.deepEqual(plain(parts), { text: [], math: [{ i: 0, start: 12, end: 17 }] });
});

test('a highlight that only touches the edge of a formula leaves the formula out', () => {
  // Arrange
  const [start, end] = [20, 30];

  // Act
  const parts = core.splitAtMath(start, end, MATH);

  // Assert
  assert.deepEqual(plain(parts), { text: [{ start: 20, end: 30 }], math: [] });
});

const box = (left, right, top, bottom) => ({ left, right, top, bottom });

test('the selected glyphs of a formula become one band from the first to the last, as tall as its line', () => {
  // Arrange
  const lines = [box(0, 140, 10, 30)];
  const glyphs = [box(20, 30, 14, 26), box(50, 70, 12, 28), box(100, 110, 14, 26)];

  // Act
  const bands = core.bands(glyphs, lines);

  // Assert
  assert.deepEqual(plain(bands), [box(20, 110, 10, 30)]);
});

test('a band grows only where a glyph sticks out of the line, as a limit above a sum does', () => {
  // Arrange
  const lines = [box(0, 140, 10, 30)];
  const glyphs = [box(20, 30, 14, 26), box(50, 60, 0, 8), box(48, 72, 8, 34)];

  // Act
  const bands = core.bands(glyphs, lines);

  // Assert
  assert.deepEqual(plain(bands), [box(20, 72, 0, 30)]);
});

test('a glyph box only slightly taller than the line, from the math font, does not grow the band', () => {
  // Arrange
  const lines = [box(0, 140, 10, 30)];
  const glyphs = [box(20, 30, 8, 33), box(40, 60, 9, 32)];

  // Act
  const bands = core.bands(glyphs, lines);

  // Assert
  assert.deepEqual(plain(bands), [box(20, 60, 10, 30)]);
});

test('glyphs of an inline formula wrapped onto two lines make one band per line', () => {
  // Arrange
  const rows = [box(300, 400, 100, 120), box(0, 80, 130, 150)];
  const glyphs = [box(320, 330, 104, 116), box(380, 395, 104, 116), box(5, 20, 134, 146)];

  // Act
  const bands = core.bands(glyphs, rows);

  // Assert
  assert.deepEqual(plain(bands), [box(320, 395, 100, 120), box(5, 20, 130, 150)]);
});

test('no glyphs make no bands', () => {
  // Arrange
  const rows = [box(0, 40, 10, 30)];

  // Act
  const bands = core.bands([], rows);

  // Assert
  assert.deepEqual(plain(bands), []);
});
