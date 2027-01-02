// Sanity events -> calendar events (src/lib/sanity-events.ts). Pure: every instant is
// written out, so the tests hold in any time zone the runner is in.
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildIcs } from './ics.ts';
import { occurrences, whatsOn } from './church-calendar.ts';
import {
  addEventLinks,
  eventsIcs,
  hasUpcoming,
  rruleText,
  toCalendarEvent,
  toCalendarEvents,
  upcomingDates,
  type SanityEventDoc,
} from './sanity-events.ts';

const doc = (over: Partial<SanityEventDoc>): SanityEventDoc => ({
  _id: 'e1',
  title: 'Fall festival',
  slug: 'fall-festival',
  start: '2027-01-15T23:00:00Z', // 6 pm Eastern (EST)
  ...over,
});

const days = (d: SanityEventDoc, from: string, to: string) =>
  occurrences([toCalendarEvent(d)!], from, to).map((o) => o.date);

test('a one-off reads as church time, with its length and page', () => {
  const ev = toCalendarEvent(doc({ end: '2027-01-16T01:00:00Z', location: ' Fellowship Hall ' }))!;
  assert.equal(ev.date, '2027-01-15');
  assert.equal(ev.startMinutes, 18 * 60);
  assert.equal(ev.durationMinutes, 120);
  assert.equal(ev.location, 'Fellowship Hall');
  assert.equal(ev.href, '/events/fall-festival/');
  assert.equal(ev.recurrence, null);
});

test('a summer time stays on the wall clock (EDT)', () => {
  const ev = toCalendarEvent(doc({ start: '2027-07-01T23:00:00Z' }))!;
  assert.equal(ev.startMinutes, 19 * 60);
});

test('an end before the start is ignored, and no title or start means no event', () => {
  assert.equal(toCalendarEvent(doc({ end: '2027-01-15T20:00:00Z' }))!.durationMinutes, null);
  assert.equal(toCalendarEvent(doc({ title: '' })), null);
  assert.equal(toCalendarEvent(doc({ start: 'not a date' })), null);
  assert.equal(toCalendarEvents([doc({}), doc({ start: null })]).length, 1);
});

test('an all-day event over two days has no time and spans both', () => {
  const ev = toCalendarEvent(doc({ allDay: true, days: 2, start: '2027-01-15T05:00:00Z' }))!;
  assert.equal(ev.startMinutes, null);
  assert.equal(ev.allDayDays, 2);
  assert.deepEqual(
    occurrences([ev], '2027-01-16', '2027-01-16').map((o) => o.date),
    ['2027-01-15'],
  );
});

test('weekly on two days, ending on a date, skipping one', () => {
  const d = doc({
    start: '2027-01-12T23:00:00Z', // a Tuesday
    repeats: 'weekly',
    weekdays: ['tue', 'thu'],
    endsOn: '2027-01-21',
    skipDates: ['2027-01-14'],
  });
  assert.deepEqual(days(d, '2027-01-01', '2027-02-28'), ['2027-01-12', '2027-01-19', '2027-01-21']);
});

test('every other week on its own weekday when no days are picked', () => {
  const d = doc({ start: '2027-01-12T23:00:00Z', repeats: 'weekly', every: 2 });
  assert.deepEqual(days(d, '2027-01-01', '2027-02-10'), ['2027-01-12', '2027-01-26', '2027-02-09']);
});

test('monthly on the same weekday: a second Tuesday stays a second Tuesday', () => {
  const d = doc({ start: '2027-01-12T23:00:00Z', repeats: 'monthlyWeekday' });
  assert.deepEqual(days(d, '2027-01-01', '2027-04-30'), [
    '2027-01-12',
    '2027-02-09',
    '2027-03-09',
    '2027-04-13',
  ]);
});

test('monthly on the last weekday, and a fifth weekday reads as the last', () => {
  const last = doc({ start: '2027-01-29T23:00:00Z', repeats: 'monthlyLast' }); // last Friday
  assert.deepEqual(days(last, '2027-01-01', '2027-03-31'), [
    '2027-01-29',
    '2027-02-26',
    '2027-03-26',
  ]);
  const fifth = doc({ start: '2027-01-29T23:00:00Z', repeats: 'monthlyWeekday' });
  assert.deepEqual(days(fifth, '2027-02-01', '2027-02-28'), ['2027-02-26']);
});

test('monthly on the same date', () => {
  const d = doc({ start: '2027-01-15T23:00:00Z', repeats: 'monthlyDate' });
  assert.deepEqual(days(d, '2027-01-01', '2027-03-31'), ['2027-01-15', '2027-02-15', '2027-03-15']);
});

test('rows built from Sanity events link to their page', () => {
  const ev = toCalendarEvent(doc({}))!;
  const on = whatsOn([ev], new Date('2027-01-10T12:00:00Z'));
  assert.equal(on.months[0].items[0].href, '/events/fall-festival/');
});

