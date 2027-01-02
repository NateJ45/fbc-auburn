// Safe to edit by hand
// scaffold-file: porch-pages
// =============================================================================
// details-blocks - the pure logic behind six page blocks scouted from Details (2026-12-14)
// =============================================================================
//   photoGrowSection     a small photo between two lines that opens to the full width
//   travelTimeSection    "From Hamilton: 12 min" cards, each a link to directions
//   stackedCardsSection  ministry cards that stack as the page scrolls
//   pewNotesSection      a tilted photo over a quote card, one voice at a time
//   circleGallerySection a strip of photos that tilts along an arc as it scrolls
//   contactPanelSection  a button that slides a contact form in from the side
//
// Nothing here makes up a fact. Every minute, quote, name and photo is typed by the church; a row
// missing what it needs is left out, and a block with nothing to draw draws nothing at all
// (withoutEmptyDetails, used by SectionRenderer before the cadence runs, so it leaves no rule and
// no gap). The drive times in particular are the church's to confirm.
// =============================================================================

import { plain } from './church-facts.ts';
import { findService, spineTime, type SpineService } from './porch.ts';
import { drawableStories } from './member-stories.ts';

export const GROW_LINE_MAX = 80;
export const TRAVEL_MAX = 6;
export const TRAVEL_PLACE_MAX = 40;
export const TRAVEL_MINUTES_MAX = 240;
export const STACK_MAX = 8;
export const STACK_TITLE_MAX = 60;
export const STACK_TEXT_MAX = 280;
export const GALLERY_MAX = 16;
export const PANEL_BUTTON_MAX = 30;
export const PANEL_BUTTON_DEFAULT = 'Get in touch';

export type TravelMode = 'drive' | 'walk';
export const TRAVEL_MODES: { title: string; value: TravelMode }[] = [
  { title: 'By car (min drive)', value: 'drive' },
  { title: 'On foot (min walk)', value: 'walk' },
];

interface RawImage {
  asset?: unknown;
  alt?: string | null;
}
const hasPhoto = (i: RawImage | null | undefined): boolean => Boolean(i && i.asset);

// ── Travel times ────────────────────────────────────────────────────────────

export interface RawTravelStop {
  _key?: string;
  place?: string | null;
  minutes?: number | null;
  mode?: string | null;
}

/** The words after the number: "min drive" or "min walk". An unset or unknown mode is a drive. */
export function travelUnit(mode?: string | null): string {
  return mode === 'walk' ? 'min walk' : 'min drive';
}

/** The stops that can be drawn: a place and a whole number of minutes from 1 to 240. At most six. */
export function drawableStops<T extends RawTravelStop>(items: unknown): T[] {
  if (!Array.isArray(items)) return [];
  return (items as T[])
    .filter((s) => {
      if (!s || plain(s.place) === '') return false;
      const m = s.minutes;
      return typeof m === 'number' && Number.isFinite(m) && m >= 1 && m <= TRAVEL_MINUTES_MAX;
    })
    .slice(0, TRAVEL_MAX);
}

/**
 * Where a card goes: the map's own directions page from the visitor's starting place to the church,
 * worked out here from the typed place and the church's address (rule 13), never typed. With no
 * church address there is no link, and the card is plain text.
 */
export function directionsUrl(
  place: string,
  churchAddress: string,
  mode?: string | null,
): string | null {
  const from = plain(place);
  const to = plain(churchAddress);
  if (!from || !to) return null;
  const q = new URLSearchParams({
    api: '1',
    origin: from,
    destination: to,
    travelmode: mode === 'walk' ? 'walking' : 'driving',
  });
  return `https://www.google.com/maps/dir/?${q}`;
}

// ── Notes from the pew ──────────────────────────────────────────────────────

/** The notes that can be drawn: words and a first name, as "Why I stayed" (member-stories.ts). */
export const drawableNotes = drawableStories;

// ── Stacked cards ───────────────────────────────────────────────────────────

export interface RawStackCard {
  _key?: string;
  title?: string | null;
  text?: string | null;
  image?: RawImage | null;
}

/** The cards that can be drawn: a title. At most eight. */
export function drawableCards<T extends RawStackCard>(items: unknown): T[] {
  if (!Array.isArray(items)) return [];
  return (items as T[]).filter((c) => c && plain(c.title) !== '').slice(0, STACK_MAX);
}

// ── The circular gallery ────────────────────────────────────────────────────

