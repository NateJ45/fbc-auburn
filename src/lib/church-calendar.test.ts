// The church calendar's arithmetic (src/lib/church-calendar.ts), ported with the file from First
// Baptist Muncie (clients/fbcm). The events are built inline as plain objects, the shape the
// Studio's events are mapped into (src/lib/sanity-events.ts, tested in sanity-events.test.ts).
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  daysPlural,
  occurrences,
  timeLabel,
  timeRange,
  whenLine,
  type CalendarEvent,
  type Recurrence,
} from './church-calendar.ts';

const rule = (r: Partial<Recurrence>): Recurrence => ({
  freq: 'WEEKLY',
  interval: 1,
  until: null,
  count: null,
  byDay: [],
  byDayOrdinal: [],
  byMonthDay: [],
  ...r,
});

const event = (e: Partial<CalendarEvent>): CalendarEvent => ({
  uid: 'x',
  title: 'Event',
  location: '',
  description: '',
  date: '2026-10-01',
  startMinutes: 18 * 60,
  durationMinutes: 60,
  allDayDays: 1,
  recurrence: null,
  unreadRule: null,
  exdates: new Set(),
  cancelled: false,
  zone: 'UTC',
  ...e,
});

const days = (evs: CalendarEvent[], from: string, to: string, opts = {}) =>
  occurrences(evs, from, to, opts).map((o) => o.date);

test('weekly: on the chosen days, every other week, and a count stops it', () => {
  const twoDays = event({ date: '2026-10-05', recurrence: rule({ byDay: [1, 3] }) });
  assert.deepEqual(days([twoDays], '2026-10-05', '2026-10-14'), [
    '2026-10-05',
    '2026-10-07',
    '2026-10-12',
    '2026-10-14',
  ]);
  const fortnight = event({ date: '2026-10-01', recurrence: rule({ interval: 2, byDay: [4] }) });
  assert.deepEqual(days([fortnight], '2026-10-01', '2026-10-31'), [
    '2026-10-01',
    '2026-10-15',
    '2026-10-29',
  ]);
  const three = event({ date: '2026-10-01', recurrence: rule({ count: 3 }) });
  assert.deepEqual(days([three], '2026-10-01', '2026-12-31'), [
    '2026-10-01',
    '2026-10-08',
    '2026-10-15',
  ]);
});

test('monthly: the second Thursday and the last Friday', () => {
  const second = event({
    date: '2026-10-08',
    recurrence: rule({ freq: 'MONTHLY', byDayOrdinal: [{ day: 4, nth: 2 }] }),
  });
  assert.deepEqual(days([second], '2026-10-01', '2026-12-31'), [
    '2026-10-08',
    '2026-11-12',
    '2026-12-10',
  ]);
  const last = event({
    date: '2026-10-30',
    recurrence: rule({ freq: 'MONTHLY', byDayOrdinal: [{ day: 5, nth: -1 }] }),
  });
  assert.deepEqual(days([last], '2026-10-01', '2026-12-31'), [
    '2026-10-30',
    '2026-11-27',
    '2026-12-25',
  ]);
});

test('a skipped date and an end date are left out; a cancelled event only when asked for', () => {
  const weekly = event({
    date: '2026-10-01',
    recurrence: rule({ until: '2026-10-22' }),
    exdates: new Set(['2026-10-15']),
  });
  assert.deepEqual(days([weekly], '2026-10-01', '2026-12-31'), [
    '2026-10-01',
    '2026-10-08',
    '2026-10-22',
  ]);
  const off = event({ date: '2026-10-23', cancelled: true });
  assert.deepEqual(days([off], '2026-10-01', '2026-10-31'), []);
  const kept = occurrences([off], '2026-10-01', '2026-10-31', { includeCancelled: true });
  assert.deepEqual(
    kept.map((o) => [o.date, o.cancelled]),
    [['2026-10-23', true]],
  );
});

test('an all-day event over several days is on while it lasts', () => {
  const sale = event({
    date: '2026-10-23',
    startMinutes: null,
    durationMinutes: null,
    allDayDays: 2,
  });
  assert.deepEqual(days([sale], '2026-10-24', '2026-10-31'), ['2026-10-23']);
  assert.equal(
    whenLine({ date: '2026-10-23', through: null, allDayDays: 2 }),
    'October 23 to October 24',
  );
});

test('words: times, ranges and days', () => {
  assert.equal(timeLabel(570), '9:30 am');
  assert.equal(timeLabel(19 * 60), '7 pm');
  assert.equal(timeLabel(720), '12 noon');
  assert.equal(timeLabel(0), '12 am');
  assert.equal(timeRange(19 * 60, 90), '7 to 8:30 pm');
  assert.equal(timeRange(11 * 60 + 30, 90), '11:30 am to 1 pm');
  assert.equal(timeRange(null, null), 'All day');
  assert.equal(timeRange(645, null), '10:45 am');
  assert.equal(daysPlural([0]), 'Sundays');
  assert.equal(daysPlural([1, 3]), 'Mondays and Wednesdays');
  assert.equal(daysPlural([2, 3, 4]), 'Tuesdays, Wednesdays and Thursdays');
});
