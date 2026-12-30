// Tests for the progress logic in omscs/shared/notes-sidebar.js. Run with: node --test _scripts/omscs_notes/*.test.mjs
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
vm.runInContext(readFileSync(path.join(root, 'omscs/shared/notes-sidebar.js'), 'utf8'), ctx);
const core = ctx.NOTES_SIDEBAR_CORE;

test('each course keeps its stars and done marks under its own keys', () => {
  // Arrange
  const course = 'cn';

  // Act
  const keys = core.storeKeys(course);

  // Assert
  assert.deepEqual({ ...keys }, { star: 'cn-vn-star', done: 'cn-vn-done' });
});

test('toggling a key adds it when absent and removes it when present', () => {
  // Arrange
  const list = ['l01#a'];

  // Act
  const added = core.toggle(list, 'l01#b');
  const removed = core.toggle(added, 'l01#a');

  // Assert
  assert.deepEqual([...added], ['l01#a', 'l01#b']);
  assert.deepEqual([...removed], ['l01#b']);
});

test('marking a paper completes every one of its sections', () => {
  // Arrange
  const list = ['l01#a', 'l02#a'];

  // Act
  const out = core.toggleAll(list, ['l01#a', 'l01#b', 'l01#syn']);

  // Assert
  assert.deepEqual([...out].sort(), ['l01#a', 'l01#b', 'l01#syn', 'l02#a']);
});

test('unmarking a completed paper clears only its sections', () => {
  // Arrange
  const list = ['l01#a', 'l01#b', 'l02#a'];

  // Act
  const out = core.toggleAll(list, ['l01#a', 'l01#b']);

  // Assert
  assert.deepEqual([...out], ['l02#a']);
});

test('a folder count says how many of its sections are done and whether all are', () => {
  // Arrange
  const done = ['l01#a', 'l01#b', 'l02#a'];

  // Act
  const part = core.tally(done, ['l01#a', 'l01#b', 'l01#c']);
  const full = core.tally(done, ['l01#a', 'l01#b']);

  // Assert
  assert.deepEqual({ ...part }, { n: 2, total: 3, full: false });
  assert.deepEqual({ ...full }, { n: 2, total: 2, full: true });
});

test('the completion buttons name the unit the course is split into', () => {
  // Arrange
  const unit = 'module';

  // Act
  const labels = [core.unitLabel(unit, false), core.unitLabel(unit, true), core.sectionLabel(false), core.sectionLabel(true)];

  // Assert
  assert.deepEqual(labels, ['Mark module as completed', 'Module completed', 'Mark as completed', 'Completed']);
});

test('section slugs match the page router and the search index', () => {
  // Arrange
  const heading = 'Café: Why Lamport clocks aren’t enough!';

  // Act
  const slug = core.slugOf(heading);

  // Assert
  assert.equal(slug, 'cafe-why-lamport-clocks-aren-t-enough');
});

/* ---------- the browser's Save Page shortcut does nothing on a lesson page ---------- */

const key = (k, mods = {}) => ({ key: k, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false, ...mods });

test('Cmd+S and Ctrl+S are the save shortcut', () => {
  // Arrange
  const presses = [key('s', { metaKey: true }), key('s', { ctrlKey: true }), key('S', { metaKey: true })];

  // Act
  const saves = presses.map(core.isSaveShortcut);

  // Assert
  assert.deepEqual(saves, [true, true, true]);
});

test('S alone, or with Shift or Alt added, is not the save shortcut', () => {
  // Arrange
  const presses = [key('s'), key('s', { shiftKey: true }), key('s', { metaKey: true, shiftKey: true }), key('s', { ctrlKey: true, altKey: true }), key('d', { metaKey: true })];

  // Act
  const saves = presses.map(core.isSaveShortcut);

  // Assert
  assert.deepEqual(saves, [false, false, false, false, false]);
});
