// Safe to edit by hand
// The two lines on a share card (share-card.ts), and how the card takes them apart (scripts/lib/og-card.mjs).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { resolveChurchFacts } from './church-facts.ts';
import { cardKicker, eventKicker, invitedKicker, sundaysKicker } from './share-card.ts';
import { cardHtml } from '../../scripts/lib/og-card.mjs';

const facts = {
  ...resolveChurchFacts({
    serviceTimes: [
      {
        _key: 'a',
        day: 'sunday',
        label: 'Life Groups (for all ages)',
        time: '09:45',
        confirmed: true,
      },
      { _key: 'b', day: 'sunday', label: 'Worship', time: '11:00', confirmed: true },
      { _key: 'c', day: 'wednesday', label: 'Bible study', time: '18:30', confirmed: true },
      { _key: 'd', day: 'wednesday', label: 'Free dinner', time: '18:00', confirmed: true },
    ],
  } as never),
  address: { street: '12 Mill Road', city: 'Hamilton' } as never,
};
const HERE = '12 Mill Road, Hamilton';
const supper = { date: '2027-01-16', startMinutes: 17 * 60, durationMinutes: 120, allDayDays: 1 };

test('Home and Plan your visit: each Sunday time with its name, and the address', () => {
  assert.equal(sundaysKicker(facts), `\nSundays: Life Groups 9:45 · Worship 11:00\n${HERE}`);
  assert.equal(sundaysKicker(facts, 'New here?')?.split('\n')[0], 'New here?');
});

test('an invitation names the day of the week, never a date', () => {
  assert.equal(invitedKicker(facts), `\nSundays, 11:00 am\n${HERE}`);
  assert.equal(invitedKicker(facts, true), `Free dinner\nWednesdays, 6:00 pm\n${HERE}`);
});

test('an event has its own date, time and place', () => {
  assert.equal(
    eventKicker(supper, 'Fellowship Hall', facts),
    `\nSaturday, January 16, 5:00 pm\nFellowship Hall, ${HERE}`,
  );
  assert.equal(
    eventKicker(supper, 'Joyce Park, shelter 2', facts, 'Cancelled'),
    'Cancelled\nSaturday, January 16, 5:00 pm\nJoyce Park, shelter 2',
  );
  assert.equal(
    eventKicker({ ...supper, startMinutes: null, allDayDays: 3 }, '', facts),
    `\nJanuary 16 to January 18\n${HERE}`,
  );
});

test('nothing on file leaves the card with its title alone', () => {
  const none = { serviceTimes: [], address: undefined } as never;
  assert.equal(sundaysKicker(none), undefined);
  assert.equal(invitedKicker(none), undefined);
  assert.equal(eventKicker(undefined, 'Here', facts), undefined);
  assert.equal(cardKicker({ small: 'News', where: HERE }), 'News');
});

test('the card sets the lines on the road, and turns to evening from six', () => {
  const morning = cardHtml({ title: 'Plan your visit', kicker: sundaysKicker(facts) });
  assert.match(morning, /<div class="when">Sundays: Life Groups 9:45 · Worship 11:00<\/div>/);
  assert.match(morning, new RegExp(`<div class="where">${HERE}</div>`));
  assert.doesNotMatch(morning, /class="kicker"/);
  const night = cardHtml({ title: 'You’re invited', kicker: invitedKicker(facts, true) });
  assert.match(night, /<div class="kicker">Free dinner<\/div>/);
  assert.match(night, /background:#1F0D07/);
  assert.match(morning, /background:#FBF6EF/);
  // A page with no time of its own says the town.
  assert.match(cardHtml({ title: 'About' }), /<div class="where">Hamilton, Ohio<\/div>/);
  // A page whose own label is its title says it once.
  assert.doesNotMatch(cardHtml({ title: 'Ministries', kicker: 'ministries ' }), /class="kicker"/);
  assert.match(
    cardHtml({ title: 'Sermons', kicker: 'Sunday by Sunday' }),
    /<div class="kicker">Sunday by Sunday<\/div>/,
  );
  // Nobody's title is ever read as code.
  assert.doesNotMatch(cardHtml({ title: '<img src=x>' }), /<img src=x>/);
});
