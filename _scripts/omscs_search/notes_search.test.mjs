// Tests for the search logic in omscs/shared/notes-search.js. Run with: node --test _scripts/omscs_search/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const ctx = { console };
ctx.window = ctx;
vm.createContext(ctx);
vm.runInContext(readFileSync(path.join(root, 'omscs/shared/minisearch.min.js'), 'utf8'), ctx);
vm.runInContext(readFileSync(path.join(root, 'omscs/shared/notes-search.js'), 'utf8'), ctx);
const core = ctx.NOTES_SEARCH_CORE;

const doc = (o) => ({ l: 'l09', num: 'L09', lt: 'Spanner', s: 'reads', code: '9d', name: 'Reads', h: 'Reading without locks', a: '', t: '', k: '', x: '', ...o });
const DOCS = [
  doc({ a: '', x: 'Reads at a fixed timestamp need no locks.' }),
  doc({ a: 'safe-time', t: 'Safe time', k: 'Safe time safe time', x: 'Every replica tracks a safe time, the largest timestamp at which it is up to date.' }),
  doc({ s: 'commit-wait', code: '9c', name: 'Commit wait', h: 'Timestamps that follow real time', a: 'why-lamport-clocks-are-not-enough', t: 'Why Lamport clocks are not enough', k: 'Why Lamport clocks are not enough', x: 'A Lamport clock orders events linked by messages.' }),
  doc({ s: 'commit-wait', code: '9c', name: 'Commit wait', h: 'Timestamps that follow real time', a: 'the-two-rules', t: 'The two rules', x: 'Lamport timestamps are mentioned here only in passing, deep in the text.' }),
  doc({ s: 'commit-wait', code: '9c', name: 'Commit wait', h: 'Timestamps that follow real time', a: 'within-one-paxos-group', t: 'Within one Paxos group', x: 'Abdication. A leader may give up its lease early.' }),
  doc({ l: 'l10', num: 'L10', lt: 'COPS', s: 'overview', code: '10a', name: 'Overview', h: 'COPS overview', a: '', x: 'Causal consistency for wide-area storage.' }),
];

test('a word in a subsection heading ranks above the same word deep in the text', () => {
  // Arrange
  const idx = core.makeIndex(DOCS, ctx.MiniSearch);

  // Act
  const res = core.search(idx, DOCS, 'lamport', 'l09');

  // Assert
  assert.equal(res[0].doc.a, 'why-lamport-clocks-are-not-enough');
  assert.ok(res.some(r => r.doc.a === 'the-two-rules'));
});

test('a partly typed last word matches by prefix', () => {
  // Arrange
  const idx = core.makeIndex(DOCS, ctx.MiniSearch);

  // Act
  const res = core.search(idx, DOCS, 'safe ti', 'l09');

  // Assert
  assert.equal(res[0].doc.a, 'safe-time');
});

test('a small typo still finds the word', () => {
  // Arrange
  const idx = core.makeIndex(DOCS, ctx.MiniSearch);

  // Act
  const res = core.search(idx, DOCS, 'lamprt', 'l09');

  // Assert
  assert.ok(res.length > 0);
  assert.equal(res[0].doc.a, 'why-lamport-clocks-are-not-enough');
});

test('another form of the same word matches', () => {
  // Arrange
  const idx = core.makeIndex(DOCS, ctx.MiniSearch);

  // Act
  const res = core.search(idx, DOCS, 'abdicate', 'l09');

  // Assert
  assert.equal(res[0]?.doc.a, 'within-one-paxos-group');
});

test('highlighting marks the whole matched word', () => {
  // Arrange
  const text = 'Abdication. A leader may give up its lease early.';

  // Act
  const snip = core.snippet(text, ['abdicat'], 80);

  // Assert
  assert.equal(snip, '<mark>Abdication</mark>. A leader may give up its lease early.');
});

test('when no subsection has every word, subsections with some of them are shown', () => {
  // Arrange
  const idx = core.makeIndex(DOCS, ctx.MiniSearch);

  // Act
  const res = core.search(idx, DOCS, 'lamport causal', 'l09');

  // Assert
  const anchors = res.map(r => r.doc.l + '#' + r.doc.s);
  assert.ok(anchors.includes('l09#commit-wait'));
  assert.ok(anchors.includes('l10#overview'));
});

test('an empty query lists one entry per section, current lesson first', () => {
  // Arrange
  const idx = core.makeIndex(DOCS, ctx.MiniSearch);

  // Act
  const res = core.search(idx, DOCS, '   ', 'l10');

  // Assert
  assert.deepEqual([...res.map(r => r.doc.l + '#' + r.doc.s)], ['l10#overview', 'l09#reads', 'l09#commit-wait']);
});

test('links open the subsection, on this page or another', () => {
  // Arrange
  const sub = DOCS[2], intro = DOCS[0];

  // Act
  const samePage = core.href(sub, 'l09');
  const otherPage = core.href(sub, 'l10');
  const sectionOnly = core.href(intro, 'l09');

  // Assert
  assert.equal(samePage, '#commit-wait/why-lamport-clocks-are-not-enough');
  assert.equal(otherPage, 'l09#commit-wait/why-lamport-clocks-are-not-enough');
  assert.equal(sectionOnly, '#reads');
});

test('links keep the .html extension when the notes are opened from disk', () => {
  // Arrange
  const sub = DOCS[2];

  // Act
  const fromDisk = core.href(sub, 'l10', '.html');

  // Assert
  assert.equal(fromDisk, 'l09.html#commit-wait/why-lamport-clocks-are-not-enough');
});

test('the snippet is cut around the first match and marks the matched words', () => {
  // Arrange
  const text = 'x '.repeat(200) + 'Every replica tracks a safe time, the largest timestamp. ' + 'y '.repeat(200);

  // Act
  const snip = core.snippet(text, ['safe'], 80);

  // Assert
  assert.match(snip, /^…/);
  assert.match(snip, /…$/);
  assert.match(snip, /a <mark>safe<\/mark> time/);
  assert.ok(snip.replace(/<\/?mark>/g, '').length <= 84);
});

test('the snippet escapes HTML in the notes text', () => {
  // Arrange
  const text = 'if t < t_safe then answer <now>';

  // Act
  const snip = core.snippet(text, ['answer'], 80);

  // Assert
  assert.equal(snip, 'if t &lt; t_safe then <mark>answer</mark> &lt;now&gt;');
});

test('the slug matches the one the index builder computes', () => {
  // Arrange
  const heading = 'Why Lamport’s T₁ clocks fail?';

  // Act
  const slug = core.slugify(heading);

  // Assert
  assert.equal(slug, 'why-lamport-s-t1-clocks-fail');
});

test('recent searches keep the newest first, without duplicates, up to five', () => {
  // Arrange
  const old = ['paxos', 'raft', 'cops', 'spanner', 'chord'];

  // Act
  const next = core.remember(old, '  Raft ');

  // Assert
  assert.deepEqual([...next], ['raft', 'paxos', 'cops', 'spanner', 'chord']);
  assert.deepEqual([...core.remember(old, 'lamport')], ['lamport', 'paxos', 'raft', 'cops', 'spanner']);
  assert.deepEqual([...core.remember(old, '  ')], old);
});
