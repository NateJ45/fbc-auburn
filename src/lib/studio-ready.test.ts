// "Ready to publish" checklist (src/lib/studio-ready.ts): each type gets only the checks its
// fields allow, each open item points at a field, and the pure rules agree with the Checkup.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  GOOGLE_SUMMARY_MAX,
  hasStarted,
  isReadyType,
  linkIsFine,
  openCount,
  readyItems,
  setAltExempt,
  toDoWords,
  type ReadyItem,
} from './studio-ready.ts';

const byId = (items: ReadyItem[], id: string) => items.find((i) => i.id === id);
const img = (alt?: string) => ({
  _type: 'image',
  asset: { _type: 'reference', _ref: 'image-abc-10x10-png' },
  ...(alt === undefined ? {} : { alt }),
});
const block = (text: string, href?: string) => ({
  _type: 'block',
  _key: 'b1',
  children: [{ _type: 'span', _key: 's1', text, marks: href ? ['m1'] : [] }],
  markDefs: href ? [{ _type: 'link', _key: 'm1', href }] : [],
});

describe('which types are covered', () => {
  it('knows the five, and nothing else', () => {
    for (const t of ['page', 'journalEntry', 'sermon', 'event', 'announcement'])
      assert.ok(isReadyType(t));
    assert.equal(isReadyType('homePage'), false);
    assert.deepEqual(readyItems('homePage', { title: 'x' }), []);
    assert.deepEqual(readyItems('page', null), []);
  });
});

describe('custom page', () => {
  it('asks for title, address and Google description', () => {
    const items = readyItems('page', {});
    assert.equal(byId(items, 'title-title')?.done, false);
    assert.equal(byId(items, 'slug')?.done, false);
    assert.equal(byId(items, 'google')?.done, false);
    assert.deepEqual(byId(items, 'slug')?.path, ['slug']);
  });
  it('is all clear when everything is in', () => {
    const items = readyItems('page', {
      title: 'Youth',
      slug: { current: 'youth' },
      seoDescription: 'Where students meet on Wednesday nights.',
    });
    assert.equal(openCount(items), 0);
    assert.equal(toDoWords(items), null);
  });
  it('skips the Google item when the page is hidden from search', () => {
    const items = readyItems('page', { title: 'x', slug: { current: 'x' }, hideFromSearch: true });
    assert.equal(byId(items, 'google'), undefined);
  });
  it('flags a description over the limit with its length', () => {
    const items = readyItems('page', { seoDescription: 'a'.repeat(GOOGLE_SUMMARY_MAX + 1) });
    const g = byId(items, 'google')!;
    assert.equal(g.done, false);
    assert.match(g.detail, /161 characters/);
    assert.equal(
      readyItems('page', { seoDescription: 'a'.repeat(GOOGLE_SUMMARY_MAX) }).find(
        (i) => i.id === 'google',
      )?.done,
      true,
    );
  });
});

describe('post', () => {
  it('falls back to the excerpt when there is no Google description', () => {
    const items = readyItems('journalEntry', {
      title: 't',
      slug: { current: 't' },
      excerpt: 'Short.',
    });
    assert.deepEqual(byId(items, 'google')?.path, ['excerpt']);
    assert.equal(byId(items, 'google')?.done, true);
  });
  it('prefers the Google description when set', () => {
    const items = readyItems('journalEntry', { seoDescription: 'Own words.', excerpt: 'x' });
    assert.deepEqual(byId(items, 'google')?.path, ['seoDescription']);
  });
});

describe('sermon', () => {
  it('wants date, passage and video', () => {
    const items = readyItems('sermon', { title: 'A', slug: { current: 'a' } });
    assert.equal(byId(items, 'date')?.done, false);
    assert.equal(byId(items, 'passage')?.done, false);
    assert.equal(byId(items, 'video')?.done, false);
    const full = readyItems('sermon', {
      title: 'A',
      slug: { current: 'a' },
      date: '2026-12-07',
      passage: 'John 3:1-21',
      videoUrl: 'https://youtu.be/x',
      summary: 'About new birth.',
    });
    assert.equal(openCount(full), 0);
  });
});

