// Safe to edit by hand
// A short link is public the moment it is published: firstauburn.org/<word> is an address anybody
// can open. So its box refuses a word that reads as somebody's house or telephone number. The
// Studio asks this before the shape rules in short-links.ts (the starter's file), so the editor
// hears the reason that matters first. public-data-policy.json lets the personal-data check pass
// the field because of this rule: if this one goes, that entry goes too.
import { normalizeShortAddress } from './short-links.ts';

/** The last word of a street's name, in full and as people shorten it. */
const STREET_WORDS = new Set([
  'road',
  'rd',
  'street',
  'st',
  'avenue',
  'ave',
  'lane',
  'ln',
  'drive',
  'dr',
  'court',
  'ct',
  'pike',
  'way',
  'circle',
  'boulevard',
  'blvd',
  'place',
  'trail',
  'highway',
  'hwy',
]);

/** A telephone number without its area code has seven digits; "vbs-2027" has four. */
const PHONE_DIGITS = 7;

const INSTEAD = 'Anybody can open a short address, so use a word instead, like "visit".';

/**
 * What is wrong when a short address reads as a street address or a telephone number, in the
 * editor's words, or null. A number at the front and a street word at the end is a house: "2027-vbs"
 * and "food-drive" are fine, and a drive named for its year is fine as "food-drive-2027".
 */
export function privateAddressProblem(raw: unknown): string | null {
  const words = normalizeShortAddress(raw)
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
  if (words.length === 0) return null;
  // "12a" is a house number too.
  if (/^\d+[a-z]?$/.test(words[0]) && STREET_WORDS.has(words[words.length - 1])) {
    return `That reads like a street address. ${INSTEAD}`;
  }
  if (words.join('').replace(/\D/g, '').length >= PHONE_DIGITS) {
    return `That reads like a phone number. ${INSTEAD}`;
  }
  return null;
}
