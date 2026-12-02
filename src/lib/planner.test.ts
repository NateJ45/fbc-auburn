// scaffold-file: planner
// The Plan your Sunday planner's logic (src/lib/planner.ts, 2026-12-02).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  clockTime,
  plannerChips,
  plannerDefaults,
  plannerFor,
  plannerRows,
  PLANNER_WHO_OPTIONS,
} from './planner.ts';

test('clockTime reads a Sunday morning without am or pm', () => {
  assert.equal(clockTime(9 * 60 + 45), '9:45');
  assert.equal(clockTime(12 * 60), '12:00');
  assert.equal(clockTime(13 * 60 + 5), '1:05');
});

test('plannerRows drops rows with no time or title and sorts by time, ties in typed order', () => {
  const rows = plannerRows([
    { _key: 'a', startTime: '11:00', title: 'Worship' },
    { _key: 'b', startTime: '09:45', title: 'Kids class', who: 'kids' },
    { _key: 'c', startTime: '09:45', title: 'Adult class' },
    { _key: 'd', title: 'No time' },
    { _key: 'e', startTime: '10:00' },
    null,
    { _key: 'f', startTime: '09:30', title: 'Park', who: 'nobody' },
  ]);
  assert.deepEqual(
    rows.map((r) => [r.key, r.time, r.who]),
    [
      ['f', '9:30', 'everyone'],
      ['b', '9:45', 'kids'],
      ['c', '9:45', 'everyone'],
      ['a', '11:00', 'everyone'],
    ],
  );
});

test('chips show only groups some row is for, in the fixed order; defaults follow', () => {
  const rows = plannerRows([
    { startTime: '09:45', title: 'Youth', who: 'teen' },
    { startTime: '09:45', title: 'Kids', who: 'kids' },
  ]);
  const chips = plannerChips(rows);
  assert.deepEqual(
    chips.map((c) => c.value),
    ['kids', 'teen'],
  );
  assert.deepEqual(plannerDefaults(chips), ['kids']);
  assert.deepEqual(plannerDefaults(plannerChips(plannerRows([]))), []);
});

test('plannerFor names who is coming in plain words', () => {
  assert.equal(plannerFor([]), 'Just the grown-ups');
  assert.equal(plannerFor(['kids']), 'For you and your kids');
  assert.equal(plannerFor(['teen', 'baby']), 'For you and your little one and your teenager');
  assert.equal(
    plannerFor(['baby', 'kids', 'teen']),
    'For you and your little one, your kids and your teenager',
  );
});

test('the Studio list offers Everyone and every group', () => {
  assert.deepEqual(
    PLANNER_WHO_OPTIONS.map((o) => o.value),
    ['everyone', 'baby', 'kids', 'teen'],
  );
});
