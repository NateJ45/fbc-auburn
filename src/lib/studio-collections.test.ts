// Safe to edit by hand
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COLLECTIONS,
  collectionQuery,
  dayText,
  filterRows,
  nextSort,
  rangeText,
  rowsFromDocs,
  sortRows,
  tabCounts,
  thumbUrl,
  type RawDoc,
} from './studio-collections.ts';

const NOW = Date.parse('2026-12-12T15:00:00Z');
const sermon = COLLECTIONS.sermon;

const docs: RawDoc[] = [
  {
    _id: 'a',
    title: 'Grace',
    slug: 'grace',
    date: '2026-12-07',
    _updatedAt: '2026-12-08T10:00:00Z',
  },
  {
    _id: 'drafts.a',
    title: 'Grace, edited',
    slug: 'grace',
    date: '2026-12-07',
    _updatedAt: '2026-12-11T10:00:00Z',
  },
  { _id: 'drafts.b', title: 'Brand new', date: '2026-12-14', _updatedAt: '2026-12-12T10:00:00Z' },
  {
    _id: 'c',
    title: 'Old one',
    slug: 'old',
    date: '2025-01-05',
    _updatedAt: '2025-01-06T10:00:00Z',
  },
  {
    _id: 'drafts.d',
    title: 'Later',
    date: '2026-12-21',
    publishAt: '2026-12-20T14:00:00Z',
    _updatedAt: '2026-12-10T10:00:00Z',
  },
];

test('a draft and its published copy are one row, with the draft words and Changes', () => {
  const rows = rowsFromDocs(docs, sermon, NOW);
  assert.equal(rows.length, 4);
  const a = rows.find((r) => r.id === 'a');
  assert.equal(a?.title, 'Grace, edited');
  assert.equal(a?.state, 'changes');
  assert.equal(a?.address, '/sermons/grace/');
  assert.equal(a?.updatedAt, '2026-12-11T10:00:00Z');
});

test('states: live, draft, scheduled', () => {
  const rows = rowsFromDocs(docs, sermon, NOW);
  const state = (id: string) => rows.find((r) => r.id === id)?.state;
  assert.equal(state('c'), 'live');
  assert.equal(state('b'), 'draft');
  assert.equal(state('d'), 'scheduled');
});

test('tab counts never overlap and add up to All', () => {
  const c = tabCounts(rowsFromDocs(docs, sermon, NOW));
  assert.deepEqual(c, { all: 4, live: 2, drafts: 1, scheduled: 1 });
  assert.equal(c.live + c.drafts + c.scheduled, c.all);
});

test('a notice past its end date is Ended and still sits in Live', () => {
  const rows = rowsFromDocs(
    [{ _id: 'n', title: 'Snow', date: '2026-12-01T05:00:00Z', dateEnd: '2026-12-02T05:00:00Z' }],
    COLLECTIONS.announcement,
    NOW,
  );
  assert.equal(rows[0].state, 'ended');
  assert.equal(tabCounts(rows).live, 1);
  assert.equal(rows[0].dateText, 'Dec 1, 2026 to Dec 2, 2026');
});

test('filter by tab and by words in the title or web address', () => {
  const rows = rowsFromDocs(docs, sermon, NOW);
  assert.deepEqual(
    filterRows(rows, 'drafts', '').map((r) => r.id),
    ['b'],
  );
  assert.deepEqual(
    filterRows(rows, 'all', 'GRACE').map((r) => r.id),
    ['a'],
  );
  assert.deepEqual(
    filterRows(rows, 'all', 'sermons old').map((r) => r.id),
    ['c'],
  );
  assert.deepEqual(filterRows(rows, 'live', 'brand'), []);
});

test('sorting: date, title, updated; empty values go last either way', () => {
  const rows = rowsFromDocs([...docs, { _id: 'e', title: 'No date' }], sermon, NOW);
  const ids = (k: 'title' | 'date' | 'updated', d: 'asc' | 'desc') =>
    sortRows(rows, k, d).map((r) => r.id);
  assert.deepEqual(ids('date', 'desc'), ['d', 'b', 'a', 'c', 'e']);
  assert.deepEqual(ids('date', 'asc'), ['c', 'a', 'b', 'd', 'e']);
  assert.equal(ids('title', 'asc')[0], 'b');
  assert.equal(ids('updated', 'desc')[0], 'b');
  assert.equal(ids('updated', 'desc').at(-1), 'e');
});

test('nextSort: new key starts sensibly, same key flips', () => {
  assert.deepEqual(nextSort({ key: 'date', dir: 'desc' }, 'title'), { key: 'title', dir: 'asc' });
  assert.deepEqual(nextSort({ key: 'title', dir: 'asc' }, 'title'), { key: 'title', dir: 'desc' });
  assert.deepEqual(nextSort({ key: 'title', dir: 'asc' }, 'date'), { key: 'date', dir: 'desc' });
});

test('dates read as the church day, plain dates never shift', () => {
  assert.equal(dayText('2026-12-07'), 'Dec 7, 2026');
  assert.equal(dayText('2026-12-14T23:30:00Z', true), 'Dec 14, 2026, 6:30 PM');
  assert.equal(dayText(null), '');
  assert.equal(rangeText(null, '2026-12-02'), 'Until Dec 2, 2026');
  assert.equal(rangeText(null, null), 'No dates set');
});

test('untitled documents still get a named row; pages have no thumbnail or date column', () => {
  const rows = rowsFromDocs(
    [{ _id: 'p', slug: 'x', thumb: 'https://cdn/x.jpg' }],
    COLLECTIONS.page,
    NOW,
  );
  assert.equal(rows[0].title, 'Untitled page');
  assert.equal(rows[0].thumb, null);
  assert.equal(rows[0].address, '/x/');
});

test('thumbnails are cropped small; every query projects the columns', () => {
  assert.equal(thumbUrl('https://cdn/x.jpg'), 'https://cdn/x.jpg?w=96&h=96&fit=crop&auto=format');
  assert.equal(thumbUrl(null), null);
  for (const def of Object.values(COLLECTIONS)) {
    const q = collectionQuery(def);
    for (const k of ['"title"', '"date"', '"extra"', '"thumb"', 'versions.**'])
      assert.ok(q.includes(k));
  }
});
