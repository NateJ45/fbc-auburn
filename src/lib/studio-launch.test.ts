// Safe to edit by hand
// The "Getting the website ready" rules (src/lib/studio-launch.ts).

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { hasPlaceholder, launchItems, launchProgress, SEO_PAGE_TYPES } from './studio-launch.ts';

type Doc = Record<string, unknown>;

/** A site where every item is done. */
function ready(): Doc[] {
  return [
    {
      _id: 'siteSettings',
      _type: 'siteSettings',
      churchAddress: { street: '1 Main St', city: 'Auburn', confirmed: true },
      serviceTimes: [{ _key: 'a', label: 'Worship', confirmed: true }],
      phone: '513-555-0100',
      phoneConfirmed: true,
      email: 'office@example.org',
      emailConfirmed: true,
      foundedYear: 1900,
      foundedConfirmed: true,
      youtubeChannelId: 'UC' + 'a'.repeat(22),
      givingUrl: 'https://give.example.org/x',
    },
    { _id: 'p1', _type: 'person', name: 'Jacob', photo: { asset: { _ref: 'image-x' } } },
    { _id: 'homePage', _type: 'homePage', title: 'Home', seoDescription: 'Welcome.' },
    { _id: 's1', _type: 'sermon', title: 'Grace' },
    { _id: 'd1', _type: 'download', title: 'Bulletin', category: 'bulletin' },
  ];
}

const byId = (docs: Doc[], id: string) => launchItems(docs).find((i) => i.id === id)!;

describe('launchItems', () => {
  it('has 8 to 14 items and all are done on a finished site', () => {
    const items = launchItems(ready());
    assert.ok(items.length >= 8 && items.length <= 14);
    assert.deepEqual(
      items.filter((i) => !i.done).map((i) => i.id),
      [],
    );
    assert.equal(launchProgress(items).complete, true);
  });

  it('an empty dataset leaves every item open and the card showing', () => {
    const items = launchItems([]);
    // Nothing to flag (no notes, no pages) counts as done; everything else is open.
    assert.deepEqual(
      items.filter((i) => i.done).map((i) => i.id),
      ['notes', 'google'],
    );
    assert.equal(launchProgress(items).complete, false);
  });

  it('a fact is open until its confirmed flag is true', () => {
    const docs = ready();
    const site = docs[0] as Doc;
    site.phoneConfirmed = false;
    site.churchAddress = { street: '1 Main St', city: 'Auburn' };
    site.serviceTimes = [
      { _key: 'a', confirmed: true },
      { _key: 'b', confirmed: false },
    ];
    assert.equal(byId(docs, 'phone').done, false);
    assert.equal(byId(docs, 'address').done, false);
    const times = byId(docs, 'service-times');
    assert.equal(times.done, false);
    assert.match(times.detail, /1 service time still shows/);
  });

  it('a confirmed flag on an empty value does not count', () => {
    const docs = ready();
    (docs[0] as Doc).email = '';
    assert.equal(byId(docs, 'email').done, false);
  });

  it('points each fact at its field on Site settings', () => {
    assert.deepEqual(byId(ready(), 'giving').target, { doc: 'siteSettings', field: 'givingUrl' });
  });

  it('finds bracketed notes anywhere, opens the first and counts them', () => {
    const docs = ready();
    docs.push({
      _id: 'christmas',
      _type: 'page',
      title: 'Christmas',
      seoDescription: 'x',
      pageBuilder: [
        { _type: 'x', body: [{ children: [{ text: 'Time: [Jacob: Christmas Eve time]' }] }] },
      ],
    });
    const notes = byId(docs, 'notes');
    assert.equal(notes.done, false);
    assert.deepEqual(notes.target, { doc: 'christmas', type: 'page' });
    assert.match(notes.detail, /Christmas/);
    assert.ok(hasPlaceholder({ a: '[ placeholder : fill in]' }));
    assert.equal(hasPlaceholder({ a: 'Plain words [see page 2]' }), false);
  });

  it('ignores drafts', () => {
    const docs = ready();
    docs.push({ _id: 'drafts.p2', _type: 'person', name: 'Draft person' });
    assert.equal(byId(docs, 'photos').done, true);
  });

  it('lists leaders without a photo and opens the first', () => {
    const docs = ready();
    docs.push(
      { _id: 'p2', _type: 'person', name: 'Ruth' },
      { _id: 'p3', _type: 'person', name: 'Sam' },
    );
    const photos = byId(docs, 'photos');
    assert.equal(photos.done, false);
    assert.match(photos.detail, /2 people still have no photo: Ruth and Sam/);
    assert.deepEqual(photos.target, { doc: 'p2', type: 'person' });
  });

  it('asks for a Google description on pages that show in search, and skips hidden ones', () => {
    const docs = ready();
    docs.push(
      { _id: 'about', _type: 'aboutPage', title: 'About' },
      { _id: 'quiet', _type: 'page', title: 'Quiet', hideFromSearch: true },
    );
    const g = byId(docs, 'google');
    assert.equal(g.done, false);
    assert.match(g.detail, /1 page has no Google description: About/);
    assert.deepEqual(g.target, { doc: 'about', type: 'aboutPage', field: 'seoDescription' });
    assert.ok(SEO_PAGE_TYPES.includes('homePage'));
  });

  it('checks the YouTube channel id shape and that the giving link is https', () => {
    const docs = ready();
    (docs[0] as Doc).youtubeChannelId = 'not-an-id';
    (docs[0] as Doc).givingUrl = 'http://example.org';
    assert.equal(byId(docs, 'youtube').done, false);
    assert.equal(byId(docs, 'giving').done, false);
  });

  it('the example sermon does not count as a real one', () => {
    const docs = ready().filter((d) => d._type !== 'sermon');
    docs.push({
      _id: 'sermon-placeholder',
      _type: 'sermon',
      title: 'Example',
      summary: '[Jacob: upload a sermon]',
    });
    const s = byId(docs, 'sermon');
    assert.equal(s.done, false);
    assert.deepEqual(s.target, { create: 'sermon' });
  });

  it('only a bulletin counts as a bulletin', () => {
    const docs = ready().filter((d) => d._type !== 'download');
    docs.push({ _id: 'd2', _type: 'download', category: 'form' });
    assert.equal(byId(docs, 'bulletin').done, false);
  });
});

describe('launchProgress', () => {
  it('counts done items and rounds the percent', () => {
    const items = launchItems(ready());
    items[0].done = false;
    const p = launchProgress(items);
    assert.equal(p.done, items.length - 1);
    assert.equal(p.total, items.length);
    assert.equal(p.percent, Math.round(((items.length - 1) / items.length) * 100));
    assert.equal(p.complete, false);
  });
  it('is not complete with no items', () => {
    assert.equal(launchProgress([]).complete, false);
  });
});
