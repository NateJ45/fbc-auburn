// Every week (gatherings.ts): the Find your place anchors, the gathering-to-card match and the
// per-gathering calendar file.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  everyWeek,
  fypIds,
  gatheringDayNames,
  gatheringDays,
  gatheringIcs,
  gatheringIcsEvents,
  matchMinistry,
  ministryCards,
  nextDateFor,
  weekdayIcs,
  weekdayIcsHref,
} from './gatherings.ts';
import type { ServiceTime, TimeChange } from './church-facts.ts';

const time = (over: Partial<ServiceTime>): ServiceTime => ({
  key: 'k',
  label: 'Worship',
  day: 'sunday',
  dayIndex: 0,
  minutes: 660,
  timeLabel: '11:00 am',
  note: '',
  confirmed: false,
  ...over,
});

const groups = [
  { title: 'Every age', cards: [{ title: 'Sunday School' }] },
  { title: 'Kids and youth', cards: [{ title: 'Youth' }, { title: 'The children’s room' }] },
  { title: 'Adults', cards: [{ title: 'Bible study and prayer' }, { title: 'Music' }] },
  { title: 'Serve', cards: [{ title: 'Music' }] },
];

test('fypIds: groups keep their plain names, cards are prefixed, repeats numbered', () => {
  const ids = fypIds(groups);
  assert.deepEqual(
    ids.map((g) => g.group),
    ['every-age', 'kids-and-youth', 'adults', 'serve'],
  );
  assert.deepEqual(ids[1].cards, ['fyp-youth', 'fyp-the-childrens-room']);
  assert.deepEqual(ids[3].cards, ['fyp-music-2']);
});

test('matchMinistry: a gathering finds the card it is about', () => {
  const cards = ministryCards(groups);
  assert.equal(matchMinistry('Sunday School for all ages', cards)?.id, 'fyp-sunday-school');
  assert.equal(matchMinistry('Bible study and prayer', cards)?.id, 'fyp-bible-study-and-prayer');
  assert.equal(matchMinistry('Youth', cards)?.id, 'fyp-youth');
  assert.equal(matchMinistry('Worship', cards), null);
  const giving = [{ title: 'Giving', id: 'giving' }];
  assert.equal(matchMinistry('Thanksgiving Eve service', giving), null);
  assert.equal(matchMinistry('Giving, explained', giving)?.id, 'giving');
  // The first of a repeated name wins.
  assert.equal(matchMinistry('Music', cards)?.id, 'fyp-music');
});

test('everyWeek: Sunday first, then by time', () => {
  const rows = everyWeek({
    serviceTimes: [
      time({ key: 'wed', dayIndex: 3, minutes: 1080 }),
      time({ key: 'worship', minutes: 660 }),
      time({ key: 'school', minutes: 585 }),
    ],
  });
  assert.deepEqual(
    rows.map((r) => r.key),
    ['school', 'worship', 'wed'],
  );
});

test('nextDateFor: today counts, otherwise the next one', () => {
  // Wednesday 21 October 2026, noon in Ohio.
  const now = new Date('2026-10-21T16:00:00Z');
  assert.equal(nextDateFor(3, now), '2026-10-21');
  assert.equal(nextDateFor(0, now), '2026-10-25');
});

test('gatheringIcs: nothing until the time is confirmed, then a weekly event', () => {
  const now = new Date('2026-10-21T16:00:00Z');
  const facts = {
    serviceTimes: [time({ key: 'wed', label: 'Youth', dayIndex: 3, minutes: 1080 })],
    address: null,
    title: 'First Baptist Church of Auburn',
  };
  assert.equal(gatheringIcs(facts, 'wed', now, 'https://example.org'), null);
  facts.serviceTimes[0].confirmed = true;
  const ics = gatheringIcs(facts, 'wed', now, 'https://example.org') ?? '';
  assert.match(ics, /DTSTART;TZID=America\/New_York:20261021T180000/);
  assert.match(ics, /RRULE:FREQ=WEEKLY;BYDAY=WE/);
  assert.match(ics, /SUMMARY:Youth\\, First Baptist Church of Auburn/);
  assert.equal(gatheringIcs(facts, 'missing', now, 'https://example.org'), null);
});

// The Events calendar (2027-01-01): every Sunday and Wednesday used to read "nothing on".
const week = [
  time({
    key: 'school',
    label: 'Life Groups',
    minutes: 585,
    timeLabel: '9:45 am',
    confirmed: true,
  }),
  time({ key: 'worship', note: 'about an hour', confirmed: true }),
  time({
    key: 'wed',
    label: 'Children and youth',
    day: 'wednesday',
    dayIndex: 3,
    minutes: 1080,
    timeLabel: '6:00 pm',
    confirmed: true,
  }),
];
const change = (over: Partial<TimeChange>): TimeChange => ({
  key: 'c',
  date: '2027-01-10',
  kind: 'time',
  service: 'worship',
  minutes: 630,
  label: '',
  note: '',
  ...over,
});

