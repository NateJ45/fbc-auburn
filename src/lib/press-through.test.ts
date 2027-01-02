// Safe to edit by hand
// Which presses count while one page turns into the next (src/scripts/press-through.ts).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { counts, NOT_YET_MS, SAME_SPOT_PX, sameSpot } from '../scripts/press-through.ts';

const press = { clicks: 1, again: false, inFrame: false, since: 500 };

test('a press counts once the new page shows', () => {
  assert.equal(counts(press), true);
  assert.equal(counts({ ...press, since: NOT_YET_MS }), true);
});

test('a press on the page itself does not count before the new one shows', () => {
  assert.equal(counts({ ...press, since: NOT_YET_MS - 1 }), false);
  assert.equal(counts({ ...press, since: -Infinity }), false);
});

test('a press on the header or the footer, which both pages share, always counts', () => {
  assert.equal(counts({ ...press, inFrame: true, since: 10 }), true);
  assert.equal(counts({ ...press, inFrame: true, since: -Infinity }), true);
});

test('the second half of a double-click never counts, quick or slow', () => {
  assert.equal(counts({ ...press, clicks: 2 }), false);
  assert.equal(counts({ ...press, again: true }), false);
  assert.equal(counts({ ...press, again: true, inFrame: true }), false);
});

test('two presses are on the same spot when they are a finger apart or less', () => {
  assert.equal(sameSpot({ x: 100, y: 100 }, { x: 104, y: 97 }), true);
  assert.equal(sameSpot({ x: 100, y: 100 }, { x: 101 + SAME_SPOT_PX, y: 100 }), false);
  assert.equal(sameSpot(null, { x: 0, y: 0 }), false);
});
