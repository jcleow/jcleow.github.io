// Tests for the export logic in omscs/shared/notes-export.js. Run with: node --test _scripts/omscs_notes/*.test.mjs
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
vm.runInContext(readFileSync(path.join(root, 'omscs/shared/notes-export.js'), 'utf8'), ctx);
const core = ctx.NOTES_EXPORT_CORE;

const SITE = 'https://jcleow.github.io';
const FLAT = [
  { l: 'l09', num: 'L09', title: 'Spanner', id: 'a', code: '1', name: 'Why Spanner', s: 'why-spanner' },
  { l: 'l10', num: 'L10', title: 'Memcache and COPS', id: 'a', code: '2', name: 'Overview', s: 'overview' },
  { l: 'l10', num: 'L10', title: 'Memcache and COPS', id: 'l2', code: 'C5.2', name: 'Failures and conflicts', s: 'failures-and-conflicts' },
];
const hl = (page, sec, exact, start, note = '') => ({ id: exact, page, sec, exact, prefix: '', suffix: '', start, end: start + exact.length, color: 'yellow', note });
const base = { course: 'dc', title: 'DC visual notes', site: SITE, date: '2026-12-31', flat: FLAT };

test('each course reads its own highlights, stars and completed marks', () => {
  // Arrange
  const course = 'cn';

  // Act
  const keys = core.storeKeys(course);

  // Assert
  assert.deepEqual({ ...keys }, { hl: 'cn-vn-hl', star: 'cn-vn-star', done: 'cn-vn-done' });
});

test('the Markdown groups highlights by lesson and section in course order, each in reading order', () => {
  // Arrange
  const highlights = [
    hl('l10', 'l2', 'it simply stops issuing new requests', 50, 'Clients need no recovery.'),
    hl('l09', 'a', 'TrueTime', 5, 'Line one\nLine two'),
    hl('l10', 'l2', 'fail-stop', 10),
  ];

  // Act
  const md = core.toMarkdown({ ...base, highlights, stars: [{ key: 'l10-p2', name: 'L10 · COPS' }] });

  // Assert
  assert.equal(md, `# DC visual notes: my highlights and notes

Exported on 2026-12-31 from ${SITE}/omscs/dc/

## Starred papers

- L10 · COPS

## L09 Spanner

### [1 Why Spanner](${SITE}/omscs/dc/l09#why-spanner)

> TrueTime

Line one
Line two

## L10 Memcache and COPS

### [C5.2 Failures and conflicts](${SITE}/omscs/dc/l10#failures-and-conflicts)

> fail-stop

> it simply stops issuing new requests

Clients need no recovery.
`);
});

test('a highlight whose section no longer exists is listed under its lesson', () => {
  // Arrange
  const highlights = [hl('l10', 'gone', 'an old passage', 0)];

  // Act
  const md = core.toMarkdown({ ...base, highlights, stars: [] });

  // Assert
  assert.match(md, /## L10 Memcache and COPS\n\n### \[Other sections\]\(https:\/\/jcleow\.github\.io\/omscs\/dc\/l10\)\n\n> an old passage\n/);
});

test('a highlight whose lesson no longer exists is still exported', () => {
  // Arrange
  const highlights = [hl('l99', 'a', 'from a removed lesson', 0)];

  // Act
  const md = core.toMarkdown({ ...base, highlights, stars: [] });

  // Assert
  assert.match(md, /## l99\n\n### \[Other sections\]\(https:\/\/jcleow\.github\.io\/omscs\/dc\/l99\)\n\n> from a removed lesson\n/);
});

test('blank notes and trailing spaces in notes are left out', () => {
  // Arrange
  const highlights = [hl('l09', 'a', 'TrueTime', 5, '  \n'), hl('l09', 'a', 'commit wait', 20, 'Waits out the uncertainty.   ')];

  // Act
  const md = core.toMarkdown({ ...base, highlights, stars: [] });

  // Assert
  assert.match(md, /> TrueTime\n\n> commit wait\n\nWaits out the uncertainty\.\n$/);
});

test('an empty export says there is nothing yet', () => {
  // Arrange
  const input = { ...base, highlights: [], stars: [] };

  // Act
  const md = core.toMarkdown(input);

  // Assert
  assert.equal(md, `# DC visual notes: my highlights and notes

Exported on 2026-12-31 from ${SITE}/omscs/dc/

You have no highlights or starred papers in this course yet.
`);
});

test('the backup keeps everything needed to restore highlights, stars and completed marks', () => {
  // Arrange
  const highlights = [hl('l09', 'a', 'TrueTime', 5, 'A note')];

  // Act
  const backup = core.toBackup({ course: 'dc', site: SITE, exported: '2026-12-31T09:30:00.000Z', highlights, stars: ['l10-p2'], done: ['l09#a', 'l10#l2'] });

  // Assert
  assert.deepEqual(JSON.parse(JSON.stringify(backup)), {
    format: 'omscs-visual-notes-backup',
    version: 1,
    course: 'dc',
    site: `${SITE}/omscs/dc/`,
    exported: '2026-12-31T09:30:00.000Z',
    highlights,
    stars: ['l10-p2'],
    done: ['l09#a', 'l10#l2'],
  });
});

test('file names carry the course and the date', () => {
  // Arrange
  const date = '2026-12-31';

  // Act
  const md = core.fileName('dc', date, 'md');
  const json = core.fileName('dc', date, 'json');

  // Assert
  assert.equal(md, 'dc-notes-2026-12-31.md');
  assert.equal(json, 'dc-notes-backup-2026-12-31.json');
});