/** The photos that can be drawn: each has a picture. At most sixteen. */
export function drawablePhotos<T extends RawImage>(items: unknown): T[] {
  if (!Array.isArray(items)) return [];
  return (items as T[]).filter(hasPhoto).slice(0, GALLERY_MAX);
}

// ── The slide-over contact panel ────────────────────────────────────────────

/** The opener's words: the typed label, or "Get in touch". */
export function panelButtonLabel(label?: string | null): string {
  return plain(label) || PANEL_BUTTON_DEFAULT;
}

// ── Empty blocks draw nothing, so the page's rhythm skips them ───────────────

/** True when the block has nothing it can draw. Blocks of other kinds are never empty here. */
export function drawsNothing(block: { _type?: string; [k: string]: unknown } | null): boolean {
  if (!block) return false;
  switch (block._type) {
    case 'photoGrowSection':
      return !hasPhoto(block.image as RawImage | null);
    case 'travelTimeSection':
      return drawableStops(block.items).length === 0;
    case 'stackedCardsSection':
      return drawableCards(block.cards).length === 0;
    case 'pewNotesSection':
      return drawableNotes(block.items).length === 0;
    case 'circleGallerySection':
      return drawablePhotos(block.images).length === 0;
    case 'contactPanelSection':
      return !block.form;
    case 'visitAnswersSection':
      return visitAnswerRows(block as Parameters<typeof visitAnswerRows>[0]).length === 0;
    case 'childrenTimesSection':
      return !Array.isArray(block.rows) || !block.rows.some((r) => plain(r?.title) !== '');
    default:
      return false;
  }
}

// ── Children, by time of day ────────────────────────────────────────────────

export const CHILD_TIMES_MAX = 6;
export type ChildFloor = 'up' | 'down';
export const CHILD_FLOORS: { title: string; value: ChildFloor }[] = [
  { title: 'Upstairs, in the sanctuary', value: 'up' },
  { title: 'Downstairs, on the lower level', value: 'down' },
];
/** The gatherings a row can take its time from: the keys in Church facts > Service times. */
export const CHILD_GATHERINGS = [
  { title: 'Life Groups (Sunday School)', value: 'sunday-school' },
  { title: 'Worship', value: 'worship' },
  { title: 'Wednesday dinner', value: 'youth' },
  { title: 'Wednesday Bible study', value: 'wednesday' },
] as const;

export interface RawChildTime {
  _key?: string;
  gathering?: string | null;
  when?: string | null;
  title?: string | null;
  floor?: string | null;
  where?: string | null;
  who?: string | null;
  body?: string | null;
  linkLabel?: string | null;
  linkHref?: string | null;
}
export interface ChildTime {
  key: string;
  /** "9:45", or the typed words ("After worship"). Empty when the row has neither. */
  clock: string;
  title: string;
  /** Which floor the drawing lights, or null when the church has not said. */
  floor: ChildFloor | null;
  night: boolean;
  where: string;
  who: string;
  body: string;
  /** Something to press under the words (a ride on the van); null unless both halves are typed. */
  link: { label: string; href: string } | null;
  confirmed: boolean;
}
export interface ChildDay {
  /** "Sunday morning", "Wednesday night". Empty when no row above has a gathering. */
  name: string;
  times: ChildTime[];
}

/**
 * The rows of "Where your kids will be", under the day they belong to. A row's time comes from
 * Church facts when it is one of the weekly gatherings; any other row ("After worship") belongs to
 * the day of the row above it. A row with no title is left out.
 */
export function childrenDays(
  rows: RawChildTime[] | null | undefined,
  services: (SpineService & { day: string })[],
): ChildDay[] {
  const days: (ChildDay & { day: string; night: boolean })[] = [];
  for (const [i, r] of (rows ?? []).slice(0, CHILD_TIMES_MAX).entries()) {
    const title = plain(r?.title);
    if (!title) continue;
    const service = r.gathering
      ? (findService(services, r.gathering) as (SpineService & { day: string }) | null)
      : null;
    const above = days.at(-1);
    const night = service ? service.minutes >= 17 * 60 : (above?.night ?? false);
    const day = service?.day ?? above?.day ?? '';
    const part = night ? 'night' : service && service.minutes >= 12 * 60 ? 'afternoon' : 'morning';
    if (!above || above.day !== day || above.night !== night) {
      const name = day ? `${day[0].toUpperCase()}${day.slice(1)} ${part}` : '';
      days.push({ day, night, name, times: [] });
    }
    const label = plain(r.linkLabel);
    const href = plain(r.linkHref);
    days.at(-1)!.times.push({
      key: r._key || `time${i}`,
      clock: service ? spineTime(service.minutes) : plain(r.when),
      title,
      floor: r.floor === 'up' || r.floor === 'down' ? r.floor : null,
      night,
      where: plain(r.where),
      who: plain(r.who),
      body: plain(r.body),
      link: label && href ? { label, href } : null,
      confirmed: service ? service.confirmed : true,
    });
  }
  return days.map(({ name, times }) => ({ name, times }));
}

