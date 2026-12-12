// Safe to edit by hand
// =============================================================================
// The "This Sunday" board: what is ready for the coming Sunday (2026-12-12)
// =============================================================================
// Pure: no Sanity client, no clock (callers pass `now`). The Studio tool
// (src/sanity/sunday/SundayTool.tsx) reads the documents and hands them here;
// everything the board says is WORKED OUT from them (rule 13): a row is done
// because the document exists and is published, never because someone ticked a
// box. Tests: sunday-board.test.ts.
//
// A row is one of:
//   done   it is set and published
//   draft  it exists but is not on the website yet (or is missing a part)
//   todo   it is needed and nothing is there
//   none   it is optional and nothing is there (a calm "nothing to do")
//
// Required rows: the sermon, the bulletin, the live stream link. Optional rows:
// notices, events this week, a different Sunday's times.
// =============================================================================
import {
  andList,
  resolveChurchFacts,
  thisSunday,
  weekdayOf,
  addDays as addChurchDays,
  type ChurchFacts,
  type RawChurchFacts,
  type ThisSunday,
} from './church-facts.ts';
import { churchClock, occurrences, type Occurrence } from './church-calendar.ts';
import { toCalendarEvents, type SanityEventDoc } from './sanity-events.ts';

// ── Documents as the board reads them ───────────────────────────────────────

export interface BoardDoc {
  _id: string;
  _type: string;
  /** "Publish automatically at": a draft with this in the future is left to publish itself. */
  publishAt?: string | null;
}

export interface SermonRead extends BoardDoc {
  title?: string | null;
  date?: string | null;
  passage?: string | null;
  slug?: string | null;
  videoUrl?: string | null;
}

export interface BulletinRead extends BoardDoc {
  title?: string | null;
  category?: string | null;
  date?: string | null;
  hasFile?: boolean | null;
}

export interface NoticeRead extends BoardDoc {
  internalTitle?: string | null;
  message?: string | null;
  enabled?: boolean | null;
  startDate?: string | null;
  endDate?: string | null;
}

export interface EventRead extends BoardDoc, SanityEventDoc {}

export interface SettingsRead extends RawChurchFacts, BoardDoc {}

export interface BoardData {
  /** Site settings: the published copy and, when there is one, its draft. */
  settings: SettingsRead[];
  sermons: SermonRead[];
  bulletins: BulletinRead[];
  notices: NoticeRead[];
  events: EventRead[];
}

// ── Draft and published copies ──────────────────────────────────────────────

export const isDraftId = (id: string) => id.startsWith('drafts.');
export const publishedIdOf = (id: string) => (isDraftId(id) ? id.slice('drafts.'.length) : id);
export const draftIdOf = (id: string) => (isDraftId(id) ? id : `drafts.${id}`);

/** One document with both of its copies. `current` is what the editor sees: the draft, else the published. */
export interface Version<T extends BoardDoc> {
  /** The published id (no "drafts."). */
  id: string;
  current: T;
  draft: T | null;
  published: T | null;
}

export function versionsOf<T extends BoardDoc>(docs: T[]): Version<T>[] {
  const byId = new Map<string, Version<T>>();
  for (const d of docs) {
    const id = publishedIdOf(d._id);
    const v = byId.get(id) ?? { id, current: d, draft: null, published: null };
    if (isDraftId(d._id)) v.draft = d;
    else v.published = d;
    v.current = v.draft ?? v.published ?? d;
    byId.set(id, v);
  }
  return [...byId.values()];
}

// ── What each row says ──────────────────────────────────────────────────────

export type RowKey = 'sermon' | 'bulletin' | 'notices' | 'events' | 'times' | 'live';
export type RowState = 'done' | 'draft' | 'todo' | 'none';

export interface Row {
  key: RowKey;
  state: RowState;
  /** The row's one-line answer: "Sermon is ready". */
  headline: string;
  /** A sentence of detail: the title, the passage, what is missing. */
  detail: string;
  optional: boolean;
  /** The document the row is about (its published id and type), when there is one to open. */
  open?: { id: string; type: string };
}

const has = (s?: string | null) => !!s && s.trim() !== '';
const sayList = (items: string[], max = 3) =>
  items.length > max
    ? `${items.slice(0, max).join(', ')} and ${items.length - max} more`
    : andList(items);

/** Is a "publish at" time still ahead? Then the draft will publish itself. */
export const isScheduled = (d: BoardDoc, now: Date): boolean =>
  !!d.publishAt && Date.parse(d.publishAt) > now.getTime();

