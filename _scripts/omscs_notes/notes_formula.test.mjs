// Tests for the formula breakdowns in omscs/shared/notes-formula.js. Run with: node --test _scripts/omscs_notes/*.test.mjs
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
vm.runInContext(readFileSync(path.join(root, 'omscs/shared/notes-formula.js'), 'utf8'), ctx);
const core = ctx.NOTES_FORMULA_CORE;
const rect = (left, top, width, height) => ({ left, top, width, height, right: left + width, bottom: top + height });

test('callouts are ordered by where their part sits in the formula, left to right', () => {
  // Arrange
  const parts = { g: rect(300, 0, 20, 30), n: rect(40, 0, 30, 60), v: rect(100, 0, 60, 30), b: rect(360, 0, 20, 30) };

  // Act
  const order = core.order(['n', 'v', 'g', 'b'].reverse(), parts);

  // Assert
  assert.deepEqual([...order], ['n', 'v', 'g', 'b']);
});

test('a callout whose part is missing goes last instead of breaking the order', () => {
  // Arrange
  const parts = { b: rect(200, 0, 20, 30), n: rect(10, 0, 20, 30) };

  // Act
  const order = core.order(['x', 'b', 'n'], parts);

  // Assert
  assert.deepEqual([...order], ['n', 'b', 'x']);
});

test('callouts on one line can take leader lines, wrapped ones cannot', () => {
  // Arrange
  const oneLine = [rect(0, 100, 80, 40), rect(90, 100.5, 80, 52), rect(180, 100, 80, 40)];
  const wrapped = [rect(0, 100, 80, 40), rect(90, 100, 80, 40), rect(0, 150, 80, 40)];

  // Act
  const results = [core.oneRow(oneLine), core.oneRow(wrapped), core.oneRow([])];

  // Assert
  assert.deepEqual(results, [true, false, false]);
});

test('a leader drops straight down when its part is above its callout, relative to the figure', () => {
  // Arrange
  const origin = { left: 100, top: 50 };
  const part = rect(140, 60, 40, 30);
  const note = rect(110, 150, 120, 40);

  // Act
  const line = core.leader(part, note, origin);

  // Assert
  assert.deepEqual({ ...line }, { x1: 60, y1: 43, x2: 60, y2: 100 });
});

test('a leader to a callout above the formula rises from the top of its part to the bottom of the callout', () => {
  // Arrange
  const origin = { left: 0, top: 0 };
  const part = rect(140, 100, 40, 30);
  const note = rect(110, 20, 120, 40);

  // Act
  const line = core.leader(part, note, origin, true);

  // Assert
  assert.deepEqual({ ...line }, { x1: 160, y1: 97, x2: 160, y2: 60 });
});

test('a leader to a callout off to one side meets the nearest end of its top edge, inset from the corner', () => {
  // Arrange
  const origin = { left: 0, top: 0 };
  const part = rect(500, 10, 40, 30);
  const note = rect(100, 100, 200, 40);

  // Act
  const line = core.leader(part, note, origin);

  // Assert
  assert.deepEqual({ ...line }, { x1: 520, y1: 43, x2: 286, y2: 100 });
});