describe('event', () => {
  it('needs a start, and an empty place is fine', () => {
    const none = readyItems('event', { title: 'Fest', slug: { current: 'fest' } });
    assert.equal(byId(none, 'start')?.done, false);
    assert.equal(byId(none, 'place')?.done, true);
    const ok = readyItems('event', {
      title: 'Fest',
      slug: { current: 'fest' },
      start: '2026-12-20T18:00:00Z',
    });
    assert.equal(openCount(ok), 0);
  });
});

describe('notice', () => {
  it('wants a day to come down', () => {
    const items = readyItems('announcement', { internalTitle: 'Snow', message: 'No class.' });
    assert.equal(byId(items, 'end')?.done, false);
    const ok = readyItems('announcement', {
      internalTitle: 'Snow',
      message: 'No class.',
      endDate: '2026-12-30T00:00:00Z',
    });
    assert.equal(openCount(ok), 0);
  });
});

describe('pictures', () => {
  it('points at the alt box of the first picture with no words', () => {
    const items = readyItems('event', {
      image: img('A hall'),
      pageBuilder: [{ _type: 'x', _key: 'k1', photo: img() }],
    });
    const p = byId(items, 'pictures')!;
    assert.equal(p.done, false);
    assert.deepEqual(p.path, ['pageBuilder', { _key: 'k1' }, 'photo', 'alt']);
  });
  it('lets a logo go without words, like the Checkup', () => {
    const items = readyItems('page', { logo: img() });
    assert.equal(byId(items, 'pictures')?.done, true);
  });
  it('reads the Checkup list of fields that need no words (card 246)', () => {
    setAltExempt(['seoImage']);
    try {
      assert.equal(byId(readyItems('page', { seoImage: img() }), 'pictures')?.done, true);
      assert.equal(byId(readyItems('page', { logo: img() }), 'pictures')?.done, false);
    } finally {
      setAltExempt();
    }
  });
  it('counts them', () => {
    const items = readyItems('page', { a: img(), b: img(' ') });
    assert.match(byId(items, 'pictures')!.title, /^2 pictures/);
  });
});

describe('leftover placeholder text', () => {
  it('finds it in a plain field and in a block, and points at the block', () => {
    const plain = readyItems('page', { title: '[Placeholder: name]' });
    assert.deepEqual(byId(plain, 'placeholders')?.path, ['title']);
    const rich = readyItems('page', {
      pageBuilder: [{ _type: 'section', _key: 'k9', body: [block('Call [Jacob: phone number]')] }],
    });
    assert.deepEqual(byId(rich, 'placeholders')?.path, [
      'pageBuilder',
      { _key: 'k9' },
      'body',
      { _key: 'b1' },
    ]);
  });
  it('is quiet about ordinary brackets', () => {
    assert.equal(byId(readyItems('page', { title: 'Hello [1]' }), 'placeholders')?.done, true);
  });
});

describe('links', () => {
  it('accepts full addresses, mail, phone, anchors, tokens and slashed internal paths', () => {
    for (const ok of [
      'https://a.org',
      'http://a.org/x',
      'mailto:a@b.org',
      'tel:+15135550100',
      '#top',
      '{giving}',
      '/about/',
      '/events/?x=1',
      '/files/a.pdf',
      '/studio',
    ])
      assert.ok(linkIsFine(ok), ok);
  });
  it('flags internal paths with no slash and bare web addresses', () => {
    for (const bad of ['/about', 'about/', 'www.example.org', 'example.org', '//cdn.x/y'])
      assert.equal(linkIsFine(bad), false, bad);
  });
  it('points at the block holding a bad link, and also checks button addresses', () => {
    const items = readyItems('page', {
      pageBuilder: [{ _type: 's', _key: 'k2', body: [block('Read', '/about')] }],
    });
    const l = byId(items, 'links')!;
    assert.equal(l.done, false);
    assert.deepEqual(l.path, ['pageBuilder', { _key: 'k2' }, 'body', { _key: 'b1' }]);
    const cta = readyItems('page', {
      pageBuilder: [{ _key: 'k3', link: { externalUrl: 'example.org' } }],
    });
    assert.equal(byId(cta, 'links')?.done, false);
  });
});

describe('small helpers', () => {
  it('hasStarted ignores system keys', () => {
    assert.equal(hasStarted({ _id: 'x', _type: 'page' }), false);
    assert.equal(hasStarted({ _id: 'x', title: 'a' }), true);
    assert.equal(hasStarted(null), false);
  });
  it('says N to do', () => {
    assert.equal(toDoWords(readyItems('page', {})), '3 to do');
  });
});
