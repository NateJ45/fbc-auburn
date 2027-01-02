// Sample events and posts (src/lib/sample-content.ts): the id alone marks them, the tag travels with
// every row, and nothing of theirs reaches a calendar file, a sign-up or a search engine.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isSample } from './sample-content.ts';
import { nextEvents, occurrences, whatsOn } from './church-calendar.ts';
import { thisWeek } from './church-facts.ts';
import {
  eventsIcs,
  subscribeFeedUrl,
  toCalendarEvents,
  type SanityEventDoc,
} from './sanity-events.ts';
import { calendarEventsJsonLd } from './structured-data.ts';

const NOW = new Date('2027-01-01T20:00:00Z'); // Friday afternoon at the church
const SITE = 'https://example.org';

const sampleDoc: SanityEventDoc = {
  _id: 'sample-event-breakfast',
  title: "Men's breakfast",
  slug: 'mens-breakfast',
  start: '2027-01-02T13:00:00Z',
  end: '2027-01-02T14:30:00Z',
  repeats: 'monthlyWeekday',
  every: 1,
  signup: 'form',
};
const realDoc: SanityEventDoc = {
  _id: 'f3c1a2',
  title: 'Work day',
  slug: 'work-day',
  start: '2027-01-05T14:00:00Z',
  signup: 'form',
};
const both = toCalendarEvents([sampleDoc, realDoc]);
const samplesOnly = toCalendarEvents([sampleDoc]);

test('a sample is known by its id alone, drafts included', () => {
  assert.equal(isSample('sample-event-vbs'), true);
  assert.equal(isSample('drafts.sample-post-new-website'), true);
  assert.equal(isSample('f3c1a2'), false);
  assert.equal(isSample('event-sample-1'), false);
  assert.equal(isSample(undefined), false);
  assert.equal(isSample(null), false);
});

test('a sample event carries its tag and never a sign-up; a real one is untouched', () => {
  const [sample, real] = both;
  assert.equal(sample.sample, true);
  assert.equal(sample.signup, undefined);
  assert.equal(real.sample, undefined);
  assert.deepEqual(real.signup, { kind: 'form', url: '/events/work-day/#signup' });
});

test('the tag reaches every list a visitor sees', () => {
  const dates = occurrences(both, '2027-01-01', '2027-01-10');
  assert.deepEqual(
    dates.map((o) => [o.title, o.sample === true]),
    [
      ["Men's breakfast", true],
      ['Work day', false],
    ],
  );
  const rows = nextEvents(whatsOn(both, NOW), 2);
  assert.deepEqual(
    rows.map((r) => [r.title, r.sample === true]),
    [
      ["Men's breakfast", true],
      ['Work day', false],
    ],
  );
  const week = thisWeek({ serviceTimes: [] }, both, NOW);
  assert.deepEqual(
    week.map((r) => [r.what, r.sample === true]),
    [
      ["Men's breakfast", true],
      ['Work day', false],
    ],
  );
});

test('a sample weekly gathering keeps its tag in "Every week"', () => {
  const weekly = toCalendarEvents([{ ...sampleDoc, repeats: 'weekly' }]);
  assert.equal(whatsOn(weekly, NOW).weekly[0].sample, true);
});

test('samples stay out of the calendar file, and alone they offer nothing to subscribe to', () => {
  assert.deepEqual(
    eventsIcs(both, SITE).map((e) => e.summary),
    ['Work day'],
  );
  assert.equal(subscribeFeedUrl(both, SITE), 'https://example.org/events.ics');
  assert.equal(subscribeFeedUrl(samplesOnly, SITE), null);
});

test('samples stay out of the structured data', () => {
  const opts = { organizerId: `${SITE}/#business`, churchName: 'The church', siteUrl: SITE };
  const ld = calendarEventsJsonLd(nextEvents(whatsOn(both, NOW), 10), opts);
  assert.ok(ld);
  const names = (JSON.parse(ld) as { '@graph': { name: string }[] })['@graph'].map((e) => e.name);
  assert.deepEqual(names, ['Work day']);
  assert.equal(calendarEventsJsonLd(nextEvents(whatsOn(samplesOnly, NOW), 10), opts), null);
});
