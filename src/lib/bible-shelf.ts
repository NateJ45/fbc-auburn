// Safe to edit by hand
// The Bible as a bookcase, for the Sermons page (SermonShelfBlock.astro, 2027-01-02).
//
// Pastor Jacob preaches through the Bible one book at a time, so the sermons stand on a shelf of its
// 66 books: a book with a recorded sermon is a solid brick, one without is a pale one. Nothing here is
// typed by anybody. The book comes from the passage on each sermon (bookOf), how thick a spine is from
// how many chapters the book has, and the ribbon ("the book we are in") from the newest sermons.
//
// Pure, no clock (callers pass `now`): tested in bible-shelf.test.ts.

import { BIBLE_BOOKS, bookOf, daysSince, type SermonDoc } from './sermons.ts';

/** The first 39 books are the Old Testament. */
export const OLD_TESTAMENT = 39;

export interface ShelfBook {
  name: string;
  /** For the page's address: ?book=song-of-solomon. */
  slug: string;
  chapters: number;
  /** Sermons recorded from it. */
  count: number;
}
export interface BibleShelf {
  title: 'Old Testament' | 'New Testament';
  books: ShelfBook[];
}

/** "Song of Solomon" -> "song-of-solomon"; "1 John" -> "1-john". */
export const bookSlug = (name: string): string => name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

/** Both shelves, every book in order, with how many sermons each holds. */
export function bibleShelves(sermons: Pick<SermonDoc, 'passage'>[]): BibleShelf[] {
  const counts = new Map<string, number>();
  for (const s of sermons) {
    const book = bookOf(s.passage);
    if (book) counts.set(book, (counts.get(book) ?? 0) + 1);
  }
  const books = BIBLE_BOOKS.map(({ name, chapters }) => ({
    name,
    slug: bookSlug(name),
    chapters,
    count: counts.get(name) ?? 0,
  }));
  return [
    { title: 'Old Testament', books: books.slice(0, OLD_TESTAMENT) },
    { title: 'New Testament', books: books.slice(OLD_TESTAMENT) },
  ];
}

/** The books that hold a sermon, in the Bible's order: the buttons under the shelves. */
export const booksInUse = (shelves: BibleShelf[]): ShelfBook[] =>
  shelves.flatMap((s) => s.books).filter((b) => b.count > 0);

/**
 * Where a passage starts, as one number to sort by: "Mark 4:35-41" -> 4035, "Psalm 23" -> 23000.
 * A passage with no chapter goes last (a book of one chapter, "Jude", is its own beginning).
 */
export function passageStart(passage?: string | null): number {
  const book = bookOf(passage);
  if (!passage || !book) return Number.MAX_SAFE_INTEGER;
  // The book's own number ("1 John 4:7") is not a chapter: look past the first letters.
  const after = passage.trim().replace(/^(?:[1-3]|I{1,3}|First|Second|Third)?\s*[A-Za-z. ]+/i, '');
  const m = /(\d+)(?:\s*[:.]\s*(\d+))?/.exec(after);
  return m ? Number(m[1]) * 1000 + Number(m[2] ?? 0) : 0;
}

/** A book counts as "the one we are in" while its newest sermon is at most this old. */
export const IN_HAND_DAYS = 21;
/** ...and only when at least two sermons of the last this-many days come from it. */
export const IN_HAND_WINDOW_DAYS = 60;

/**
 * The book the church is working through now, or null. One sermon is not enough to say so: a guest
 * preacher or a Christmas morning takes its passage from anywhere.
 */
export function bookInHand(
  sermons: Pick<SermonDoc, 'passage' | 'date'>[],
  now: Date,
): string | null {
  const seen = new Map<string, { count: number; newest: number }>();
  for (const s of sermons) {
    const book = bookOf(s.passage);
    if (!book || !s.date) continue;
    const age = daysSince(s.date, now);
    if (age < 0 || age > IN_HAND_WINDOW_DAYS) continue;
    const b = seen.get(book) ?? { count: 0, newest: age };
    seen.set(book, { count: b.count + 1, newest: Math.min(b.newest, age) });
  }
  const [best] = [...seen]
    .filter(([, b]) => b.count > 1 && b.newest <= IN_HAND_DAYS)
    .sort((a, b) => b[1].count - a[1].count || a[1].newest - b[1].newest);
  return best?.[0] ?? null;
}

/** How wide a spine stands next to its neighbours: Psalms, with 150 chapters, is the thick one. */
export const spineWeight = (chapters: number): number => 1 + chapters * 0.008;

/**
 * Grid columns for one long row per Testament. Both rows come out the same width: a last column
 * takes the room the shorter one leaves, and the shelf's sign stands in it.
 */
export function shelfColumns(shelves: BibleShelf[]): string[] {
  const widths = shelves.map((s) => s.books.reduce((n, b) => n + spineWeight(b.chapters), 0));
  const widest = Math.max(...widths);
  const fr = (n: number) => `${Math.round(n * 100) / 100}fr`;
  return shelves.map((s, i) => {
    const spines = s.books.map((b) => fr(spineWeight(b.chapters)));
    const left = widest - widths[i];
    return (left > 0.5 ? [...spines, fr(left)] : spines).join(' ');
  });
}

/** The names that are too long for a phone's short spines, as a printed Bible shortens them. */
export const SHORT_NAMES: Record<string, string> = {
  Deuteronomy: 'Deut.',
  '1 Chronicles': '1 Chron.',
  '2 Chronicles': '2 Chron.',
  Ecclesiastes: 'Eccles.',
  'Song of Solomon': 'Song',
  Lamentations: 'Lament.',
  '1 Corinthians': '1 Cor.',
  '2 Corinthians': '2 Cor.',
  Philippians: 'Philipp.',
  '1 Thessalonians': '1 Thess.',
  '2 Thessalonians': '2 Thess.',
};
