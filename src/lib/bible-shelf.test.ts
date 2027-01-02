// Unit tests for src/lib/bible-shelf.ts: the Bible as a bookcase on the Sermons page.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  OLD_TESTAMENT,
  SHORT_NAMES,
  bibleShelves,
  bookInHand,
  bookSlug,
  bookWall,
  booksInUse,
  inBookOrder,
  passageChapters,
  passageRef,
  passageStart,
  shelfColumns,
  spineWeight,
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

describe('the spines', () => {
  it('are as wide as their book is long, and the longest is not out of proportion', () => {
    assert.ok(spineWeight(150) > spineWeight(66));
    assert.ok(spineWeight(150) / spineWeight(1) < 2.5);
  });
  it('fill one row for each Testament, both the same width', () => {
    const [old, neu] = shelfColumns(bibleShelves([])).map((c) => c.split(' '));
    const total = (cols: string[]) => cols.reduce((n, c) => n + parseFloat(c), 0);
    assert.equal(old.length, 39);
    // 27 books, then the column the sign stands in.
    assert.equal(neu.length, 28);
    assert.ok(Math.abs(total(old) - total(neu)) < 0.2);
  });
  it('have short names only for books that exist, and shorter ones', () => {
    for (const [name, short] of Object.entries(SHORT_NAMES)) {
      assert.ok(
        BIBLE_BOOKS.some((b) => b.name === name),
        name,
      );
      assert.ok(short.length < name.length, name);
    }
  });
});

describe('what a passage covers', () => {
  it('is its reference without the book', () => {
    assert.equal(passageRef('1 John 4:7-21'), '4:7-21');
    assert.equal(passageRef('Song of Solomon 2:1'), '2:1');
    assert.equal(passageRef('Psalm 23'), '23');
    assert.equal(passageRef('Jude'), '');
    assert.equal(passageRef(null), '');
  });
  it('is the chapters it reads from', () => {
    assert.deepEqual(passageChapters('John 3:1-21'), [3]);
    assert.deepEqual(passageChapters('Mark 4:35-5:20'), [4, 5]);
    assert.deepEqual(passageChapters('Mark 4:35\u20135:20'), [4, 5]);
    assert.deepEqual(passageChapters('Ruth 1-2'), [1, 2]);
    assert.deepEqual(passageChapters('Psalm 23'), [23]);
    assert.deepEqual(passageChapters('Mark 4:1-20, 26-29'), [4]);
    assert.deepEqual(passageChapters('Mark 4:1-20; 6:1-4'), [4, 6]);
    assert.deepEqual(passageChapters('Jude 3-4'), [1]);
    assert.deepEqual(passageChapters('Ruth 3-9'), [3, 4]);
    assert.deepEqual(passageChapters('Mark'), []);
    assert.deepEqual(passageChapters('Christmas Eve'), []);
  });
});

describe('a book as a wall', () => {
  const marks = ['Mark 4:35-5:20', 'Mark 1:16-45', 'Mark 1:1-15', 'Luke 2:1-20'].map((p) => at(p));
  const labels = (w: { label: string }[]) => w.map((b) => b.label);

  it('has a brick for each sermon in the order of the book, and one for each other chapter', () => {
    const wall = bookWall('Mark', marks);
    assert.deepEqual(labels(wall).slice(0, 7), [
      '1:1-15',
      '1:16-45',
      '2',
      '3',
      '4:35-5:20',
      '6',
      '7',
    ]);
    assert.equal(wall.at(-1)?.label, '16');
    assert.equal(wall.filter((b) => b.sermon).length, 3);
    // Chapter 5 is read from in a sermon that starts in chapter 4, so it is not an empty one.
    assert.ok(!labels(wall).includes('5'));
  });
  it('joins the empty chapters of a long book into runs', () => {
    const wall = bookWall('Genesis', [at('Genesis 1:1-31'), at('Genesis 12:1-9')]);
    assert.deepEqual(labels(wall), ['1:1-31', '2 to 11', '12:1-9', '13 to 50']);
  });
  it('copes with one chapter, a whole book and a chapter that is not there', () => {
    assert.deepEqual(labels(bookWall('Jude', [at('Jude 17-25'), at('Jude 1-16')])), [
      '1-16',
      '17-25',
    ]);
    assert.deepEqual(labels(bookWall('Ruth', [at('Ruth')])), ['Ruth', '1', '2', '3', '4']);
    assert.deepEqual(labels(bookWall('Ruth', [at('Ruth 14:1')])), ['1', '2', '3', '4', '14:1']);
    assert.deepEqual(bookWall('Nowhere', []), []);
  });
  it('keeps two sermons on one passage in the order they were preached', () => {
    const list = inBookOrder([at('Mark 1:1', '2026-12-27'), at('Mark 1:1', '2026-12-20')]);
    assert.deepEqual(
      list.map((s) => s.date),
      ['2026-12-20', '2026-12-27'],
    );
  });
});