test('gatheringDays: every Sunday and Wednesday in the stretch, both ends included', () => {
  const days = gatheringDays({ serviceTimes: week }, '2027-01-03', '2027-01-13');
  assert.deepEqual(
    days.map((d) => [d.date, d.title]),
    [
      ['2027-01-03', 'Every Sunday'],
      ['2027-01-06', 'Every Wednesday'],
      ['2027-01-10', 'Every Sunday'],
      ['2027-01-13', 'Every Wednesday'],
    ],
  );
  assert.deepEqual(days[0].slots, [
    { timeLabel: '9:45 am', what: 'Life Groups', note: '', confirmed: true },
    { timeLabel: '11:00 am', what: 'Worship', note: 'about an hour', confirmed: true },
  ]);
  assert.equal(days[0].said, 'every week at 9:45 and 11:00 am');
  assert.equal(days[0].start, 585);
  assert.equal(days[0].change, '');
});

test('gatheringDays: a different Sunday says what is different, and a day off stays on the list', () => {
  const moved = gatheringDays(
    { serviceTimes: week, timeChanges: [change({})] },
    '2027-01-10',
    '2027-01-10',
  )[0];
  assert.equal(moved.title, 'Sunday');
  assert.equal(moved.change, 'Worship at 10:30 am instead of 11:00 am.');
  assert.equal(moved.said, 'Worship at 10:30 am instead of 11:00 am');
  assert.deepEqual(
    moved.slots.map((s) => s.timeLabel),
    ['9:45 am', '10:30 am'],
  );
  const off = gatheringDays(
    {
      serviceTimes: week,
      timeChanges: [change({ kind: 'cancelled', service: '', minutes: null, note: 'Snow' })],
    },
    '2027-01-10',
    '2027-01-10',
  )[0];
  assert.deepEqual(off.slots, []);
  assert.match(off.change, /^No .*Snow\.$/);
  assert.equal(off.start, 585);
});

test('gatheringDays and gatheringDayNames: nothing set, nothing said', () => {
  assert.deepEqual(gatheringDays({ serviceTimes: [] }, '2027-01-03', '2027-01-13'), []);
  assert.equal(gatheringDayNames({ serviceTimes: [] }), '');
  assert.equal(gatheringDayNames({ serviceTimes: week }), 'Sunday and Wednesday');
});

// "Add every Wednesday to my calendar" (2027-01-02): one file for everything on that day.
test('weekdayIcs: a whole weekday in one file, confirmed times only', () => {
  const now = new Date('2027-01-01T16:00:00Z');
  const wed = { day: 'wednesday', dayIndex: 3, confirmed: true } as const;
  const serviceTimes = [
    time({ key: 'dinner', label: 'Dinner', minutes: 1080, ...wed }),
    time({ key: 'study', label: 'Bible study', minutes: 1110, ...wed }),
    time({ key: 'late', label: 'Late', minutes: 1200, ...wed, confirmed: false }),
    time({ key: 'worship', confirmed: true }),
  ];
  const facts = { serviceTimes, address: null, title: 'A church' };
  const ics = weekdayIcs(facts, 3, now, 'https://example.org') ?? '';
  assert.deepEqual(
    ics.match(/^SUMMARY:.*$/gm)?.map((l) => l.trim()),
    ['SUMMARY:Dinner\\, A church', 'SUMMARY:Bible study\\, A church'],
  );
  assert.equal((ics.match(/BEGIN:VCALENDAR/g) ?? []).length, 1);
  assert.equal(weekdayIcs(facts, 5, now, 'https://example.org'), null);
  assert.equal(weekdayIcsHref(facts, 3), '/calendar/every-wednesday.ics');
  assert.equal(weekdayIcsHref(facts, 0), '/sunday.ics');
  assert.equal(weekdayIcsHref({ serviceTimes: [time({})] }, 0), null);
});

test('gatheringIcsEvents: the whole church calendar carries each confirmed gathering once', () => {
  const now = new Date('2027-01-01T16:00:00Z');
  const facts = { serviceTimes: [...week, time({ key: 'x' })], address: null, title: 'A church' };
  const all = facts.serviceTimes.flatMap((s) =>
    gatheringIcsEvents(facts, s.key, now, 'https://example.org'),
  );
  assert.deepEqual(
    all.map((e) => e.uid),
    ['weekly-school@example.org', 'weekly-worship@example.org', 'weekly-wed@example.org'],
  );
});
