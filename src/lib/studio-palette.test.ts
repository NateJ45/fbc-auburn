// Safe to edit by hand
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  arrangePalette,
  canSearchDocs,
  dedupeDocs,
  docMatchPatterns,
  matchScore,
  moveActive,
  parseRecents,
  plainWordRows,
  pushRecent,
  type PaletteItem,
} from './studio-palette.ts';

const item = (
  id: string,
  section: PaletteItem['section'],
  label: string,
  extra: Partial<PaletteItem> = {},
): PaletteItem => ({ id, section, label, action: id, ...extra });

const ITEMS = [
  item('go:home', 'Go to', 'Home'),
  item('go:rsvps', 'Go to', 'RSVPs', { keywords: 'who is coming calendar' }),
  item('create:sermon', 'Create', 'New sermon'),
  item('create:event', 'Create', 'New event'),
  item('do:times', 'Do', 'Change service times'),
  item('do:site', 'Do', 'View the website'),
];

describe('matchScore', () => {
  it('needs every typed word', () => {
    assert.ok(matchScore({ label: 'Change service times' }, 'serv time') !== null);
    assert.equal(matchScore({ label: 'Change service times' }, 'serv xyz'), null);
  });
  it('empty query matches everything', () => {
    assert.equal(matchScore({ label: 'Home' }, '  '), 0);
  });
  it('ranks a word start above a scattered match and the label start highest', () => {
    const start = matchScore({ label: 'New sermon' }, 'new ser') as number;
    const mid = matchScore({ label: 'Old sermon notes' }, 'ser') as number;
    const scattered = matchScore({ label: 'Questions' }, 'qsn') as number;
    assert.ok(start > mid && mid > scattered);
  });
  it('finds through keywords and hints', () => {
    assert.ok(matchScore({ label: 'RSVPs', keywords: 'calendar' }, 'calendar') !== null);
  });
  it('ignores case and punctuation', () => {
    assert.ok(matchScore({ label: 'Search all content…' }, 'SEARCH, all') !== null);
  });
});

describe('arrangePalette', () => {
  it('keeps guides out until something is typed, then shows a few, before documents', () => {
    const guides = Array.from({ length: 9 }, (_, i) => item(`guide:${i}`, 'Guides', `Sermon ${i}`));
    const all = [...guides, ...ITEMS];
    assert.ok(!arrangePalette(all, '', []).some((g) => g.title === 'Guides'));
    const docs = [item('doc:1', 'Documents', 'Sermon on hope')];
    const typed = arrangePalette(all, 'sermon', [], docs);
    assert.equal(typed.find((g) => g.title === 'Guides')?.items.length, 5);
    const titles = typed.map((g) => g.title);
    assert.ok(titles.indexOf('Create') < titles.indexOf('Guides'));
    assert.ok(titles.indexOf('Guides') < titles.indexOf('Documents'));
  });
  it('shows recents first, then the rest, when nothing is typed', () => {
    const g = arrangePalette(ITEMS, '', ['create:event', 'gone', 'go:home']);
    assert.deepEqual(
      g.map((x) => x.title),
      ['Recent', 'Go to', 'Create', 'Do'],
    );
    assert.deepEqual(
      g[0].items.map((i) => i.id),
      ['create:event', 'go:home'],
    );
    assert.ok(!g.find((x) => x.title === 'Go to')!.items.some((i) => i.id === 'go:home'));
  });
  it('filters and ranks when typed, and ends with documents', () => {
    const doc = item('doc:a', 'Documents', 'New hope');
    const g = arrangePalette(ITEMS, 'new', [], [doc]);
    assert.deepEqual(
      g.map((x) => x.title),
      ['Create', 'Documents'],
    );
    assert.equal(g[0].items.length, 2);
  });
  it('finds by keyword', () => {
    const g = arrangePalette(ITEMS, 'calendar', []);
    assert.equal(g[0].items[0].id, 'go:rsvps');
  });
  it('returns nothing for no match', () => {
    assert.deepEqual(arrangePalette(ITEMS, 'zzzzzz', []), []);
  });
});

describe('recents', () => {
  it('moves a repeat to the front and caps the list', () => {
    assert.deepEqual(pushRecent(['a', 'b', 'c'], 'c', 3), ['c', 'a', 'b']);
    assert.deepEqual(pushRecent(['a', 'b', 'c'], 'd', 3), ['d', 'a', 'b']);
  });
  it('parses bad storage safely', () => {
    assert.deepEqual(parseRecents(null), []);
    assert.deepEqual(parseRecents('{oops'), []);
    assert.deepEqual(parseRecents('{"a":1}'), []);
    assert.deepEqual(parseRecents('["a",3,"b"]'), ['a', 'b']);
  });
});

describe('moveActive', () => {
  it('wraps both ways and survives an empty list', () => {
    assert.equal(moveActive(0, -1, 4), 3);
    assert.equal(moveActive(3, 1, 4), 0);
    assert.equal(moveActive(2, 1, 0), 0);
  });
});

describe('document search helpers', () => {
  it('builds prefix patterns per word', () => {
    assert.deepEqual(docMatchPatterns('Easter  Sun!'), ['easter*', 'sun*']);
  });
  it('waits for two characters', () => {
    assert.equal(canSearchDocs('e'), false);
    assert.equal(canSearchDocs(' ea '), true);
    assert.equal(canSearchDocs('!!'), false);
  });
  it('keeps one row per document, preferring the draft, capped', () => {
    const rows = [{ _id: 'a' }, { _id: 'drafts.a' }, { _id: 'b' }, { _id: 'c' }];
    assert.deepEqual(
      dedupeDocs(rows, 2).map((r) => r._id),
      ['drafts.a', 'b'],
    );
  });
});

describe('plain-words rows', () => {
  const rows = plainWordRows(
    {
      tool: (n) => ['sunday', 'inbox', 'contacts', 'rota'].includes(n),
      type: (t) => t === 'event',
    },
    '2026-12-20',
  );
  const find = (q: string) =>
    arrangePalette(rows, q, []).flatMap((g) => g.items.map((i) => i.label));

  it('only offers what this person has', () => {
    assert.ok(find('add an event').includes('Add an event'));
    assert.ok(!rows.some((r) => r.label === 'Add a sermon'));
  });
  it('is found by the words someone would type', () => {
    assert.equal(find('update sunday')[0], 'Update this Sunday');
    assert.ok(find('who is serving').includes("See this Sunday's rota"));
    assert.ok(find('find person').includes('Find a person'));
    assert.ok(find('open rota').includes('Open the rota'));
  });
  it('opens the rota on the coming Sunday', () => {
    const r = rows.find((x) => x.id === 'plain:rota-sunday');
    assert.deepEqual(r?.action, { kind: 'rota-on', date: '2026-12-20' });
  });
  it('has no em-dashes in what is shown', () => {
    for (const r of rows) assert.ok(!`${r.label}${r.hint ?? ''}`.includes('\u2014'));
  });
});
