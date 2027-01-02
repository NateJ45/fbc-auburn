// Safe to edit by hand
// Small helpers for the people cards (PersonCard.astro) and the directory on Leadership
// (LeaderLetterBlock.astro). UX upgrade PR E, 2026-12-06.
import { brickPicture, type BrickPicture } from './brick-pictures.ts';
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

// ---- Leadership without photographs (2027-01-02, LeaderLetterBlock.astro) -----------------------
// Each person has a line in the directory, and something stands on it: a framed photo once there is
// one, and until then a small brick picture of what they do. Nobody has to choose it: it is read
// from their role. A choice in the Studio (People > Small drawing) wins.

/** The first rule that matches wins, so the particular come before the general. */
const PICTURE_BY_ROLE: [RegExp, BrickPicture][] = [
  [/\bvan\b|\bbus\b|driver|pantry|\bfood\b/i, 'van'],
  [/\bpian|\borgan(ist)?\b/i, 'piano'],
  [/worship|music|choir|\bsing/i, 'music'],
  [/child|\bkids?\b|nursery|preschool|\byouth\b/i, 'blocks'],
  [/treasur|secretar|\bclerk\b|\boffice\b|teach|sunday school/i, 'desk'],
  [/deacon|trustee|building|grounds|maintenance|custodian/i, 'workday'],
  [/elder|pastor|\bminister\b|preach/i, 'pulpit'],
];

/** The picture for one role: the church itself when nothing in it says more. */
export function pictureForRole(role?: string | null): BrickPicture {
  const words = plain(role);
  return PICTURE_BY_ROLE.find(([rule]) => rule.test(words))?.[1] ?? 'church';
}

interface PicturedPerson {
  role?: string | null;
  art?: string | null;
  photo?: { asset?: unknown } | null;
}

/**
 * One picture for each person on a page, or null for somebody with a photo. Two deacons do not both
 * get the ladder: a picture already on the page gives way to the church, once.
 */
export function peoplePictures(people: PicturedPerson[]): (BrickPicture | null)[] {
  const used = new Set<BrickPicture>(
    people.flatMap((p) => (p.photo?.asset ? [] : (brickPicture(p.art) ?? []))),
  );
  return people.map((p) => {
    if (p.photo?.asset) return null;
    const chosen = brickPicture(p.art);
    if (chosen) return chosen;
    const own = pictureForRole(p.role);
    const pick = used.has(own) && !used.has('church') ? 'church' : own;
    used.add(pick);
    return pick;
  });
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
