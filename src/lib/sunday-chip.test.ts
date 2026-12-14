// The "This Sunday" chip (src/lib/sunday-chip.ts): the words for each moment, read on the church's
// clock, either side of daylight saving, with the Sunday edge times. Real dates: 2026-10-25 and
// 2026-11-08 are Sundays (EDT is UTC-4 through Nov 1, EST is UTC-5 after), 2026-03-08 is the
// spring-forward Sunday (2:00 am becomes 3:00 am).
import test from 'node:test';
import assert from 'node:assert/strict';
import { FALLBACK_FACTS, resolveChurchFacts } from './church-facts.ts';
import { chipTargets, chipText, staticLine, untilLabel, type ChipTarget } from './sunday-chip.ts';

const facts = resolveChurchFacts(FALLBACK_FACTS);
const at = (iso: string) => new Date(iso);
const sun = (date: string): ChipTarget => ({ date, start: 660, confirmed: true });

test('targets: this Sunday and the next, worship being the last Sunday gathering', () => {
  // Wednesday 2026-10-21 noon Eastern.
  const t = chipTargets(facts, at('2026-10-21T16:00:00Z'));
  assert.deepEqual(
    t.map((x) => [x.date, x.start]),
    [
      ['2026-10-25', 660],
      ['2026-11-01', 660],
    ],
  );
});

test('targets: on Sunday itself the day is still "this Sunday" until 90 minutes after worship starts', () => {
  const morning = chipTargets(facts, at('2026-10-25T13:00:00Z')); // 9:00 am EDT
  assert.equal(morning[0].date, '2026-10-25');
  const late = chipTargets(facts, at('2026-10-25T17:00:00Z')); // 1:00 pm EDT, past 12:30
  assert.equal(late[0].date, '2026-11-01');
});

test('targets: nothing when no Sunday gathering is set', () => {
  const none = resolveChurchFacts({
    ...FALLBACK_FACTS,
    serviceTimes: FALLBACK_FACTS.serviceTimes.filter((s) => s.day !== 'sunday'),
  });
  assert.deepEqual(chipTargets(none, at('2026-10-21T16:00:00Z')), []);
});

test('the built line is true at any moment and names the time', () => {
  assert.equal(staticLine(sun('2026-10-25')), 'Worship Sunday at 11:00 am');
});

test('a weekday says the next service', () => {
  const t = [sun('2026-10-25'), sun('2026-11-01')];
  assert.deepEqual(chipText(t, at('2026-10-21T16:00:00Z')), {
    state: 'next',
    text: 'Worship Sunday at 11:00 am',
  });
});

test('Sunday morning counts down, in minutes under an hour and hours above', () => {
  const t = [sun('2026-10-25'), sun('2026-11-01')];
  // 8:45 am EDT = 12:45Z, 135 minutes before: rounds to 2 h.
  assert.equal(
    chipText(t, at('2026-10-25T12:45:00Z'))?.text,
    'Worship today at 11:00 am, starts in 2 h',
  );
  // 10:15 am EDT, 45 minutes.
  assert.equal(
    chipText(t, at('2026-10-25T14:15:00Z'))?.text,
    'Worship today at 11:00 am, starts in 45 min',
  );
  assert.equal(chipText(t, at('2026-10-25T14:15:00Z'))?.state, 'today');
});

test('the edges: on now from 5 minutes before to 80 after, then next week', () => {
  const t = [sun('2026-10-25'), sun('2026-11-01')];
  assert.equal(chipText(t, at('2026-10-25T14:54:00Z'))?.state, 'today', '10:54, six minutes out');
  assert.equal(chipText(t, at('2026-10-25T14:55:00Z'))?.text, 'Worship is on now', '10:55');
  assert.equal(chipText(t, at('2026-10-25T15:00:00Z'))?.text, 'Worship is on now', '11:00 sharp');
  assert.equal(chipText(t, at('2026-10-25T16:19:00Z'))?.text, 'Worship is on now', '12:19');
  const after = chipText(t, at('2026-10-25T16:20:00Z'));
  assert.deepEqual(after, { state: 'next', text: 'Worship Sunday at 11:00 am' }, '12:20 moves on');
});

test('daylight saving: the same clock times in standard time (EST, UTC-5)', () => {
  const t = [sun('2026-11-08'), sun('2026-11-15')];
  // 10:55 am EST = 15:55Z.
  assert.equal(chipText(t, at('2026-11-08T15:55:00Z'))?.text, 'Worship is on now');
  // 10:54 am EST is still counting down, 6 min out.
  assert.equal(
    chipText(t, at('2026-11-08T15:54:00Z'))?.text,
    'Worship today at 11:00 am, starts in 6 min',
  );
  // The same UTC instant as an EDT 11:55 would be: 15:55Z on 2026-11-08 is NOT 11:55.
  assert.notEqual(
    chipText(t, at('2026-11-08T16:55:00Z'))?.state,
    'next',
    '11:55 EST still within worship',
  );
});

test('spring forward: the Sunday the clocks jump, worship is 11:00 EDT (15:00Z)', () => {
  const t = [sun('2026-03-08'), sun('2026-03-15')];
  // 8:00 am EDT = 12:00Z: three hours to go (the skipped hour is already behind us).
  assert.equal(
    chipText(t, at('2026-03-08T12:00:00Z'))?.text,
    'Worship today at 11:00 am, starts in 3 h',
  );
  assert.equal(chipText(t, at('2026-03-08T15:00:00Z'))?.text, 'Worship is on now');
});

test('the church clock decides, not the visitor: 8:00 am in California is 11:00 here', () => {
  const t = [sun('2026-10-25'), sun('2026-11-01')];
  assert.equal(chipText(t, at('2026-10-25T15:00:00Z'))?.text, 'Worship is on now');
});

test('a page left open past every target keeps its built line (null)', () => {
  assert.equal(chipText([sun('2026-10-25')], at('2026-12-01T12:00:00Z')), null);
  assert.equal(chipText([], at('2026-10-25T15:00:00Z')), null);
});

test('the Live now machinery wins: "not live" inside the window, "live" outside it', () => {
  const t = [sun('2026-10-25'), sun('2026-11-01')];
  // 11:10 by the clock, YouTube says not live yet: no "on now".
  assert.equal(chipText(t, at('2026-10-25T15:10:00Z'), false)?.text, 'Worship today at 11:00 am');
  // Running long: 12:25, past the 80 minutes, YouTube still says live.
  assert.equal(chipText(t, at('2026-10-25T16:25:00Z'), true)?.text, 'Worship is on now');
  // Before the lead, "live" does not pull the chip forward.
  assert.equal(chipText(t, at('2026-10-25T13:00:00Z'), true)?.state, 'today');
});

test('untilLabel', () => {
  assert.equal(untilLabel(0.2), '1 min');
  assert.equal(untilLabel(59), '59 min');
  assert.equal(untilLabel(60), '1 h');
  assert.equal(untilLabel(150), '3 h');
});
