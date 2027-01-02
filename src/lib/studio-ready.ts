// Foundation, edit with care
// =============================================================================
// "Ready to publish": a short checklist for one document (Studio, 2026-12-12)
// =============================================================================
// Pure logic, no Sanity imports, so node --test can run it (studio-ready.test.ts).
// The Studio side lives in src/sanity/ready/: an inspector that lists these
// items with a "Show me" on each, and a badge that says "N to do".
//
// It is a friendly last look, not a gate: it blocks nothing and writes nothing.
// Where a rule exists in the site Checkup (src/lib/studio-checkup.ts) this
// agrees with it: a picture needs a description (same exempt fields), a link to
// another page ends in a slash (CLAUDE.md rule 17, src/lib/href.ts).
//
// Only the five types an editor writes day to day are covered, and each check
// appears only where the type really has that field:
//   page (Custom page), journalEntry (News and notes post), sermon, event,
//   announcement (Notice).
// =============================================================================

import { withTrailingSlash } from './href.ts';

/** A Sanity field path: field names, `{_key}` for a list item, a number for an unkeyed one. */
export type ReadyPath = Array<string | { _key: string } | number>;

export interface ReadyItem {
  id: string;
  /** What to do, or what is fine, in one short line. */
  title: string;
  /** One plain sentence of help. */
  detail: string;
  done: boolean;
  /** Where "Show me" opens. Absent for an item with no single field. */
  path?: ReadyPath;
}

type Doc = Record<string, unknown>;

/** The document types this checklist covers. */
export const READY_TYPES: readonly string[] = [
  'page',
  'journalEntry',
  'sermon',
  'event',
  'announcement',
];

export const isReadyType = (type: string): boolean => READY_TYPES.includes(type);

/** Google cuts a description off at about this many characters (the Studio's own warning says the same). */
export const GOOGLE_SUMMARY_MAX = 160;

/** Image fields that never need words. A site's own list is handed in by the Checkup (setAltExempt). */
export const ALT_EXEMPT_FIELDS: readonly string[] = ['logo', 'favicon', 'icon', 'logoImage'];
let altExempt = new Set(ALT_EXEMPT_FIELDS);
/** The Checkup's `altExemptFields` (kit.config.ts), handed on by genericRules() so a site lists them once (card 246). */
export function setAltExempt(fields: readonly string[] = ALT_EXEMPT_FIELDS): void {
  altExempt = new Set(fields);
}

