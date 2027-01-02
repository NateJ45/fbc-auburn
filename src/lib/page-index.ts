// Safe to edit by hand
// "On this page" (2026-11-21, the inner-page rhythm pass): the list of a page's H2s, worked out at
// build time from the sections themselves (rule 13: never a field an editor types). SectionRenderer
// calls `pageIndex()` on the rows it is about to draw and shows the index (OnThisPage.astro) when
// there are INDEX_MIN or more: a sticky side rail from 1024px, a sticky row of section chips under
// the header on phones and tablets (the sticky section nav, 2026-12-13). Every Custom page gets it
// unless its slug is in INDEX_SKIP (`indexAllowed()`); each entry carries a short chip label
// (`chipLabel()`), also worked out here.
//
// Where the H2s come from, and the id each one carries (the ids are what the links point at):
//   - a section's own heading (`heading`, or `headline` on the blocks that call it that): the
//     row's heading id from SectionRenderer (a named anchor such as `the-gospel`, or `page-3`);
//   - the stone-icon cards when the cards section has no heading of its own: each card's title is
//     the H2 there, with the id `cardHeadingId(title)` (What we believe's nine beliefs);
//   - H2s typed inside a text body (Text, Image + text): the slug PortableText gives them, worked
//     out the way PortableText.tsx and extractHeadings() (portable-text-headings.ts, PORTABLE) do it:
//     one slug count per body across h2 to h4. Re-stated here because that file imports without
//     an extension, which the unit tests (node --experimental-strip-types) cannot load.
// Left out: the opening banner (the H1), the closing band, spacers, notices, stat rows and photo
// breaks (their line is not a heading). The browser script drops any entry whose target is not an
// H2 on the page, so a block that draws its heading some other way can never leave a dead link.

import { slugify } from './slugify.ts';
import { splitStega } from './preview-stega.ts';
import { sectionAnchors } from './section-anchors.ts';

/** The fewest H2s that earn a page its index (5 until 2026-12-13; 3 puts it on every long page). */
export const INDEX_MIN = 3;

/**
 * Custom pages that never get the index, whatever their length: pages built to do one thing
 * (Prayer, Contact, the weekly bulletin, Give) and Ministries, whose Find your place block draws
 * its own sticky index of groups (two sticky rows would fight).
 */
export const INDEX_SKIP = new Set(['prayer', 'contact', 'ministries', 'bulletin', 'give']);

/** True when the Custom page at this slug may show the index. */
export const indexAllowed = (slug: string | undefined): boolean => !!slug && !INDEX_SKIP.has(slug);

export interface IndexEntry {
  id: string;
  /** The heading as the page draws it (the rail, screen readers). */
  text: string;
  /** A short label for the phone chip row, worked out from the heading (`chipLabel()`). */
  short: string;
}

/** Longest chip label kept whole; a longer one is cut at a word and ends in an ellipsis. */
export const CHIP_MAX = 32;

/** Words a cut label must not end on ("Ask around Auburn and you" reads as "Ask around Auburn"). */
const DANGLING = new Set(
  'a an and are at be by for from in is it of on or our that the to we who with you about'.split(
    ' ',
  ),
);

/**
 * The phone chip's label for a heading (rule 13: derived, never typed). In order:
 *   1. a heading longer than CHIP_MAX uses the section's own eyebrow when that is short enough
 *      ("Here to proclaim the gospel." is "Who we are");
 *   2. the first clause, when it is two words or more ("Want to help? There is a place for you."
 *      is "Want to help"; "Then, one step at a time" keeps its whole line);
 *   3. a leading "Our" or "The" goes ("Our history" is "History");
 *   4. still too long: cut at the last whole word that fits, dangling small words dropped, "…".
 */