export function sermonRow(sermons: Version<SermonRead>[]): Row {
  const base = { key: 'sermon', optional: false } as const;
  if (sermons.length === 0)
    return {
      ...base,
      state: 'todo',
      headline: 'No sermon yet',
      detail: 'Add the title and passage when you know them. The video comes after the service.',
    };
  // The one furthest along: a published, complete one first.
  const ranked = [...sermons].sort((a, b) => rank(b) - rank(a));
  const v = ranked[0];
  const s = v.current;
  const open = { id: v.id, type: 'sermon' };
  const name = has(s.title) ? `"${s.title!.trim()}"` : 'An untitled sermon';
  if (!v.published)
    return {
      ...base,
      state: 'draft',
      open,
      headline: 'Sermon saved, not published',
      detail: `${name}${has(s.passage) ? `, ${s.passage!.trim()}` : ''}. It is not on the website yet.`,
    };
  if (!has(s.title) || !has(s.passage))
    return {
      ...base,
      state: 'draft',
      open,
      headline: 'Sermon is missing its passage',
      detail: `${name} is on the website without ${has(s.passage) ? 'a title' : 'a Bible passage'}.`,
    };
  return {
    ...base,
    state: 'done',
    open,
    headline: 'Sermon is ready',
    detail: `${name}, ${s.passage!.trim()}${v.draft ? '. It has changes not published yet.' : '.'}`,
  };
}

function rank(v: Version<SermonRead>): number {
  const s = v.current;
  return (v.published ? 4 : 0) + (has(s.title) ? 1 : 0) + (has(s.passage) ? 2 : 0);
}

export function bulletinRow(bulletins: Version<BulletinRead>[]): Row {
  const base = { key: 'bulletin', optional: false } as const;
  if (bulletins.length === 0)
    return {
      ...base,
      state: 'todo',
      headline: 'No bulletin yet',
      detail: 'Upload the PDF and publish it. The Bulletin page shows the newest one.',
    };
  const v = [...bulletins].sort((a, b) => Number(!!b.published) - Number(!!a.published))[0];
  const b = v.current;
  const open = { id: v.id, type: 'download' };
  const name = has(b.title) ? `"${b.title!.trim()}"` : 'The bulletin';
  if (!b.hasFile)
    return {
      ...base,
      state: 'draft',
      open,
      headline: 'Bulletin has no file yet',
      detail: `${name} is started. Upload the PDF to finish it.`,
    };
  if (!v.published)
    return {
      ...base,
      state: 'draft',
      open,
      headline: 'Bulletin saved, not published',
      detail: `${name} is ready to publish.`,
    };
  return {
    ...base,
    state: 'done',
    open,
    headline: 'Bulletin is up',
    detail: `${name}${v.draft ? ', with changes not published yet.' : '.'}`,
  };
}

/** Is this notice showing on `date` (a church day)? Dates are read on the church's calendar. */
export function noticeActiveOn(n: NoticeRead, date: string): boolean {
  if (n.enabled === false) return false;
  if (!has(n.message)) return false;
  const day = (iso?: string | null) => (iso ? churchClock(new Date(iso)).date : null);
  const start = day(n.startDate);
  const end = day(n.endDate);
  return (!start || start <= date) && (!end || end >= date);
}

export function noticesRow(notices: Version<NoticeRead>[], date: string): Row {
  const base = { key: 'notices', optional: true } as const;
  const active = notices.filter((v) => noticeActiveOn(v.current, date));
  if (active.length === 0)
    return {
      ...base,
      state: 'none',
      headline: 'No notices up',
      detail:
        'Nothing is showing across the top of the site that Sunday. Add one if people need to know something.',
    };
  const names = active.map((v) => `"${v.current.message!.trim()}"`);
  const unpublished = active.filter((v) => !v.published).length;
  const count = active.length === 1 ? 'One notice' : `${active.length} notices`;
  if (unpublished > 0)
    return {
      ...base,
      state: 'draft',
      headline: `${count}, ${unpublished === active.length ? 'not published' : `${unpublished} not published`}`,
      detail: sayList(names, 2),
    };
  return { ...base, state: 'done', headline: `${count} showing`, detail: sayList(names, 2) };
}

/** What is on the calendar from `today` through `sunday`, repeats worked out. */
export function eventsThisWeek(
  events: Version<EventRead>[],
  today: string,
  sunday: string,
): { versions: Version<EventRead>[]; dates: Occurrence[] } {
  const usable = events.filter((v) => has(v.current.title) && has(v.current.start));
  const dates = occurrences(toCalendarEvents(usable.map((v) => v.current)), today, sunday);
  const ids = new Set(dates.map((o) => o.uid));
  return { versions: usable.filter((v) => ids.has(`event-${v.current._id}`)), dates };
}

