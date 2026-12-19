import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { canMove, movePlan, shiftStored, sundayGone, weekMoment } from './studio-week.ts';

const at = (iso: string) => new Date(iso);

describe('weekMoment', () => {
  it('follows the week on the church clock', () => {
    assert.equal(weekMoment(at('2026-12-17T15:00:00Z'), false), 'prep'); // Thursday
    assert.equal(weekMoment(at('2026-12-20T14:00:00Z'), true), 'today'); // Sunday 9 am
    assert.equal(weekMoment(at('2026-12-20T20:00:00Z'), false), 'after'); // Sunday 3 pm
    assert.equal(weekMoment(at('2026-12-21T15:00:00Z'), false), 'after'); // Monday
    assert.equal(weekMoment(at('2026-12-23T15:00:00Z'), false), 'quiet'); // Wednesday
  });
  it('uses the church day, not UTC, late in the evening', () => {
    // 11 pm Wednesday in Ohio is already Thursday in UTC.
    assert.equal(weekMoment(at('2026-12-24T04:00:00Z'), false), 'quiet');
  });
  it('finds the Sunday just gone', () => {
    assert.equal(sundayGone(at('2026-12-21T15:00:00Z')), '2026-12-20');
    assert.equal(sundayGone(at('2026-12-20T20:00:00Z')), '2026-12-20');
  });
});

describe('moving a date', () => {
  const now = at('2026-12-19T15:00:00Z');
  it('keeps the clock time across a daylight saving change', () => {
    // 6 pm on March 12 (EST) to March 15, 2027 (EDT starts March 14).
    assert.equal(shiftStored('2027-03-12T23:00:00.000Z', 3), '2027-03-15T22:00:00.000Z');
    assert.equal(shiftStored('2026-12-31', 1), '2027-01-01');
  });
  it('moves the start and the end together', () => {
    const p = movePlan(
      'event',
      { start: '2026-12-24T23:00:00.000Z', end: '2026-12-25T00:00:00.000Z', repeats: 'none' },
      '2026-12-24',
      '2026-12-23',
      now,
    );
    assert.deepEqual(p.ok && p.set, {
      start: '2026-12-23T23:00:00.000Z',
      end: '2026-12-24T00:00:00.000Z',
    });
  });
  it('a notice with only an end moves only that', () => {
    const p = movePlan(
      'notice',
      { endDate: '2026-12-22T17:00:00.000Z' },
      '2026-12-22',
      '2026-12-24',
      now,
    );
    assert.deepEqual(p.ok && p.set, { endDate: '2026-12-24T17:00:00.000Z' });
  });
  it('says no to repeats, past publish times, changed Sundays and no move', () => {
    const ev = { start: '2026-12-24T23:00:00.000Z', repeats: 'weekly' };
    assert.equal(movePlan('event', ev, '2026-12-24', '2026-12-23', now).ok, false);
    const pub = { publishAt: '2026-12-22T14:00:00.000Z' };
    assert.equal(movePlan('publish', pub, '2026-12-22', '2026-12-18', now).ok, false);
    assert.equal(movePlan('publish', pub, '2026-12-22', '2026-12-19', now).ok, false);
    assert.equal(movePlan('change', {}, '2026-12-20', '2026-12-27', now).ok, false);
    assert.equal(
      movePlan('sermon', { date: '2026-12-20' }, '2026-12-20', '2026-12-20', now).ok,
      false,
    );
    assert.equal(canMove('change'), false);
  });
});