export interface WeekRoom {
  /** What the room is drawn as: a class, a pew under the cross, or a table. */
  room: 'class' | 'worship' | 'table';
  day: string;
  clock: string;
  name: string;
  confirmed: boolean;
}

/**
 * The rooms of the opened-up church (ChurchRooms.astro): each Sunday gathering and the first one of
 * a weeknight, in order, three at most. A name drops its brackets ("Life Groups (Sunday School for
 * all ages)" is "Life Groups"), which would not fit under a room.
 */
export function weekRooms(services: (SpineService & { day: string })[]): WeekRoom[] {
  const week = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const sorted = [...services].sort(
    (a, b) => week.indexOf(a.day) - week.indexOf(b.day) || a.minutes - b.minutes,
  );
  return sorted
    .filter((s, i) => s.day === 'sunday' || sorted.findIndex((o) => o.day === s.day) === i)
    .slice(0, 3)
    .map((s) => ({
      room: /worship/i.test(`${s.key} ${s.label}`)
        ? 'worship'
        : s.day === 'sunday'
          ? 'class'
          : 'table',
      day: `${s.day[0].toUpperCase()}${s.day.slice(1)}`,
      clock: spineTime(s.minutes),
      name: plain(s.label.replace(/\s*\([^)]*\)/g, '')),
      confirmed: s.confirmed,
    }));
}

export const ANSWERS_MAX = 8;
export const ANSWER_QUESTION_MAX = 40;
export const ANSWER_MAX = 60;
export const ANSWER_DETAIL_MAX = 200;

export interface VisitAnswer {
  question: string;
  answer: string;
  detail: string;
  /** The row drawn from Church facts: the block adds Directions and any changed Sunday to it. */
  when?: boolean;
}

/**
 * The rows "What to know before Sunday" draws: the typed ones with both a question and an answer,
 * and, unless it is switched off, "When is it?" from Church facts as the second row (the first is
 * the one a family looks for). No typed rows, no block: the times alone are in every footer.
 */
export function visitAnswerRows(
  block: {
    rows?: { question?: string | null; answer?: string | null; detail?: string | null }[] | null;
    showTimes?: boolean | null;
  },
  facts: { times: string; place: string; length?: string } = { times: '', place: '' },
): VisitAnswer[] {
  const rows: VisitAnswer[] = (block.rows ?? [])
    .map((r) => ({
      question: plain(r.question),
      answer: plain(r.answer),
      detail: plain(r.detail),
    }))
    .filter((r) => r.question && r.answer)
    .slice(0, ANSWERS_MAX);
  if (rows.length && block.showTimes !== false && facts.times) {
    rows.splice(1, 0, {
      question: 'When is it?',
      answer: facts.times,
      detail: [
        facts.place && `Every Sunday morning at ${facts.place}.`,
        facts.length && `Worship is ${facts.length}.`,
      ]
        .filter(Boolean)
        .join(' '),
      when: true,
    });
  }
  return rows;
}

/** Drop every empty block of these kinds, leaving the rest as they were. */
export function withoutEmptyDetails<T extends { _type?: string }>(sections: T[]): T[] {
  return sections.filter((s) => !drawsNothing(s as { _type?: string }));
}

/** The most towns the Map and directions block takes (one row of buttons on a phone is three). */
export const WAYS_MAX = 6;

/** The town on the drawn map an editor means by "Hamilton", "from Hamilton" or "Hamilton (south)". */
export function mapTown(from: string, towns: string[]): string | undefined {
  const words = from.toLowerCase().split(/[^a-z]+/);
  return towns.find((t) => words.includes(t));
}

/**
 * The turns of one way in (the Map and directions block): a line each. One long line is cut at its
 * sentences, so directions pasted as a paragraph still read as steps. "3.5 miles" is not an end.
 */
export function waySteps(text: string | null | undefined): string[] {
  const lines = (text ?? '')
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);
  return lines.length === 1 ? lines[0].split(/(?<=[.!?])\s+/) : lines;
}