export function eventsRow(dates: Occurrence[], versions: Version<EventRead>[]): Row {
  const base = { key: 'events', optional: true } as const;
  if (dates.length === 0)
    return {
      ...base,
      state: 'none',
      headline: 'Nothing on the calendar this week',
      detail: 'Add an event if something is happening before Sunday.',
    };
  const titles = [...new Set(dates.map((o) => o.title))];
  const count = titles.length === 1 ? 'One event' : `${titles.length} events`;
  const unpublished = versions.filter((v) => !v.published).length;
  if (unpublished > 0)
    return {
      ...base,
      state: 'draft',
      headline: `${count} this week, ${unpublished === versions.length ? 'not published' : `${unpublished} not published`}`,
      detail: sayList(titles, 3),
    };
  return { ...base, state: 'done', headline: `${count} this week`, detail: sayList(titles, 3) };
}

export function timesRow(sunday: ThisSunday): Row {
  const base = { key: 'times', optional: true } as const;
  if (sunday.changed)
    return {
      ...base,
      state: 'done',
      headline: 'A different Sunday is set',
      detail: sunday.change || 'The times are changed for this Sunday.',
    };
  return {
    ...base,
    state: 'none',
    headline: 'The usual times',
    detail: 'Nothing to change. Add a different time if this Sunday is special, like a snow day.',
  };
}

export function liveRow(facts: ChurchFacts): Row {
  const base = { key: 'live', optional: false } as const;
  if (facts.liveUrl)
    return {
      ...base,
      state: 'done',
      headline: 'People can watch live',
      detail: facts.liveVia
        ? `The Watch live link goes to ${facts.liveVia}.`
        : 'The Watch live link is set.',
    };
  return {
    ...base,
    state: 'todo',
    headline: 'No live stream link yet',
    detail: 'Add the live stream link, or the YouTube channel, so people can watch from home.',
  };
}

// ── Drafts that can be published together ───────────────────────────────────

export interface DraftItem {
  /** The published id. */
  id: string;
  type: string;
  /** "Sermon", "Bulletin", "Notice", "Event", "Church facts". */
  kind: string;
  /** What the editor calls it. */
  name: string;
  /** What is wrong with the draft, in words; empty when it can be published. */
  problems: string[];
  /** A "publish at" time still ahead: it will publish itself. */
  scheduled: boolean;
  /** The published copy's public address differs from the draft's: publish it from its own page so a redirect is filed. */
  addressChanged: boolean;
  /** True for a draft that carries other, unrelated changes too (Church facts). */
  wide: boolean;
}

const KIND: Record<string, string> = {
  sermon: 'Sermon',
  download: 'Bulletin',
  announcement: 'Notice',
  event: 'Event',
  siteSettings: 'Church facts',
};

/** What a draft still needs before it can be published, as phrases ("a title"). */
export function draftNeeds(type: string, doc: Record<string, unknown>): string[] {
  const missing = (...fields: [string, string][]) =>
    fields.filter(([f]) => !has(doc[f] as string | undefined)).map(([, words]) => words);
  const slugOf = () =>
    has(doc.slug as { current?: string } | string | undefined as string) ||
    has((doc.slug as { current?: string } | undefined)?.current);
  switch (type) {
    case 'sermon':
      return [
        ...missing(['title', 'a title'], ['date', 'a date']),
        ...(slugOf() ? [] : ['a web address ending (press Generate)']),
      ];
    case 'download':
      return [
        ...missing(['title', 'a title'], ['category', 'a kind'], ['date', 'a date']),
        ...(doc.hasFile ? [] : ['the file']),
      ];
    case 'announcement':
      return missing(['internalTitle', 'an internal name'], ['message', 'the message']);
    case 'event':
      return [
        ...missing(['title', 'a name'], ['start', 'a start time']),
        ...(slugOf() ? [] : ['a web address ending']),
      ];
    default:
      return [];
  }
}

/** Maps a type and a document (with `slug.current`) to its public path, or null (pathForDoc in src/sanity/urls.ts). */
export type PathFor = (type: string, doc: unknown) => string | null;

/**
 * Has the web address of an already-published document changed in its draft? Sanity's own Publish
 * files a redirect for that (slugRedirect.tsx); a bulk publish cannot, so the board leaves it to the
 * document's own page. Slugs here are plain strings, as the board reads them.
 */
export function addressChanged(
  type: string,
  published: BoardDoc | null,
  draft: BoardDoc | null,
  pathFor?: PathFor,
): boolean {
  if (!pathFor || !published || !draft) return false;
  const wrap = (d: BoardDoc) => {
    const slug = (d as { slug?: unknown }).slug;
    return typeof slug === 'string' ? { ...d, slug: { current: slug } } : d;
  };
  const was = pathFor(type, wrap(published));
  const now = pathFor(type, wrap(draft));
  return !!was && !!now && was !== now;
}