test('the next dates drop what has finished, and a past one-off has none', () => {
  const ev = toCalendarEvent(doc({ end: '2027-01-16T01:00:00Z' }))!;
  assert.equal(upcomingDates(ev, new Date('2027-01-15T22:00:00Z')).length, 1);
  assert.equal(hasUpcoming(ev, new Date('2027-01-16T02:00:00Z')), false);
});

test('a cancelled event stays in the list of dates, flagged', () => {
  const ev = toCalendarEvent(doc({ cancelled: true }))!;
  assert.equal(upcomingDates(ev, new Date('2027-01-10T12:00:00Z'))[0].cancelled, true);
});

test('the calendar file: zone, rule, skipped date, page link; cancelled left out', () => {
  const evs = toCalendarEvents([
    doc({
      start: '2027-01-12T23:00:00Z',
      end: '2027-01-13T00:30:00Z',
      repeats: 'monthlyWeekday',
      endsOn: '2027-06-30',
      skipDates: ['2027-03-09'],
    }),
    doc({ _id: 'e2', title: 'Off', cancelled: true }),
  ]);
  const text = buildIcs({
    prodId: '-//test//events//EN',
    now: new Date('2027-01-01T00:00:00Z'),
    events: eventsIcs(evs, 'https://example.org', 'The church'),
  });
  assert.match(text, /DTSTART;TZID=America\/New_York:20270112T180000/);
  assert.match(text, /RRULE:FREQ=MONTHLY;BYDAY=2TU;UNTIL=20270630T235959Z/);
  assert.match(text, /EXDATE;TZID=America\/New_York:20270309T180000/);
  assert.match(text, /DURATION:PT90M/);
  assert.match(text, /URL:https:\/\/example.org\/events\/fall-festival\//);
  assert.match(text, /LOCATION:The church/);
  assert.doesNotMatch(text, /SUMMARY:Off/);
});

test('rrule text for a plain weekly event names its weekday', () => {
  const ev = toCalendarEvent(doc({ start: '2027-01-12T23:00:00Z', repeats: 'weekly' }))!;
  assert.equal(rruleText(ev.recurrence!, ev.date), 'FREQ=WEEKLY;BYDAY=TU');
});

// "Add this event" (2027-01-01): one event, never the whole calendar.
test('addEventLinks: Google gets the date on the row, filled in, and the file sits beside the page', () => {
  const ev = toCalendarEvent(
    doc({ end: '2027-01-16T01:00:00Z', location: 'Fellowship Hall', summary: 'Bring a chair.' }),
  )!;
  const links = addEventLinks({ ...ev, date: '2027-01-15' }, 'https://example.org')!;
  assert.equal(links.file, '/events/fall-festival.ics');
  const g = new URL(links.google);
  assert.equal(g.origin + g.pathname, 'https://calendar.google.com/calendar/render');
  assert.equal(g.searchParams.get('action'), 'TEMPLATE');
  assert.equal(g.searchParams.get('text'), 'Fall festival');
  assert.equal(g.searchParams.get('dates'), '20270115T180000/20270115T200000');
  assert.equal(g.searchParams.get('ctz'), 'America/New_York');
  assert.equal(g.searchParams.get('location'), 'Fellowship Hall');
  assert.match(
    g.searchParams.get('details')!,
    /^Bring a chair\.\n\nhttps:\/\/example\.org\/events\//,
  );
});

test('addEventLinks: no end is an hour, past midnight rolls over, all day has no times', () => {
  const dates = (over: Partial<SanityEventDoc>) =>
    new URL(
      addEventLinks(toCalendarEvent(doc(over))!, 'https://example.org')!.google,
    ).searchParams.get('dates');
  assert.equal(dates({}), '20270115T180000/20270115T190000');
  assert.equal(
    dates({ start: '2027-01-16T04:30:00Z', end: '2027-01-16T06:00:00Z' }),
    '20270115T233000/20270116T010000',
  );
  assert.equal(dates({ allDay: true, days: 2 }), '20270115/20270117');
});

test('addEventLinks: none for a sample, a cancelled event, or one with no page', () => {
  const site = 'https://example.org';
  assert.equal(addEventLinks(toCalendarEvent(doc({ _id: 'sample-x' }))!, site), null);
  assert.equal(addEventLinks(toCalendarEvent(doc({ cancelled: true }))!, site), null);
  assert.equal(addEventLinks(toCalendarEvent(doc({ slug: null }))!, site), null);
  // The church's own address fills in when the event names no place.
  const g = addEventLinks(toCalendarEvent(doc({}))!, site, '1 Main St')!.google;
  assert.equal(new URL(g).searchParams.get('location'), '1 Main St');
});
