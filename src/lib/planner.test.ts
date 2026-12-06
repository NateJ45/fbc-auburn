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
  plannerComingHref,
  plannerParty,
  plannerSummary,
  plannerVisible,
  partyWords,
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

test('the party key list always starts with grown-ups, then the groups in chip order', () => {
  assert.equal(plannerParty([]), 'grownups');
  assert.equal(plannerParty(['teen', 'baby']), 'grownups,baby,teen');
  assert.equal(plannerComingHref(['kids']), '/plan-your-visit/?party=grownups,kids#coming');
});

test('partyWords echoes only known keys, in order, and ignores the rest', () => {
  assert.equal(partyWords('grownups,baby'), 'grown-ups, a toddler');
  assert.equal(partyWords('teen,kids,grownups'), 'grown-ups, kids, a teenager');
  assert.equal(partyWords('<script>,nope'), '');
  assert.equal(partyWords(null), '');
  assert.equal(partyWords(''), '');
});

test('plannerSummary lists the morning in one sentence (compact) or counts it (full)', () => {
  const rows = [
    { time: '9:30', title: 'Front door', who: 'everyone' },
    { time: '9:45', title: 'Kids class', who: 'kids' },
    { time: '9:45', title: 'Nursery', who: 'baby' },
    { time: '11:00', title: 'Worship', who: 'everyone' },
  ];
  assert.deepEqual(
    plannerVisible(rows, ['kids']).map((r) => r.title),
    ['Front door', 'Kids class', 'Worship'],
  );
  assert.equal(
    plannerSummary(rows, ['kids'], true),
    '9:30 Front door, 9:45 Kids class and 11:00 Worship',
  );
  assert.equal(plannerSummary(rows, [], false), '2 stops, 9:30 to 11:00');
  assert.equal(plannerSummary([], [], true), '');
});
