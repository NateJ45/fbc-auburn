// Safe to edit by hand
// =============================================================================
// The Studio command palette's pure rules (Auburn only, 2026-12-12)
// =============================================================================
// The palette (src/sanity/shell/CommandPalette.tsx) lists places to go, things to
// make, things to do and the Site Guide's pages, plus documents found as you type. Everything that needs
// no React or Sanity lives here so it can be tested: how a typed phrase matches a
// label, how the rows are ranked and grouped, what is remembered as "recent", and
// the GROQ patterns for the document search.
// =============================================================================

import type { StudioTarget } from './studio-kit.ts';

export type PaletteSection =
  'Open now' | 'Recent' | 'Go to' | 'Create' | 'Do' | 'Guides' | 'Documents';

/** Sections in the order they are drawn. */
export const PALETTE_SECTIONS: PaletteSection[] = [
  'Open now',
  'Recent',
  'Go to',
  'Create',
  'Do',
  'Guides',
  'Documents',
];

/** Guides show only once something is typed, and only this many: they are help, not places. */
const MAX_GUIDES = 5;

/** One row. `action` is whatever the component needs to run it (kept opaque here). */
export interface PaletteItem<A = unknown> {
  /** Stable, so a pick can be remembered ("go:structure", "create:sermon"). */
  id: string;
  section: Exclude<PaletteSection, 'Recent'>;
  label: string;
  /** A short second line (what it is, or the document's type). */
  hint?: string;
  /** Extra words that should find it ("calendar" finds "Who is coming"). */
  keywords?: string;
  action: A;
}

export interface PaletteGroup<A = unknown> {
  title: PaletteSection;
  items: PaletteItem<A>[];
}

