// Tests for the course switcher in omscs/shared/notes-courses.js. Run with: node --test _scripts/omscs_notes/*.test.mjs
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
vm.runInContext(readFileSync(path.join(root, 'omscs/shared/notes-courses.js'), 'utf8'), ctx);
const core = ctx.NOTES_COURSES_CORE;

test('lists every course in the order of the OMSCS index page', () => {
  // Arrange
  const current = 'cn';

  // Act
  const links = core.courseLinks(current, '');

  // Assert
  assert.deepEqual([...links].map(l => l.code), ['CS 6210', 'CS 6250', 'CS 7210', 'CS 7650']);
  assert.deepEqual([...links].map(l => l.short), ['AOS', 'CN', 'DC', 'NLP']);
});

test('every course on the index page has an entry', () => {
  // Arrange
  const index = readFileSync(path.join(root, 'omscs/index.md'), 'utf8');
  const listed = [...index.matchAll(/"\/omscs\/([a-z]+)\/"/g)].map(m => m[1]);

  // Act
  const ids = [...core.courseLinks('dc', '')].map(l => l.id);

  // Assert
  assert.deepEqual(ids, listed);
});

test('links open the first lesson of each course, relative to the current course folder', () => {
  // Arrange
  const overHttp = '';
  const fromDisk = '.html';

  // Act
  const clean = core.courseLinks('dc', overHttp);
  const disk = core.courseLinks('dc', fromDisk);

  // Assert
  assert.deepEqual([...clean].map(l => l.href), ['../aos/l02', '../cn/m1', '../dc/l01', '../nlp/m01']);
  assert.deepEqual([...disk].map(l => l.href), ['../aos/l02.html', '../cn/m1.html', '../dc/l01.html', '../nlp/m01.html']);
});

test('marks only the current course', () => {
  // Arrange
  const current = 'nlp';

  // Act
  const links = core.courseLinks(current, '');

  // Assert
  assert.deepEqual([...links].filter(l => l.current).map(l => l.id), ['nlp']);
});

test('marks no course when the page is outside the courses', () => {
  // Arrange
  const current = 'unknown';

  // Act
  const links = core.courseLinks(current, '');

  // Assert
  assert.equal([...links].some(l => l.current), false);
});
