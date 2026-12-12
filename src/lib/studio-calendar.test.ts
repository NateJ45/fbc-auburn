// Foundation, edit with care
// The Studio Calendar's pure half (src/lib/studio-calendar.ts, docs/agent/studio-calendar.md).

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { churchClock } from './church-calendar.ts';
import { toCalendarEvents } from './sanity-events.ts';
import {
  agendaDays,
  changeItems,
  churchInstant,
  churchToday,
  eventItems,
  gridRange,
  monthGrid,
  monthTitle,
  newEventOn,
  noticeItems,
  pickLatest,
  placeItems,
  publishItems,
  sermonItems,
  shiftMonth,
} from './studio-calendar.ts';

const DEC = { year: 2026, month: 11 };

describe('the month grid', () => {
  it('starts on a Sunday and ends on a Saturday', () => {
    // December 1, 2026 is a Tuesday; the 31st is a Thursday.
    assert.deepEqual(gridRange(DEC), { from: '2026-11-29', to: '2027-01-02' });
    const cells = monthGrid(DEC, '2026-12-12');
    assert.equal(cells.length, 35);
    assert.equal(cells[0].weekday, 0);
    assert.equal(cells[34].weekday, 6);
  });

  it('marks the days outside the month and today', () => {
    const cells = monthGrid(DEC, '2026-12-12');
    assert.equal(cells[0].inMonth, false);
    assert.equal(cells.filter((c) => c.inMonth).length, 31);
    assert.deepEqual(
      cells.filter((c) => c.isToday).map((c) => c.day),
      ['2026-12-12'],
    );
  });

  it('gives six rows when the month needs them, and four when it can', () => {
    assert.equal(monthGrid({ year: 2026, month: 7 }, '2026-12-12').length, 42); // August 2026
    assert.equal(monthGrid({ year: 2026, month: 1 }, '2026-12-12').length, 28); // February 2026
  });

  it('moves between months across the new year', () => {
    assert.deepEqual(shiftMonth(DEC, 1), { year: 2027, month: 0 });
    assert.deepEqual(shiftMonth({ year: 2027, month: 0 }, -1), DEC);
    assert.deepEqual(shiftMonth(DEC, -12), { year: 2025, month: 11 });
    assert.equal(monthTitle(DEC), 'December 2026');
  });

  it('reads today on the church clock, not the browser clock', () => {
    // 3 am UTC on the 13th is still the evening of the 12th in Ohio.
    assert.equal(churchToday(new Date('2026-12-13T03:00:00Z')), '2026-12-12');
  });
});

describe('events', () => {
  const docs = [
    {
      _id: 'wed',
      title: 'Wednesday prayer',
      slug: 'prayer',
      start: '2026-12-02T23:30:00Z', // 6:30 pm Ohio
      repeats: 'weekly',
    },
    {
      _id: 'one',
      title: 'Cookie swap',
      start: '2026-12-13T20:00:00Z',
      location: 'Fellowship Hall',
    },
    { _id: 'camp', title: 'Retreat', start: '2026-12-18T15:00:00Z', allDay: true, days: 3 },
    { _id: 'off', title: 'Choir', start: '2026-12-09T23:00:00Z', cancelled: true },
  ];
  const { from, to } = gridRange(DEC);
  const items = eventItems(toCalendarEvents(docs), from, to, new Set(['one']));

  it('shows a weekly event on every week', () => {
    const days = items.filter((i) => i.title === 'Wednesday prayer').map((i) => i.day);
    assert.deepEqual(days, ['2026-12-02', '2026-12-09', '2026-12-16', '2026-12-23', '2026-12-30']);
  });

  it('keeps the church clock, with the time in plain words', () => {
    const prayer = items.find((i) => i.title === 'Wednesday prayer');
    assert.equal(prayer?.time, '6:30 pm');
    assert.deepEqual(prayer?.target, { doc: 'wed', type: 'event' });
  });

  it('carries the place, the unpublished mark and cancelled ones', () => {
    const swap = items.find((i) => i.title === 'Cookie swap');
    assert.equal(swap?.note, 'Fellowship Hall');
    assert.equal(swap?.unpublished, true);
    assert.equal(items.find((i) => i.title === 'Choir')?.muted, true);
  });

  it('puts a multi-day all-day event on each of its days', () => {
    const days = items.filter((i) => i.title === 'Retreat');
    assert.deepEqual(
      days.map((i) => [i.day, i.span, i.time]),
      [
        ['2026-12-18', 'start', 'All day'],
        ['2026-12-19', 'middle', 'All day'],
        ['2026-12-20', 'end', 'All day'],
      ],
    );
  });
});