export function chipLabel(heading: string, eyebrow?: string): string {
  const tidy = (v: string) =>
    v
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/[.!?:;,\s]+$/u, '');
  let label = tidy(heading);
  const brow = tidy(eyebrow ?? '');
  if (label.length > CHIP_MAX && brow && brow.length <= CHIP_MAX) label = brow;
  const clause = label.split(/\s*[?!:;,.]\s+|\s+[-\u2013\u2014]\s+/u)[0] ?? label;
  if (clause !== label && clause.split(' ').length >= 2) label = tidy(clause);
  const lead = /^(?:our|the)\s+(\S.*)$/iu.exec(label);
  if (lead) label = lead[1].charAt(0).toUpperCase() + lead[1].slice(1);
  if (label.length <= CHIP_MAX) return label;
  const words = label.split(' ');
  const kept: string[] = [];
  for (const w of words) {
    if ([...kept, w].join(' ').length > CHIP_MAX - 2) break;
    kept.push(w);
  }
  while (kept.length > 1 && DANGLING.has(kept[kept.length - 1].toLowerCase())) kept.pop();
  return kept.length ? `${kept.join(' ')}…` : `${label.slice(0, CHIP_MAX - 1)}…`;
}

interface Row {
  block: { _type: string; [key: string]: unknown };
  headingId: string;
}

/** Blocks whose heading is not one of the page's sections, or that have none. */
const NOT_INDEXED = new Set([
  'heroSection',
  'ctaBandSection',
  'spacerSection',
  'noticeSection',
  'statSection',
  'photoBreakSection',
  'textShowcaseSection', // scaffold: porch-pages
  'photoGrowSection', // scaffold: porch-pages
  'contactPanelSection', // scaffold: porch-pages
]);

/**
 * The "Letters from the porch" blocks (2026-12-13): first on a page, they draw its h1 as the
 * opening banner would, so their heading is not one of the page's sections there.
 */
export const PAGE_OPENERS = new Set([
  'prayerNoteSection',
  'contactPorchSection',
  'sundaySpineSection',
  'givingLedgerSection',
  'watchCinemaSection',
  'stonePathSection',
  'leaderLetterSection',
  'careChooserSection',
  'noticeboardSection',
  'bulletinFoldSection',
  'yearsBandSection',
  'gospelColumnSection',
  'stageTabsSection',
  'sermonShelfSection',
  'notesLedgerSection',
  'christmasCardsSection',
  'wideningHeroSection',
  'inviteMakerSection',
  'inviteWelcomeSection',
]);

/** True when this row is the page's head: the banner, or a porch block that comes first. */
export const isPageHead = (type: string | undefined, index: number): boolean =>
  type === 'heroSection' || (index === 0 && !!type && PAGE_OPENERS.has(type));

/** Blocks whose typed body can hold H2s, drawn by the shared PortableText renderer. */
const BODY_TYPES = new Set(['richTextSection', 'imageTextSection']);

/** The H2s of one typed body, with the ids PortableText.tsx gives them. */
function bodyH2s(body: unknown): { id: string; text: string }[] {
  if (!Array.isArray(body)) return [];
  const counts = new Map<string, number>();
  const out: { id: string; text: string }[] = [];
  for (const b of body as { _type?: string; style?: string; children?: { text?: string }[] }[]) {
    if (b?._type !== 'block' || !['h2', 'h3', 'h4'].includes(b.style ?? '')) continue;
    const text = (b.children ?? [])
      .map((c) => c?.text ?? '')
      .join('')
      .trim();
    if (!text) continue;
    const base = slugify(text);
    const n = (counts.get(base) ?? 0) + 1;
    counts.set(base, n);
    if (b.style === 'h2') out.push({ id: n === 1 ? base : `${base}-${n}`, text });
  }
  return out;
}

const clean = (v: unknown): string =>
  typeof v === 'string' ? splitStega(v).cleaned.replace(/\s+/g, ' ').trim() : '';

/** The id of a stone-icon card's title when the card is one of the page's H2s. */
export function cardHeadingId(title: string): string {
  return slugify(clean(title));
}

/**
 * The id of one row of What we believe's beliefs list. When the list has no heading of its own the
 * titles are the page's H2s and take the plain slug (like the stone-icon cards); under a heading
 * they are H3s and take a `belief-` prefix, so a belief called "Baptism" never collides with the
 * page's Baptism section (#baptism).
 */
export function beliefHeadingId(title: string, isH3: boolean): string {
  const slug = cardHeadingId(title);
  return slug && isH3 ? `belief-${slug}` : slug;
}