/** Lowercase words of a phrase, punctuation dropped. */
export function words(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

/** True when the letters of `needle` appear in `hay` in order ("srmn" in "sermon"). */
function inOrder(needle: string, hay: string): boolean {
  let i = 0;
  for (const ch of hay) if (ch === needle[i] && ++i === needle.length) return true;
  return false;
}

/**
 * How well `query` matches an item, or null when it does not. Every typed word must
 * be found: at the start of a label word (best), inside the label, in the hint or
 * keywords, or (3+ letters) as letters in order in the label (a typo-tolerant last resort).
 */
export function matchScore(
  item: Pick<PaletteItem, 'label' | 'hint' | 'keywords'>,
  query: string,
): number | null {
  const q = words(query);
  if (q.length === 0) return 0;
  const label = words(item.label);
  const labelText = label.join(' ');
  const other = words(`${item.hint ?? ''} ${item.keywords ?? ''}`).join(' ');
  let score = 0;
  for (const w of q) {
    if (label.some((l) => l.startsWith(w))) score += 4;
    else if (labelText.includes(w)) score += 3;
    else if (other.includes(w)) score += 1.5;
    else if (w.length >= 3 && inOrder(w, labelText.replace(/ /g, ''))) score += 0.5;
    else return null;
  }
  // Typing the start of the whole label ("new ser") beats a scattered match.
  if (labelText.startsWith(q.join(' '))) score += 3;
  return score;
}

/** Remembered picks, newest first, no repeats, at most `max`. */
export function pushRecent(list: string[], id: string, max = 5): string[] {
  return [id, ...list.filter((x) => x !== id)].slice(0, max);
}

/** Reads the stored list defensively (storage can hold anything). */
export function parseRecents(raw: string | null | undefined): string[] {
  try {
    const v: unknown = JSON.parse(raw ?? '[]');
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').slice(0, 8) : [];
  } catch {
    return [];
  }
}

/**
 * The groups to draw. Things to do to the open document ("Open now") always lead.
 * Nothing typed: then remembered picks (as "Recent"), then every
 * other row in its own section. Something typed: matching rows, best first inside each
 * section. Found documents (already filtered by the dataset) close the list.
 */
export function arrangePalette<A>(
  items: PaletteItem<A>[],
  query: string,
  recents: string[],
  docs: PaletteItem<A>[] = [],
): PaletteGroup<A>[] {
  const typed = words(query).length > 0;
  const groups: PaletteGroup<A>[] = [];
  if (!typed) {
    const byId = new Map(items.map((i) => [i.id, i]));
    const recent = recents.flatMap((id) => (byId.has(id) ? [byId.get(id)!] : [])).slice(0, 4);
    const taken = new Set(recent.map((r) => r.id));
    for (const title of PALETTE_SECTIONS) {
      if (title === 'Recent') {
        if (recent.length) groups.push({ title, items: recent });
        continue;
      }
      if (title === 'Guides') continue;
      const rows = items.filter((i) => i.section === title && !taken.has(i.id));
      if (rows.length) groups.push({ title, items: rows });
    }
    return groups;
  }
  for (const title of PALETTE_SECTIONS) {
    if (title === 'Recent' || title === 'Documents') continue;
    const rows = items
      .map((item, order) => ({ item, order, score: matchScore(item, query) }))
      .filter((r) => r.item.section === title && r.score !== null)
      .sort((a, b) => (b.score as number) - (a.score as number) || a.order - b.order)
      .map((r) => r.item);
    if (rows.length)
      groups.push({ title, items: title === 'Guides' ? rows.slice(0, MAX_GUIDES) : rows });
  }
  if (docs.length) groups.push({ title: 'Documents', items: docs });
  return groups;
}

/** Moves the highlighted row by `step`, wrapping at both ends. */
export function moveActive(current: number, step: number, count: number): number {
  if (count <= 0) return 0;
  return (((current + step) % count) + count) % count;
}

/** The patterns for a GROQ `match`: each typed word as a prefix, all of them required. */
export function docMatchPatterns(query: string): string[] {
  return words(query).map((w) => `${w}*`);
}

/** Documents need 2+ typed characters before the dataset is asked. */
export function canSearchDocs(query: string): boolean {
  return query.trim().length >= 2 && docMatchPatterns(query).length > 0;
}

/** One row per document (a draft wins over its published copy), `max` of them. */
export function dedupeDocs<T extends { _id: string }>(rows: T[], max = 8): T[] {
  const seen = new Map<string, T>();
  for (const r of rows) {
    const id = r._id.replace(/^drafts\./, '');
    const have = seen.get(id);
    if (!have || r._id.startsWith('drafts.')) seen.set(id, r);
  }
  return [...seen.values()].slice(0, max);
}

// -----------------------------------------------------------------------------
// Plain-words actions (2026-12-14)
// -----------------------------------------------------------------------------
// The palette's rows for the things a volunteer actually wants to do, written as the
// sentence they would say ("Add an event", "Update this Sunday", "Open the rota"), found
// by the words they would type ("new", "write", "who is serving"). Each shows only when the
// person has that tool or that kind of document. Icons are chosen by the component from the id.
// -----------------------------------------------------------------------------

export type PlainAction =
  | { kind: 'go'; target: StudioTarget }
  /** Open the Rota on the weeks holding this date. */
  | { kind: 'rota-on'; date: string };

export interface PlainWordsHas {
  tool: (name: string) => boolean;
  type: (name: string) => boolean;
}

export function plainWordRows(
  has: PlainWordsHas,
  nextSundayDate: string,
): PaletteItem<PlainAction>[] {
  const rows: PaletteItem<PlainAction>[] = [];
  const create = (type: string, label: string, keywords: string) => {
    if (has.type(type))
      rows.push({
        id: `plain:create:${type}`,
        section: 'Create',
        label,
        keywords: `new add write make ${keywords}`,
        action: { kind: 'go', target: { create: type } },
      });
  };
  create('event', 'Add an event', 'calendar date');
  create('sermon', 'Add a sermon', 'message preaching');
  create('announcement', 'Post a notice', 'announcement news');
  create('page', 'Add a page', '');
  create('journalEntry', 'Write a post', 'news note journal blog');
  const go = (id: string, label: string, tool: string, hint: string, keywords: string) => {
    if (has.tool(tool))
      rows.push({
        id: `plain:${id}`,
        section: 'Do',
        label,
        hint,
        keywords,
        action: { kind: 'go', target: { tool } },
      });
  };
  go(
    'sunday',
    'Update this Sunday',
    'sunday',
    'The checklist for the coming Sunday',
    'bulletin sermon notices ready',
  );
  go(
    'inbox',
    'Open the inbox',
    'inbox',
    'Messages and requests waiting',
    'messages replies check mail',
  );
  go(
    'people',
    'Find a person',
    'contacts',
    'Everyone who has been in touch',
    'contact member visitor search name email',
  );
  go('rota', 'Open the rota', 'rota', 'Who is serving', 'volunteers schedule serving greeter');
  if (has.tool('rota'))
    rows.push({
      id: 'plain:rota-sunday',
      section: 'Do',
      label: "See this Sunday's rota",
      hint: 'Opens on the coming Sunday',
      keywords: 'who is serving volunteers schedule',
      action: { kind: 'rota-on', date: nextSundayDate },
    });
  return rows;
}