describe('sermons and notices', () => {
  it('places a sermon on its date and leaves others out of the range', () => {
    const out = sermonItems(
      [
        { _id: 's1', title: 'Grace alone', date: '2026-12-13' },
        { _id: 's2', title: 'Old one', date: '2026-01-04' },
        { _id: 's3', title: '', date: '2026-12-20', unpublished: true },
        { _id: 's4', title: 'No date' },
      ],
      '2026-11-29',
      '2027-01-02',
    );
    assert.deepEqual(
      out.map((i) => [i.day, i.title, i.unpublished]),
      [
        ['2026-12-13', 'Grace alone', false],
        ['2026-12-20', 'Untitled sermon', true],
      ],
    );
  });

  it('runs a notice from its start to its end, on the church clock', () => {
    const out = noticeItems(
      [
        {
          _id: 'n1',
          internalTitle: 'Food drive',
          startDate: '2026-12-08T14:00:00Z',
          endDate: '2026-12-10T04:30:00Z', // 11:30 pm on the 9th in Ohio
        },
      ],
      '2026-11-29',
      '2027-01-02',
    );
    assert.deepEqual(
      out.map((i) => [i.day, i.span]),
      [
        ['2026-12-08', 'start'],
        ['2026-12-09', 'end'],
      ],
    );
  });

  it('clips a run to the grid, and places half-dated and off notices sensibly', () => {
    const out = noticeItems(
      [
        {
          _id: 'a',
          message: 'Long run',
          startDate: '2026-11-01T15:00:00Z',
          endDate: '2026-12-02T15:00:00Z',
        },
        { _id: 'b', message: 'From', startDate: '2026-12-15T15:00:00Z' },
        { _id: 'c', message: 'Until', endDate: '2026-12-20T15:00:00Z' },
        { _id: 'd', message: 'Off', startDate: '2026-12-15T15:00:00Z', enabled: false },
        { _id: 'e', message: 'No dates' },
      ],
      '2026-11-29',
      '2027-01-02',
    );
    assert.deepEqual(
      out.filter((i) => i.key.startsWith('notice-a')).map((i) => i.day),
      ['2026-11-29', '2026-11-30', '2026-12-01', '2026-12-02'],
    );
    assert.deepEqual(
      out.filter((i) => i.title === 'From').map((i) => i.day),
      ['2026-12-15'],
    );
    assert.deepEqual(
      out.filter((i) => i.title === 'Until').map((i) => i.day),
      ['2026-12-20'],
    );
    assert.equal(
      out.some((i) => i.title === 'Off' || i.title === 'No dates'),
      false,
    );
  });
});

describe('publishing and changed Sundays', () => {
  it('places only drafts, on the church day they go live', () => {
    const out = publishItems(
      [
        { _id: 'drafts.p1', _type: 'page', publishAt: '2026-12-16T02:30:00Z', name: 'Christmas' }, // 9:30 pm on the 15th
        { _id: 'p2', _type: 'page', publishAt: '2026-12-16T15:00:00Z', name: 'Leftover' },
        { _id: 'drafts.p3', _type: 'sermon', publishAt: '2027-03-01T15:00:00Z', name: 'Far off' },
      ],
      '2026-11-29',
      '2027-01-02',
      (t) => (t === 'page' ? 'Page' : t),
    );
    assert.deepEqual(
      out.map((i) => [i.day, i.title, i.time]),
      [['2026-12-15', 'Christmas', '9:30 pm']],
    );
  });

  it('reads A different Sunday through the site reader', () => {
    const out = changeItems(
      [
        { _key: 'k1', date: '2026-12-20', change: 'cancelled', service: 'Sunday School' },
        { _key: 'k2', date: '2026-12-24', change: 'extra', label: 'Candlelight', time: '7 pm' },
        { _key: 'k3', date: '2026-12-27', change: 'time', service: 'Worship', time: '10:30' },
        { _key: 'k4', date: '2026-12-27', change: 'time' }, // half filled: dropped
        { _key: 'k5', date: '2027-06-06', change: 'cancelled' }, // out of range
        null,
      ],
      '2026-11-29',
      '2027-01-02',
    );
    assert.deepEqual(
      out.map((i) => [i.day, i.title, i.time, Boolean(i.muted)]),
      [
        ['2026-12-20', 'Sunday School cancelled', '', true],
        ['2026-12-24', 'Candlelight', '7 pm', false],
        ['2026-12-27', 'Worship moves', '10:30 am', false],
      ],
    );
    assert.deepEqual(out[0].target, {
      doc: 'siteSettings',
      type: 'siteSettings',
      field: 'timeChanges',
    });
  });
});

describe('placing items', () => {
  it('sorts a day all-day first, then by time, and drops strays', () => {
    const cells = monthGrid(DEC, '2026-12-12');
    const mk = (title: string, minutes: number | null, day = '2026-12-13') => ({
      key: title,
      kind: 'event' as const,
      day,
      title,
      time: '',
      minutes,
    });
    const placed = placeItems(cells, [
      mk('Late', 1080),
      mk('Morning', 540),
      mk('Day', null),
      mk('Stray', 0, '2030-01-01'),
    ]);
    const sunday = placed.find((c) => c.day === '2026-12-13');
    assert.deepEqual(
      sunday?.items.map((i) => i.title),
      ['Day', 'Morning', 'Late'],
    );
    assert.equal(
      placed.reduce((n, c) => n + c.items.length, 0),
      3,
    );
    assert.deepEqual(
      agendaDays(placed).map((c) => c.day),
      ['2026-12-13'],
    );
  });
});

describe('picking the latest of each document', () => {
  it('prefers the draft, uses the published id and flags the never-published', () => {
    const out = pickLatest([
      { _id: 'a', t: 'live a' },
      { _id: 'drafts.a', t: 'draft a' },
      { _id: 'drafts.b', t: 'draft b' },
      { _id: 'c', t: 'live c' },
      { _id: 'versions.rel.c', t: 'release c' },
    ]);
    assert.deepEqual(
      out.map((d) => [d._id, d.t, d.unpublished]),
      [
        ['a', 'draft a', false],
        ['b', 'draft b', true],
        ['c', 'live c', false],
      ],
    );
  });
});

describe('a new event on a day', () => {
  it('starts at noon on the church clock, in winter and in summer', () => {
    for (const day of ['2026-12-20', '2026-07-04', '2026-03-08', '2026-11-01']) {
      const { start } = newEventOn(day);
      const seen = churchClock(new Date(start));
      assert.equal(seen.date, day);
      assert.equal(seen.minutes, 720);
    }
    assert.equal(churchInstant('2026-12-20', 720), '2026-12-20T17:00:00.000Z');
    assert.equal(churchInstant('2026-07-04', 720), '2026-07-04T16:00:00.000Z');
  });
});