function itemOf<T extends BoardDoc>(
  v: Version<T>,
  name: string,
  now: Date,
  pathFor?: PathFor,
): DraftItem | null {
  if (!v.draft) return null;
  const type = v.draft._type;
  const needs = draftNeeds(type, v.draft as unknown as Record<string, unknown>);
  return {
    id: v.id,
    type,
    kind: KIND[type] ?? type,
    name,
    problems: needs,
    scheduled: isScheduled(v.draft, now),
    addressChanged: addressChanged(type, v.published, v.draft, pathFor),
    wide: type === 'siteSettings',
  };
}

const nameOr = (s: string | null | undefined, fallback: string) => (has(s) ? s!.trim() : fallback);

// ── The whole board ─────────────────────────────────────────────────────────

export interface GatheringLine {
  time: string;
  label: string;
  /** "was 11:00 am", "extra service" or "". */
  note: string;
}

export interface Board {
  sunday: ThisSunday | null;
  /** The Sunday's date (YYYY-MM-DD): the coming one even when no Sunday gathering is set. */
  date: string;
  /** The day after which a bulletin is "for" this Sunday: the six days before it. */
  bulletinFrom: string;
  gatherings: GatheringLine[];
  rows: Row[];
  /** Everything the rows are about that is still a draft, in row order. */
  drafts: DraftItem[];
  /** Required rows not done. */
  left: number;
  facts: ChurchFacts;
}

/** The raw settings the board reads: the draft when there is one, else the published copy. */
export function currentSettings(settings: SettingsRead[]): SettingsRead | null {
  return versionsOf(settings)[0]?.current ?? null;
}

export function buildBoard(data: BoardData, now: Date, pathFor?: PathFor): Board {
  const facts = resolveChurchFacts(currentSettings(data.settings));
  const sunday = thisSunday(facts, now);
  const today = churchClock(now).date;
  // With no Sunday gathering set there is no "this Sunday"; the board still names the next one.
  const date = sunday?.date ?? addChurchDays(today, (7 - weekdayOf(today)) % 7);
  const bulletinFrom = addChurchDays(date, -6);

  const sermons = versionsOf(data.sermons.filter((s) => s.date === date));
  const bulletins = versionsOf(
    data.bulletins.filter(
      (b) => b.category === 'bulletin' && !!b.date && b.date >= bulletinFrom && b.date <= date,
    ),
  );
  const noticeVersions = versionsOf(data.notices).filter((v) => noticeActiveOn(v.current, date));
  const week = eventsThisWeek(versionsOf(data.events), today, date);

  const rows: Row[] = [
    sermonRow(sermons),
    bulletinRow(bulletins),
    noticesRow(noticeVersions, date),
    eventsRow(week.dates, week.versions),
    sunday
      ? timesRow(sunday)
      : {
          key: 'times',
          state: 'none',
          optional: true,
          headline: 'No Sunday gathering is set',
          detail: 'Add the Sunday times in Church facts.',
        },
    liveRow(facts),
  ];

  const drafts: DraftItem[] = [
    ...sermons.map((v) => itemOf(v, nameOr(v.current.title, 'Untitled sermon'), now, pathFor)),
    ...bulletins.map((v) => itemOf(v, nameOr(v.current.title, 'Bulletin'), now, pathFor)),
    ...noticeVersions.map((v) => itemOf(v, nameOr(v.current.message, 'Notice'), now, pathFor)),
    ...week.versions.map((v) => itemOf(v, nameOr(v.current.title, 'Event'), now, pathFor)),
    ...versionsOf(data.settings).map((v) => itemOf(v, 'Church facts', now, pathFor)),
  ].filter((d): d is DraftItem => d !== null);

  return {
    sunday,
    date,
    bulletinFrom,
    gatherings: sunday ? gatheringLines(sunday) : [],
    rows,
    drafts,
    left: rows.filter((r) => !r.optional && r.state !== 'done').length,
    facts,
  };
}

/** The Sunday's gatherings as short lines: "9:45 am", "Sunday School". */
export function gatheringLines(sunday: ThisSunday): GatheringLine[] {
  return sunday.services.map((s) => ({
    time: s.timeLabel,
    label: s.label || 'Gathering',
    note: s.extra ? 'extra service' : s.movedFrom ? `was ${s.movedFrom}` : '',
  }));
}

/** "Sunday, December 13" for the header, with "Today" when it is. */
export const sundayTitle = (s: ThisSunday): string =>
  s.isToday ? `Today, ${s.dateLabel}` : s.dateLabel;
