// Safe to edit by hand
// Private notes never reach a visitor (2027-01-01).
//
// While a page is being written we leave notes in square brackets in the content: "[Jacob: what time
// is it?]", "[Placeholder: our guess]", "[Photo: ...]". They are for the people who edit the site.
// An example sermon whose whole title was such a note was public, and its page title sat in the
// browser tab ("[Jacob: an example sermon. Replace it with a real one ...]"). Two people who had
// never seen the site both found it.
//
// The rule, in one place: sanityFetch() (src/lib/sanity.ts) passes every published answer through
// withoutNotes(), so no page, list, feed, share card or search result has to remember it.
//   - A document (or a year, a question, any listed thing) whose NAME is only a note is unfinished:
//     it is left out of every list and has no page.
//   - A note inside other words is cut out and the words around it stay.
// The live preview in the Studio does not go through sanityFetch(), so editors still see their notes
// there, and the Studio's readiness and launch lists still count them (studio-ready.ts).
// scripts/check-private-notes.mjs reads the built pages and stops the build if one gets past this.
//
// A query that COUNTS or takes the newest one has to leave them out itself (the cleaning comes too
// late for that): add FINISHED to its filter.

/** The words that open a private note. Kept in step with MARKERS in src/data/client-notes.ts. */
export const NOTE_NAMES = ['Jacob', 'Client', 'Placeholder', 'Photo', 'Nathan'] as const;

/** GROQ: this document's title is a real one, not a note. */
export const FINISHED = '!string::startsWith(coalesce(title, ""), "[")';

const NOTE = new RegExp(`\\s*\\[(?:${NOTE_NAMES.join('|')})\\b[^\\]]*(?:\\]|$)`, 'gi');

/** The fields that name a thing. If one is nothing but a note, the thing is not finished. */
const NAMES = ['title', 'name', 'question', 'subject'] as const;

/** True when the words hold a private note. */
export function hasNote(text: string): boolean {
  NOTE.lastIndex = 0;
  return text.includes('[') && NOTE.test(text);
}

/** The words with any private note taken out. Words with no note come back untouched. */
export function cutNotes(text: string): string {
  if (!hasNote(text)) return text;
  NOTE.lastIndex = 0;
  const left = text.replace(NOTE, '');
  // A note at the very start leaves the space that followed it.
  return /^\s*\[/.test(text) ? left.trimStart() : left;
}

/** True when a name is nothing but a note: "[Jacob: an example sermon. Replace it ...]". */
export function isUnfinishedName(name: unknown): boolean {
  return typeof name === 'string' && hasNote(name) && cutNotes(name).trim() === '';
}

/** True when a document (or any listed thing) is named by a note and nothing else. */
export function isUnfinished(thing: unknown): boolean {
  if (!thing || typeof thing !== 'object' || Array.isArray(thing)) return false;
  const t = thing as Record<string, unknown>;
  return NAMES.some((k) => isUnfinishedName(t[k]));
}

/** A paragraph that held only a note, so nothing is left of it. */
function emptiedBlock(before: unknown, after: unknown): boolean {
  const words = (b: unknown) =>
    ((b as { children?: { text?: unknown }[] })?.children ?? [])
      .map((c) => (typeof c?.text === 'string' ? c.text : ''))
      .join('')
      .trim();
  return (
    (before as { _type?: string } | null)?._type === 'block' &&
    words(before) !== '' &&
    words(after) === ''
  );
}

/**
 * A published answer with every private note taken out: unfinished things are gone from their lists
 * (and null where one stood alone), notes are cut out of the words around them.
 */
export function withoutNotes<T>(value: T): T {
  if (typeof value === 'string') return cutNotes(value) as T;
  if (Array.isArray(value)) {
    const out: unknown[] = [];
    for (const item of value) {
      if (isUnfinished(item) || isUnfinishedName(item)) continue;
      const clean = withoutNotes(item);
      if (emptiedBlock(item, clean)) continue;
      out.push(clean);
    }
    return out as T;
  }
  if (value && typeof value === 'object') {
    if (isUnfinished(value)) return null as T;
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, withoutNotes(v)])) as T;
  }
  return value;
}
