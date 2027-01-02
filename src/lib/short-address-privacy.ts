// Safe to edit by hand
// What a short link's word must never be (2027-01-02). The word after firstauburn.org/ is published
// the moment the link is, so the Studio refuses one that reads as somebody's house number or phone
// number. public-data-policy.json counts on this: it lets the personal-data check pass over the field.
// The shape of the word (letters, numbers, dashes) is short-links.ts, which every site shares.
import { normalizeShortAddress } from './short-links.ts';

/** "513-863-3500", with or without the area code or a leading 1. */
const PHONE = /^(?:\d{7}|1?\d{10})$/;
/** A number, a name and a kind of street: "4241-hamilton-scipio-road". Not "12-days-of-christmas". */
const HOUSE =
  /^\d{1,6}[a-z]?(?:-[a-z0-9]+)+-(?:road|rd|street|st|avenue|ave|lane|ln|drive|dr|court|ct|circle|cir|boulevard|blvd|pike|way|place|pl|terrace|ter|trail|trl|highway|hwy)$/;

/** What is wrong with the word, in the editor's words, or null. */
export function privateInShortAddress(raw: unknown): string | null {
  const word = normalizeShortAddress(raw);
  if (PHONE.test(word.replace(/-/g, ''))) {
    return 'That reads as a phone number, and a short link is public. Use a word, like "call".';
  }
  if (HOUSE.test(word)) {
    return 'That reads as a street address, and a short link is public. Use a word, like "directions".';
  }
  return null;
}