/** Leftover template text: "[Placeholder: ...]" and "[Jacob: ...]" (docs/agent/content-pages.md). */
export const PLACEHOLDER_PATTERN = /\[\s*(placeholder|jacob)\s*:/i;

const text = (v: unknown): string => (typeof v === 'string' ? v.trim() : '');
const slugOf = (v: unknown): string =>
  v && typeof v === 'object' ? text((v as { current?: unknown }).current) : '';

// -----------------------------------------------------------------------------
// Walking a document with real Sanity paths
// -----------------------------------------------------------------------------

/**
 * Visit every plain object with its Sanity path. Inside a Portable Text block the
 * path stays at the block itself (a span or a link mark cannot be opened on its
 * own), so "Show me" lands on the paragraph.
 */
function walkPaths(
  value: unknown,
  visit: (obj: Doc, path: ReadyPath, inBlock: boolean) => void,
  path: ReadyPath = [],
  inBlock = false,
): void {
  if (Array.isArray(value)) {
    value.forEach((v, i) => {
      const key =
        v && typeof v === 'object' && typeof (v as { _key?: unknown })._key === 'string'
          ? { _key: (v as { _key: string })._key }
          : i;
      walkPaths(v, visit, inBlock ? path : [...path, key], inBlock);
    });
    return;
  }
  if (value && typeof value === 'object') {
    const obj = value as Doc;
    visit(obj, path, inBlock || obj._type === 'block');
    const nowInBlock = inBlock || obj._type === 'block';
    for (const [k, v] of Object.entries(obj)) {
      if (k.startsWith('_')) continue;
      walkPaths(v, visit, nowInBlock ? path : [...path, k], nowInBlock);
    }
  }
}

/** The first string anywhere in the document that matches, with where it is. */
function firstMatchingString(doc: Doc, pattern: RegExp): { path: ReadyPath; count: number } | null {
  let first: ReadyPath | null = null;
  let count = 0;
  walkPaths(doc, (obj, path, inBlock) => {
    for (const [k, v] of Object.entries(obj)) {
      if (k.startsWith('_') || typeof v !== 'string') continue;
      if (!pattern.test(v)) continue;
      count += 1;
      // Inside a Portable Text block the path already is the block's.
      if (!first) first = inBlock ? path : [...path, k];
    }
  });
  return first ? { path: first, count } : null;
}

// -----------------------------------------------------------------------------
// The individual checks
// -----------------------------------------------------------------------------

function pictures(doc: Doc): ReadyItem {
  const missing: ReadyPath[] = [];
  walkPaths(doc, (obj, path) => {
    const asset = obj.asset as { _ref?: unknown } | undefined;
    if (typeof asset?._ref !== 'string' || !asset._ref.startsWith('image-')) return;
    const fieldName = [...path].reverse().find((s) => typeof s === 'string') as string | undefined;
    if (fieldName && altExempt.has(fieldName)) return;
    if (text(obj.alt)) return;
    missing.push([...path, 'alt']);
  });
  return {
    id: 'pictures',
    title: missing.length
      ? `${missing.length === 1 ? 'A picture needs' : `${missing.length} pictures need`} a description`
      : 'Every picture has a description',
    detail: missing.length
      ? 'Say in a few words what each picture shows. It is read aloud to people who cannot see it, and Google reads it too.'
      : 'Each picture says what it shows.',
    done: missing.length === 0,
    ...(missing.length ? { path: missing[0] } : {}),
  };
}

function placeholders(doc: Doc): ReadyItem {
  const hit = firstMatchingString(doc, PLACEHOLDER_PATTERN);
  return {
    id: 'placeholders',
    title: hit
      ? hit.count === 1
        ? 'Some example text is still here'
        : `Example text is still here in ${hit.count} places`
      : 'No example text left over',
    detail: hit
      ? 'Replace anything in square brackets, like [Placeholder: ...] or [Jacob: ...], with the real words, or take it out.'
      : 'Nothing in square brackets is waiting to be filled in.',
    done: !hit,
    ...(hit ? { path: hit.path } : {}),
  };
}

/** Is this link written the way the website wants it? */
export function linkIsFine(raw: string): boolean {
  const v = raw.trim();
  if (!v) return true;
  if (/^(https?:\/\/|mailto:|tel:)/i.test(v)) return true;
  if (v.startsWith('#')) return true;
  // A Church systems placeholder such as {giving} is filled in at build time.
  if (/^\{[a-z]+\}$/i.test(v)) return true;
  // Another page on this website: a path that ends in a slash (rule 17).
  if (v.startsWith('/') && !v.startsWith('//')) return withTrailingSlash(v) === v;
  return false;
}

function links(doc: Doc): ReadyItem {
  const bad: ReadyPath[] = [];
  walkPaths(doc, (obj, path) => {
    for (const key of ['href', 'externalUrl'] as const) {
      const v = obj[key];
      if (typeof v === 'string' && !linkIsFine(v)) bad.push(path);
    }
  });
  return {
    id: 'links',
    title: bad.length
      ? `${bad.length === 1 ? 'A link needs' : `${bad.length} links need`} a second look`
      : 'Links look right',
    detail: bad.length
      ? 'A link to another page on this site should be picked from the list or end with a slash, like /about/. A link to somewhere else should be the full address, starting with https://.'
      : 'Every link is a full address or a page on this website.',
    done: bad.length === 0,
    ...(bad.length ? { path: bad[0] } : {}),
  };
}

function googleSummary(text_: string, field: ReadyPath, what: string): ReadyItem {
  const len = text_.length;
  const over = len > GOOGLE_SUMMARY_MAX;
  return {
    id: 'google',
    title: !len
      ? `Add ${what} for Google`
      : over
        ? `Shorten ${what} for Google`
        : `${what[0].toUpperCase()}${what.slice(1)} for Google is set`,
    detail: !len
      ? 'This is the line Google shows under the page name. About 150 to 160 characters reads well.'
      : over
        ? `It is ${len} characters. Google cuts it off after about ${GOOGLE_SUMMARY_MAX}, so the end would be lost.`
        : `${len} characters, which fits.`,
    done: len > 0 && !over,
    path: field,
  };
}

const titleItem = (value: unknown, field: string, label: string): ReadyItem => ({
  id: `title-${field}`,
  title: text(value) ? `${label} is filled in` : `Add ${label.toLowerCase()}`,
  detail: text(value) ? 'Done.' : 'It shows at the top and in the lists, so it cannot be empty.',
  done: Boolean(text(value)),
  path: [field],
});

const slugItem = (value: unknown, kind: string): ReadyItem => ({
  id: 'slug',
  title: slugOf(value) ? 'Web address is set' : 'Make the web address',
  detail: slugOf(value)
    ? 'Done.'
    : `Press Generate beside "Web address". Without it ${kind} has no page of its own.`,
  done: Boolean(slugOf(value)),
  path: ['slug'],
});

// -----------------------------------------------------------------------------
// The checklist for a document
// -----------------------------------------------------------------------------

/** The checklist for one document of `type`, or [] for a type it does not cover. */
export function readyItems(type: string, doc: Doc | null | undefined): ReadyItem[] {
  if (!doc || !isReadyType(type)) return [];
  const d = doc;
  const out: ReadyItem[] = [];

  if (type === 'page') {
    out.push(titleItem(d.title, 'title', 'The page title'), slugItem(d.slug, 'the page'));
    if (d.hideFromSearch !== true) {
      out.push(googleSummary(text(d.seoDescription), ['seoDescription'], 'a description'));
    }
  }

  if (type === 'journalEntry') {
    out.push(titleItem(d.title, 'title', 'The post title'), slugItem(d.slug, 'the post'));
    // The Google description falls back to the excerpt when it is empty (journalEntry.ts).
    const own = text(d.seoDescription);
    out.push(
      own
        ? googleSummary(own, ['seoDescription'], 'a description')
        : googleSummary(text(d.excerpt), ['excerpt'], 'the excerpt'),
    );
  }

  if (type === 'sermon') {
    out.push(
      titleItem(d.title, 'title', 'The sermon title'),
      slugItem(d.slug, 'the sermon'),
      {
        id: 'date',
        title: text(d.date) ? 'Date preached is set' : 'Pick the date preached',
        detail: text(d.date) ? 'Done.' : 'Sermons are listed by date, so this one needs it.',
        done: Boolean(text(d.date)),
        path: ['date'],
      },
      {
        id: 'passage',
        title: text(d.passage) ? 'Bible passage is set' : 'Add the Bible passage',
        detail: text(d.passage)
          ? 'Done.'
          : 'Like "John 3:1-21". It also puts the sermon on the shelf under its book.',
        done: Boolean(text(d.passage)),
        path: ['passage'],
      },
      {
        id: 'video',
        title: text(d.videoUrl) ? 'Video link is set' : 'Add the video link',
        detail: text(d.videoUrl)
          ? 'Done.'
          : 'Paste the YouTube, Facebook or TikTok address on the "Video, audio and notes" tab.',
        done: Boolean(text(d.videoUrl)),
        path: ['videoUrl'],
      },
      googleSummary(text(d.summary), ['summary'], 'the summary'),
    );
  }

  if (type === 'event') {
    out.push(titleItem(d.title, 'title', 'What is happening'), slugItem(d.slug, 'the event'), {
      id: 'start',
      title: text(d.start) ? 'Date and time are set' : 'Pick the date and time',
      detail: text(d.start)
        ? 'Done.'
        : 'The event cannot appear in the list or the calendar without a start.',
      done: Boolean(text(d.start)),
      path: ['start'],
    });
    // Empty is allowed: the website then shows the church's own address.
    out.push({
      id: 'place',
      title: text(d.location) ? 'Place is set' : "Place: the church's address will show",
      detail: text(d.location)
        ? 'Done.'
        : 'Fine if it is at the church. If it is somewhere else, type where.',
      done: true,
      path: ['location'],
    });
  }

  if (type === 'announcement') {
    out.push(
      titleItem(d.internalTitle, 'internalTitle', 'The internal name'),
      {
        id: 'message',
        title: text(d.message) ? 'Message is written' : 'Write the message',
        detail: text(d.message) ? 'Done.' : 'This is the line people see in the banner.',
        done: Boolean(text(d.message)),
        path: ['message'],
      },
      {
        id: 'end',
        title: text(d.endDate) ? 'It has a day to come down' : 'Pick a day for it to come down',
        detail: text(d.endDate)
          ? 'Done.'
          : 'Without one the notice stays up until someone switches it off, and old notices make a site feel forgotten.',
        done: Boolean(text(d.endDate)),
        path: ['endDate'],
      },
    );
  }

  out.push(pictures(d), placeholders(d), links(d));
  return out;
}

/** How many items still need doing. */
export const openCount = (items: readonly ReadyItem[]): number =>
  items.filter((i) => !i.done).length;

/** "3 to do", or null when all is well. */
export function toDoWords(items: readonly ReadyItem[]): string | null {
  const n = openCount(items);
  return n ? `${n} to do` : null;
}

/** Has anyone typed anything yet? A brand-new empty draft is left alone. */
export function hasStarted(doc: Doc | null | undefined): boolean {
  return !!doc && Object.keys(doc).some((k) => !k.startsWith('_'));
}
