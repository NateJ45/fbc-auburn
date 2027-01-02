import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { eventPicture } from './event-picture.ts';
import { BRICK_PICTURES } from './brick-pictures.ts';

describe('the drawing beside an event', () => {
  const cases: [string, string][] = [
    ['Free dinner for everyone', 'supper'],
    ['Soup and chili supper', 'supper'],
    ['Church picnic', 'supper'],
    ['Men’s breakfast', 'breakfast'],
    ['Ladies Bible study', 'study'],
    ['Life Groups (Sunday School for all ages)', 'study'],
    ['Worship', 'church'],
    ['Spring workday', 'workday'],
    ['Vacation Bible School', 'blocks'],
    ['VBS', 'blocks'],
    ['Easter breakfast', 'easter'],
    ['The Lord’s Supper', 'communion'],
    ['Christmas gift wrapping', 'gifts'],
    ['Christmas Eve service', 'tree'],
    ['Carols by candlelight', 'music'],
    ['Movie night on the lawn', 'movie'],
    ['Coat giveaway', 'coats'],
    ['Bonfire, chili and s’mores', 'bonfire'],
    ['Members’ meeting', 'desk'],
  ];
  for (const [title, picture] of cases) it(title, () => assert.equal(eventPicture(title), picture));

  it('flags when the title does not say what it is', () => {
    for (const t of ['Missions yard sale', 'Trunk or treat', 'Free haircuts', '', null])
      assert.equal(eventPicture(t), 'flags', String(t));
  });

  it('a word inside another word is not taken for it', () => {
    assert.equal(eventPicture('Singles night out'), 'flags');
    assert.equal(eventPicture('Hymn sing'), 'music');
    assert.equal(eventPicture('Van trip to the lake'), 'van');
    assert.equal(eventPicture('Advantage Baseball night'), 'flags');
  });

  it('only ever picks a drawing there is', () => {
    const all = new Set<string>(BRICK_PICTURES.map((p) => p.value));
    for (const [title] of cases) assert.ok(all.has(eventPicture(title)), title);
    assert.ok(all.has('flags'));
  });
});
