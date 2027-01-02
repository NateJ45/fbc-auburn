// Safe to edit by hand
// Small helpers for the people cards (PersonCard.astro) and the directory on Leadership
// (LeaderLetterBlock.astro). UX upgrade PR E, 2026-12-06.
import type { SanityImageObject } from './pageBuilder.types.ts';
import { plain } from './plain.ts';

/** Words that sit before or after a name without being part of it ("Dr. Richard Rhodus"). */
const TITLES = new Set([
  'dr',
  'mr',
  'mrs',
  'ms',
  'miss',
  'pastor',
  'rev',
  'reverend',
  'deacon',
  'elder',
  'jr',
  'sr',
  'ii',
  'iii',
]);

/**
 * The letters for a person with no photo: the first letter of the first and last name, upper case
 * ("Jacob Wysong" gives "JW", "Dr. Richard Rhodus" gives "RR"). One name gives one letter. Titles
 * and punctuation are skipped. An empty or unusable name gives "" so the card can draw nothing.
 */
export function initialsOf(name?: string | null): string {
  const words = (name ?? '')
    .split(/\s+/)
    .map((w) => w.replace(/[^\p{L}\p{N}'’-]/gu, ''))
    .filter((w) => w && !TITLES.has(w.toLowerCase().replace(/\.$/, '')));
  if (words.length === 0) return '';
  const first = Array.from(words[0])[0] ?? '';
  const last = words.length > 1 ? (Array.from(words[words.length - 1])[0] ?? '') : '';
  return (first + last).toLocaleUpperCase('en-US');
}

// ---- Leadership (LeaderLetterBlock.astro) --------------------------------------------------------

/**
 * A person's photo as Leadership draws it. `sample` exists only on /styleguide/leadership/: a picture
 * in public/, its size, and the part of it to show (left, top and width, as shares of the picture).
 */
export type PortraitPhoto = SanityImageObject & {
  sample?: { src: string; size: [number, number]; part: [number, number, number] };
};

/** The photo on somebody's card when there is a picture in it, or null: then nothing is drawn. */
export function portraitOf(person?: { photo?: unknown } | null): PortraitPhoto | null {
  const photo = person?.photo as PortraitPhoto | null | undefined;
  return photo?.asset || photo?.sample ? photo : null;
}

/**
 * How many columns the heading takes in front of `count` portraits, two and four across: what they
 * leave over, so the rows are full. Seven portraits leave one cell of four, six leave two, and eight
 * leave none, so there the heading has a row to itself. One or five would leave it three cells and a
 * single face far off at the end, so there it takes one and the gap comes last instead.
 */
export function headingSpans(count: number): string {
  return `--h2:${2 - (count % 2)};--h4:${[4, 1, 2, 1][count % 4]}`;
}

/** A note up to this long shows whole. A longer one shows its first sentence and opens the rest. */
export const NOTE_WHOLE = 170;
const NOT_AN_END = /(?:^|\s)(?:Dr|Mr|Mrs|Ms|Rev|St|Jr|Sr|vs|No)\.$/;

/**
 * A long note in two parts: the first sentence, and the rest as paragraphs. Null for a note that is
 * short enough to show whole (so the page prints the field itself, which live preview needs).
 */
export function noteParts(bio?: string | null): { first: string; rest: string[] } | null {
  const text = plain(bio).trim();
  if (text.length <= NOTE_WHOLE) return null;
  const [opening = '', ...others] = text
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
  for (const m of opening.matchAll(/[.!?][”"’)]?\s+(?=\S)/g)) {
    const first = opening.slice(0, m.index + m[0].trimEnd().length);
    if (NOT_AN_END.test(first)) continue;
    return { first, rest: [opening.slice(first.length).trim(), ...others].filter(Boolean) };
  }
  return others.length ? { first: opening, rest: others } : null;
}
