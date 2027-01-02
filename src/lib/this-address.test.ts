import { test } from 'node:test';
import assert from 'node:assert/strict';
import { atThisHost } from './this-address.ts';
import { subscribeLinks } from './church-blocks.ts';

const BUILT = 'fbc-auburn.example.workers.dev';

test('a calendar to follow moves to the address the visitor is on', () => {
  const links = subscribeLinks(`https://${BUILT}/events.ics`, 'First Baptist Church of Auburn');
  assert.ok(links);
  assert.equal(
    atThisHost(links.apple, BUILT, 'firstauburn.org'),
    'webcal://firstauburn.org/events.ics',
  );
  for (const href of [links.google, links.outlook]) {
    const moved = atThisHost(href, BUILT, 'firstauburn.org');
    assert.ok(moved.includes('firstauburn.org%2Fevents.ics'), moved);
    assert.ok(!moved.includes('workers.dev'), moved);
    // The service itself is left alone.
    assert.equal(new URL(moved).host, new URL(href).host);
  }
});

test('a port is encoded inside another link and plain in our own', () => {
  assert.equal(
    atThisHost(`https://${BUILT}/events/picnic.ics`, BUILT, 'localhost:4421'),
    'https://localhost:4421/events/picnic.ics',
  );
  const google = `https://calendar.google.com/calendar/render?details=https%3A%2F%2F${BUILT}%2Fevents%2Fpicnic%2F`;
  assert.equal(
    new URL(atThisHost(google, BUILT, 'localhost:4421')).searchParams.get('details'),
    'https://localhost:4421/events/picnic/',
  );
});

test('a link without the built address is left as it is', () => {
  assert.equal(atThisHost('tel:5138633500', BUILT, 'firstauburn.org'), 'tel:5138633500');
});
