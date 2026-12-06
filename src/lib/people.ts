// Safe to edit by hand
// Small helpers for the people cards (PersonCard.astro). UX upgrade PR E, 2026-12-06.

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
