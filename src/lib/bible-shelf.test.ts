// Unit tests for src/lib/bible-shelf.ts: the Bible as a bookcase on the Sermons page.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  OLD_TESTAMENT,
  bibleShelves,
  bookInHand,
  bookSlug,
  booksInUse,
  passageStart,
} from './bible-shelf.ts';
import { BIBLE_BOOKS } from './sermons.ts';

const at = (passage: string, date = '2026-12-27') => ({ passage, date });
// A Saturday morning in Ohio.
const NOW = new Date('2027-01-02T14:00:00Z');

describe('the shelves', () => {
  it('hold all 66 books, 39 and 27, with the chapters each one has', () => {
    const [old, neu] = bibleShelves([]);
    assert.equal(old.books.length, OLD_TESTAMENT);
    assert.equal(neu.books.length, 27);
    assert.equal(old.books[0].name, 'Genesis');
    assert.equal(old.books.at(-1)?.name, 'Malachi');
    assert.equal(neu.books[0].name, 'Matthew');
    assert.equal(neu.books.at(-1)?.name, 'Revelation');
    // The totals every printed Bible has: a wrong number in the table shows up here.
    const chapters = (list: { chapters: number }[]) => list.reduce((n, b) => n + b.chapters, 0);
    assert.equal(chapters(old.books), 929);
    assert.equal(chapters(neu.books), 260);
  });
  it('count the sermons on each book, and pass over what is not a book', () => {
    const shelves = bibleShelves([
      at('Mark 1:1-15'),
      at('mk 4:35-41'),
      at('Psalm 23'),
      at('Christmas Eve'),
      { passage: null },
    ]);
    assert.deepEqual(
      booksInUse(shelves).map((b) => [b.name, b.slug, b.count]),
      [
        ['Psalms', 'psalms', 1],
        ['Mark', 'mark', 2],
      ],
    );
    assert.deepEqual(booksInUse(bibleShelves([])), []);
  });
  it('give every book its own address', () => {
    assert.equal(bookSlug('Song of Solomon'), 'song-of-solomon');
    assert.equal(bookSlug('1 John'), '1-john');
    assert.equal(new Set(BIBLE_BOOKS.map((b) => bookSlug(b.name))).size, 66);
  });
});

describe('where a passage starts', () => {
  it('sorts a book from its first chapter to its last', () => {
    assert.equal(passageStart('Mark 4:35-41'), 4035);
    assert.equal(passageStart('Mark 10:13'), 10013);
    assert.equal(passageStart('Psalm 23'), 23000);
    assert.equal(passageStart('1 John 4:7-12'), 4007);
    assert.equal(passageStart('1John 2:1'), 2001);
    assert.equal(passageStart('II Timothy 3:16'), 3016);
    assert.equal(passageStart('Song of Solomon 2:1'), 2001);
    assert.ok(passageStart('Mark 2:1') < passageStart('Mark 10:1'));
  });
  it('puts a book with no chapter at its beginning, and no passage at the end', () => {
    assert.equal(passageStart('Jude'), 0);
    assert.equal(passageStart(''), Number.MAX_SAFE_INTEGER);
    assert.equal(passageStart(null), Number.MAX_SAFE_INTEGER);
    assert.equal(passageStart('Christmas Eve'), Number.MAX_SAFE_INTEGER);
  });
});

describe('the book the church is in now', () => {
  it('is the one the newest sermons come from', () => {
    assert.equal(bookInHand([at('Mark 2'), at('Mark 1', '2026-12-20')], NOW), 'Mark');
    // A guest's one sermon does not move the ribbon.
    assert.equal(
      bookInHand([at('Romans 8'), at('Mark 2', '2026-12-20'), at('Mark 1', '2026-12-13')], NOW),
      'Mark',
    );
  });
  it('is nothing when there is too little to go on, or it was long ago', () => {
    assert.equal(bookInHand([], NOW), null);
    assert.equal(bookInHand([at('Luke 2')], NOW), null);
    assert.equal(bookInHand([at('Mark 2', '2026-10-11'), at('Mark 1', '2026-10-04')], NOW), null);
    assert.equal(bookInHand([at('Mark 2', '2027-01-10'), at('Mark 1', '2027-01-17')], NOW), null);
    assert.equal(bookInHand([{ passage: 'Mark 1', date: null }], NOW), null);
  });
});
