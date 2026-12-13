// Safe to edit by hand
// The pastor's setup checklist rules (src/lib/studio-launch.ts).

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  FIRST_EVENTS,
  hasPlaceholder,
  launchItems,
  launchProgress,
  parseTicked,
} from './studio-launch.ts';

type Doc = Record<string, unknown>;

const events = (n: number): Doc[] =>
  Array.from({ length: n }, (_, i) => ({ _id: `e${i}`, _type: 'event', title: `Event ${i}` }));

/** Published documents where every derivable item is done. */
function ready(): Doc[] {
  return [
    ...events(FIRST_EVENTS),
    { _id: 'p1', _type: 'person', name: 'Jacob', photo: { asset: { _ref: 'image-x' } } },
    { _id: 'd1', _type: 'download', title: 'Bulletin', category: 'bulletin' },
    { _id: 'xmas', _type: 'page', title: 'Christmas', slug: { current: 'christmas' } },
  ];
}

const ALL_TICKS = ['funds', 'releases', 'inbox'];
const byId = (docs: Doc[], id: string, ticked: string[] = []) =>
  launchItems(docs, ticked).find((i) => i.id === id)!;

describe('launchItems', () => {
  it('has six items, all done on a finished site with everything ticked', () => {
    const items = launchItems(ready(), ALL_TICKS);
    assert.equal(items.length, 6);
    assert.deepEqual(
      items.filter((i) => !i.done).map((i) => i.id),
      [],
    );
    assert.equal(launchProgress(items).complete, true);
  });

  it('events are done at exactly five published events, and say how many are in', () => {
    assert.equal(byId(events(4), 'events').done, false);
    assert.equal(byId(events(4), 'events').detail, '4 of 5 added.');
    assert.equal(byId(events(5), 'events').done, true);
  });

  it('cancelled and untitled events and drafts do not count', () => {
    const docs: Doc[] = [
      ...events(3),
      { _id: 'c', _type: 'event', title: 'Called off', cancelled: true },
      { _id: 'n', _type: 'event' },
      { _id: 'drafts.z', _type: 'event', title: 'Draft' },
    ];
    assert.equal(byId(docs, 'events').detail, '3 of 5 added.');
  });

  it('the tell-us items stay open until ticked, and ignore unknown ids', () => {
    assert.equal(byId(ready(), 'funds').done, false);
    assert.equal(byId(ready(), 'funds', ['funds']).done, true);
    assert.equal(byId(ready(), 'inbox').done, false);
    assert.equal(byId(ready(), 'inbox', ['bulletin']).done, false);
  });

  it('inbox opens an email, not a Studio screen', () => {
    const inbox = byId([], 'inbox');
    assert.ok(inbox.ask);
    assert.equal(inbox.target, undefined);
  });

  it('photos need every leader photographed, then the releases ticked', () => {
    const docs = ready();
    assert.equal(byId(docs, 'photos').done, false);
    assert.equal(byId(docs, 'photos').tickId, 'releases');
    assert.equal(byId(docs, 'photos', ['releases']).done, true);
    const bare = [...docs, { _id: 'p2', _type: 'person', name: 'Sam' }];
    const item = byId(bare, 'photos', ['releases']);
    assert.equal(item.done, false);
    assert.equal(item.tickId, undefined);
    assert.deepEqual(item.target, { doc: 'p2', type: 'person' });
    assert.match(item.detail, /Sam/);
  });

  it('bulletin is done once a bulletin download is published', () => {
    assert.equal(byId([], 'bulletin').done, false);
    assert.equal(byId(ready(), 'bulletin').done, true);
  });

  it('Christmas Eve is open while the Christmas page holds a [Jacob: ...] note', () => {
    const docs = ready().map((d) =>
      d._id === 'xmas' ? { ...d, body: 'Christmas Eve at [Jacob: the time].' } : d,
    );
    const item = byId(docs, 'christmas');
    assert.equal(item.done, false);
    assert.deepEqual(item.target, { doc: 'xmas', type: 'page' });
    assert.equal(byId(ready(), 'christmas').done, true);
  });

  it('an empty dataset leaves the card showing', () => {
    const items = launchItems([]);
    assert.equal(launchProgress(items).complete, false);
    assert.equal(items.find((i) => i.id === 'events')!.done, false);
  });
});

describe('launchProgress', () => {
  it('counts done items and rounds the percent', () => {
    const p = launchProgress(launchItems(ready(), ['funds']));
    assert.equal(p.total, 6);
    assert.equal(p.done, 4);
    assert.equal(p.percent, 67);
    assert.equal(p.complete, false);
  });
  it('an empty list is not complete', () => {
    assert.equal(launchProgress([]).complete, false);
  });
});

describe('parseTicked and hasPlaceholder', () => {
  it('keeps only known ids and survives bad storage', () => {
    assert.deepEqual(parseTicked('["funds","nope",3,"inbox"]'), ['funds', 'inbox']);
    assert.deepEqual(parseTicked('{bad'), []);
    assert.deepEqual(parseTicked(null), []);
  });
  it('finds the notes the site leaves for the pastor', () => {
    assert.equal(hasPlaceholder({ a: '[Placeholder: x]' }), true);
    assert.equal(hasPlaceholder({ a: 'fine' }), false);
  });
});
