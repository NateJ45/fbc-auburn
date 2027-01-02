import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { comingUp, occurrences, repeatSaid, type CalendarEvent } from './church-calendar.ts';
import { dayLinks, wallDays } from './week-wall.ts';
import type { GatheringDay } from './gatherings.ts';

const ev = (over: Partial<CalendarEvent>): CalendarEvent => ({
  uid: 'event-a',
  title: 'Soup and chili supper',
  location: '',
  description: '',
  date: '2027-01-24',
  startMinutes: 17 * 60,
  durationMinutes: 90,
  allDayDays: 1,
  recurrence: null,
  unreadRule: null,
  exdates: new Set(),
  cancelled: false,
  zone: 'UTC',
  ...over,
});
const monthly = (day: number, nth: number, over = {}) => ({
  freq: 'MONTHLY' as const,
  interval: 1,
  until: null,
  count: null,
  byDay: [],
  byDayOrdinal: [{ day, nth }],
  byMonthDay: [],
  ...over,
});
const weekly = (byDay: number[], over = {}) => ({
  ...monthly(0, 1),
  freq: 'WEEKLY' as const,
  byDay,
  byDayOrdinal: [],
  ...over,
});
const sunday = (date: string, over: Partial<GatheringDay> = {}): GatheringDay => ({
  date,
  start: 585,
  title: 'Every Sunday',
  slots: [
    {
      timeLabel: '9:45 am',
      what: 'Life Groups (Sunday School for all ages)',
      note: '',
      confirmed: true,
    },
    { timeLabel: '11:00 am', what: 'Worship', note: 'about an hour', confirmed: true },
  ],
  change: '',
  said: 'every week at 9:45 and 11:00 am',
  ...over,
});
const wednesday = (date: string): GatheringDay =>
  sunday(date, {
    title: 'Every Wednesday',
    slots: [
      { timeLabel: '6:00 pm', what: 'Free dinner for everyone', note: '', confirmed: true },
      { timeLabel: '6:30 pm', what: 'Bible study for kids and adults', note: '', confirmed: true },
    ],
  });

describe('the week as a wall', () => {
  const days = (events: CalendarEvent[]) =>
    wallDays(
      [sunday('2027-01-24'), wednesday('2027-01-27')],
      occurrences(events, '2027-01-22', '2027-01-28', { includeCancelled: true }),
      '2027-01-22',
      '2027-01-28',
    );

  it('has every day, with what is on and a drawing of it', () => {
    const wall = days([ev({})]);
    assert.deepEqual(
      wall.map((d) => [d.date.slice(8), !!d.week, d.events.length, d.art.join()]),
      [
        ['22', false, 0, ''],
        ['23', false, 0, ''],
        ['24', true, 1, 'church,supper'],
        ['25', false, 0, ''],
        ['26', false, 0, ''],
        ['27', true, 0, 'supper'],
        ['28', false, 0, ''],
      ],
    );
  });

  it('an event over several days is on each of them, and knows which', () => {
    const wall = days([
      ev({ title: 'VBS', date: '2027-01-25', startMinutes: null, allDayDays: 3 }),
    ]);
    assert.deepEqual(
      wall.filter((d) => d.events.length).map((d) => [d.date.slice(8), d.events[0].day]),
      [
        ['25', 1],
        ['26', 2],
        ['27', 3],
      ],
    );
  });

  it('draws nothing for what is called off', () => {
    const [d] = wallDays(
      [sunday('2027-01-24', { slots: [], change: 'No worship.' })],
      [],
      '2027-01-24',
      '2027-01-24',
    );
    assert.deepEqual(d.art, []);
    assert.deepEqual(days([ev({ cancelled: true, date: '2027-01-23' })])[1].art, []);
  });

  it('a day leads to the visit page and to its own card, once each', () => {
    const cards = [
      { title: 'Life Groups', id: 'fyp-life-groups' },
      { title: 'Kids', id: 'fyp-kids' },
    ];
    assert.deepEqual(dayLinks(sunday('2027-01-24'), cards, '/ministries/'), [
      { href: '/plan-your-visit/', text: 'Plan your visit' },
      { href: '/ministries/#fyp-life-groups', text: 'About Life Groups' },
    ]);
    assert.deepEqual(dayLinks(wednesday('2027-01-27'), cards, '/ministries/'), [
      { href: '/plan-your-visit/#kids', text: 'What kids do on Wednesday' },
    ]);
  });
});

describe('coming up, after the week', () => {
  const breakfast = ev({
    uid: 'event-b',
    title: 'Men’s breakfast',
    date: '2026-11-07',
    recurrence: monthly(6, 1),
  });
  const list = (events: CalendarEvent[]) =>
    comingUp(events, '2027-01-02', '2027-01-09').map((m) => [
      m.label,
      ...m.items.map((i) => `${i.date} ${i.title}`),
    ]);

  it('a monthly event is there once, on its next date after the week', () => {
    assert.deepEqual(list([breakfast, ev({})]), [
      ['January', '2027-01-24 Soup and chili supper'],
      ['February', '2027-02-06 Men’s breakfast'],
    ]);
  });

  it('leaves out the weekly, the cancelled and what is in the week', () => {
    assert.deepEqual(
      list([
        ev({ uid: 'w', recurrence: weekly([2]), date: '2026-10-06' }),
        ev({ uid: 'c', cancelled: true }),
        ev({ uid: 'i', date: '2027-01-04' }),
      ]),
      [],
    );
  });

  it('says the year only when the list runs into another', () => {
    assert.deepEqual(
      comingUp([ev({}), ev({ uid: 'z', date: '2028-01-08' })], '2027-12-01', '2027-12-08').map(
        (m) => m.label,
      ),
      ['January 2028'],
    );
  });
});

describe('how an event repeats, in words', () => {
  const said = (recurrence: CalendarEvent['recurrence'], date = '2027-01-12') =>
    repeatSaid({ recurrence, date });
  it('month by month', () => {
    assert.equal(said(null), '');
    assert.equal(said(monthly(2, 2)), 'Second Tuesday of every month');
    assert.equal(said(monthly(5, -1)), 'Last Friday of every month');
    assert.equal(said(monthly(6, 1, { interval: 2 })), 'First Saturday, every other month');
    assert.equal(
      said(monthly(6, 1, { until: '2027-05-01' })),
      'First Saturday of every month, until May 1',
    );
    assert.equal(said({ ...monthly(0, 1), byDayOrdinal: [] }), 'The 12th of every month');
    assert.equal(
      said({ ...monthly(0, 1), byDayOrdinal: [] }, '2027-01-22'),
      'The 22nd of every month',
    );
  });
  it('week by week', () => {
    assert.equal(said(weekly([])), 'Every Tuesday');
    assert.equal(said(weekly([2, 4])), 'Every Tuesday and Thursday');
    assert.equal(said(weekly([2], { interval: 2 })), 'Every other Tuesday');
    assert.equal(said(weekly([2], { interval: 3 })), 'Tuesday, every 3 weeks');
  });
});