/**
 * Ids other parts of a page already use (forms, the Plan your visit walk, the first FAQ's
 * #questions, the signup anchor): a section heading never takes one of them.
 */
export const PAGE_IDS = [
  'walk',
  'write',
  'timeline',
  'source',
  'questions',
  'phone',
  'name',
  'message',
  'location',
  'email',
  'filter',
  'dialog',
  'signup',
  'first-sunday',
  'service-area',
  'sermons-podcast',
  'budget',
];

/**
 * Readable heading ids for a page's sections (copy-link headings, 2026-12-13): "Our history" on
 * /about/ is /about/#our-history, worked out at build time from the heading (rule 13) by the
 * starter's sectionAnchors() (section-anchors.ts, card 158), with Auburn's key-pinned names
 * (church-anchors.ts) winning. Stega is stripped first, so the preview gets the live ids. The
 * opening banner (the H1) and hidden rows keep their numbered id; so does a section with no
 * heading. The card and body H2 ids on the page, and PAGE_IDS, are never taken.
 */
export function sectionIds(
  rows: (Row & { hidden?: boolean })[],
  overrides: Readonly<Record<string, string>>,
): string[] {
  const reserved = new Set<string>(PAGE_IDS);
  for (const row of rows) {
    const block = row.block as { _type: string; [key: string]: unknown };
    const headed = !!(clean(block.heading) || clean(block.headline));
    if (block._type === 'iconCardsSection' && !headed && Array.isArray(block.cards)) {
      for (const c of block.cards as { title?: unknown }[])
        reserved.add(cardHeadingId(String(c?.title ?? '')));
    }
    if (block._type === 'beliefsSection' && Array.isArray(block.beliefs)) {
      for (const b of block.beliefs as { title?: unknown }[])
        reserved.add(beliefHeadingId(String(b?.title ?? ''), headed));
    }
    if (BODY_TYPES.has(block._type)) for (const h of bodyH2s(block.body)) reserved.add(h.id);
  }
  reserved.delete('');
  return sectionAnchors(
    rows.map((row, n) => {
      const block = row.block as { _type: string; _key?: string; [key: string]: unknown };
      const named = !isPageHead(block._type, n) && !row.hidden;
      return {
        key: named ? block._key : undefined,
        heading: named ? clean(block.heading) || clean(block.headline) || undefined : undefined,
        fallback: row.headingId,
      };
    }),
    { overrides, reserved },
  );
}

/** Every H2 the page's sections draw, in page order, with the id it carries. */
export function pageIndex(rows: Row[]): IndexEntry[] {
  const out: IndexEntry[] = [];
  const seen = new Set<string>();
  const push = (id: string, text: string, eyebrow?: string) => {
    if (!id || !text || seen.has(id)) return;
    seen.add(id);
    out.push({ id, text, short: chipLabel(text, eyebrow) });
  };
  for (const [n, row] of rows.entries()) {
    const block = row.block as { _type: string; [key: string]: unknown };
    const headingId = row.headingId;
    if (NOT_INDEXED.has(block._type) || isPageHead(block._type, n)) continue;
    const heading = clean(block.heading) || clean(block.headline);
    if (heading) push(headingId, heading, clean(block.eyebrow));
    if (block._type === 'iconCardsSection' && !heading && Array.isArray(block.cards)) {
      for (const card of block.cards as { title?: unknown }[]) {
        const title = clean(card?.title);
        if (title) push(cardHeadingId(title), title);
      }
    }
    if (block._type === 'beliefsSection' && !heading && Array.isArray(block.beliefs)) {
      for (const b of block.beliefs as { title?: unknown }[]) {
        const title = clean(b?.title);
        if (title) push(beliefHeadingId(title, false), title);
      }
    }
    if (BODY_TYPES.has(block._type)) {
      for (const h of bodyH2s(block.body)) push(h.id, clean(h.text));
    }
  }
  return out;
}

/** True when the page has enough H2s for the index. */
export const showsIndex = (entries: IndexEntry[]): boolean => entries.length >= INDEX_MIN;
