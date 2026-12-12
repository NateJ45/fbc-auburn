// Foundation, edit with care
// =============================================================================
// The Studio's Calendar tool, the pure half (FBC Auburn, 2026-12-12)
// =============================================================================
// One month grid of everything dated: events (repeats included), sermons,
// notices, pages set to publish by themselves, and "A different Sunday"
// changes. The React tool is src/sanity/calendar/CalendarTool.tsx; everything
// it decides lives here, free of React and Sanity imports, so
// src/lib/studio-calendar.test.ts checks it in bare Node.
//
// All days are "YYYY-MM-DD" on the church's calendar (America/New_York), and
// times are the church's wall clock, never the browser's. Weeks start on Sunday.
// docs/agent/studio-calendar.md.
// =============================================================================

import {
  addDays,
  churchClock,
  daysBetween,
  occurrences,
  timeLabel,
  weekday,
  CHURCH_TIME_ZONE,
  type CalendarEvent,
  type IsoDay,
} from './church-calendar.ts';
import { comingUp, type ScheduledDoc } from './studio-home.ts';
import { resolveTimeChanges, type RawChurchFacts } from './church-facts.ts';
import type { StudioTarget } from './studio-kit.ts';

// -----------------------------------------------------------------------------
// Kinds
// -----------------------------------------------------------------------------

export type ItemKind = 'event' | 'sermon' | 'notice' | 'publish' | 'change';

/** Legend order, with the plain words for each kind. */
export const KINDS: ReadonlyArray<{ kind: ItemKind; label: string; hint: string }> = [
  { kind: 'event', label: 'Events', hint: 'On the church calendar, repeats included' },
  { kind: 'sermon', label: 'Sermons', hint: 'The day each was preached' },
  { kind: 'notice', label: 'Notices', hint: 'Every day a notice is showing' },
  { kind: 'publish', label: 'Publishing', hint: 'Pages that go live by themselves' },
  {
    kind: 'change',
    label: 'Different Sundays',
    hint: 'A changed time, a cancellation or an extra service',
  },
];

export interface CalendarItem {
  /** Unique within a day. */
  key: string;
  kind: ItemKind;
  day: IsoDay;
  title: string;
  /** "7 pm", "All day", or "" when the kind has no time of day. */
  time: string;
  /** Minutes after midnight for ordering; null sorts first (all day, notices). */
  minutes: number | null;
  /** What opens when it is clicked. */
  target?: StudioTarget;
  /** Called off (a cancelled event or service): drawn struck through. */
  muted?: boolean;
  /** Saved but never published, so it is not on the website yet. */
  unpublished?: boolean;
  /** A notice or all-day event that runs several days: where this day falls in it. */
  span?: 'start' | 'middle' | 'end';
  /** Extra words for the tooltip and the day panel ("Fellowship Hall"). */
  note?: string;
}

// -----------------------------------------------------------------------------
// The month
// -----------------------------------------------------------------------------

export interface YearMonth {
  year: number;
  /** 0 = January. */
  month: number;
}

export interface MonthCell {
  day: IsoDay;
  dayOfMonth: number;
  inMonth: boolean;
  isToday: boolean;
  /** 0 = Sunday. */
  weekday: number;
  items: CalendarItem[];
}

const pad = (n: number) => String(n).padStart(2, '0');
const firstOf = ({ year, month }: YearMonth): IsoDay => `${year}-${pad(month + 1)}-01`;

/** The church's today. */
export const churchToday = (now: Date): IsoDay => churchClock(now).date;

export const monthOf = (day: IsoDay): YearMonth => ({
  year: Number(day.slice(0, 4)),
  month: Number(day.slice(5, 7)) - 1,
});

export function shiftMonth(ym: YearMonth, delta: number): YearMonth {
  const index = ym.year * 12 + ym.month + delta;
  return { year: Math.floor(index / 12), month: ((index % 12) + 12) % 12 };
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/** "December 2026". */
export const monthTitle = (ym: YearMonth): string => `${MONTH_NAMES[ym.month]} ${ym.year}`;

/** The first Sunday on or before the 1st, and the last Saturday on or after the month's end. */
export function gridRange(ym: YearMonth): { from: IsoDay; to: IsoDay } {
  const first = firstOf(ym);
  const lastDay = addDays(firstOf(shiftMonth(ym, 1)), -1);
  return { from: addDays(first, -weekday(first)), to: addDays(lastDay, 6 - weekday(lastDay)) };
}

/** Every day of the month's weeks (4 to 6 rows of 7), Sunday first, with no items yet. */
export function monthGrid(ym: YearMonth, today: IsoDay): MonthCell[] {
  const { from, to } = gridRange(ym);
  const cells: MonthCell[] = [];
  for (let day = from; day <= to; day = addDays(day, 1)) {
    cells.push({
      day,
      dayOfMonth: Number(day.slice(8, 10)),
      inMonth: Number(day.slice(5, 7)) - 1 === ym.month,
      isToday: day === today,
      weekday: weekday(day),
      items: [],
    });
  }
  return cells;
}

/** Items first when they have no time (all day), then by time, then kind, then title. */
const KIND_ORDER: Record<ItemKind, number> = {
  change: 0,
  event: 1,
  sermon: 2,
  notice: 3,
  publish: 4,
};
export const byDayOrder = (a: CalendarItem, b: CalendarItem): number =>
  (a.minutes ?? -1) - (b.minutes ?? -1) ||
  KIND_ORDER[a.kind] - KIND_ORDER[b.kind] ||
  a.title.localeCompare(b.title);

/** Lays items onto the grid's days; items outside the grid are dropped. */
export function placeItems(cells: MonthCell[], items: CalendarItem[]): MonthCell[] {
  const byDay = new Map<IsoDay, CalendarItem[]>();
  for (const item of items) {
    const list = byDay.get(item.day);
    if (list) list.push(item);
    else byDay.set(item.day, [item]);
  }
  return cells.map((c) => ({ ...c, items: (byDay.get(c.day) ?? []).sort(byDayOrder) }));
}

/** The days of the month that have something on, for the phone's agenda list. */
export const agendaDays = (cells: MonthCell[]): MonthCell[] =>
  cells.filter((c) => c.inMonth && c.items.length > 0);

/** "Sunday, December 21". */
export function dayHeading(day: IsoDay): string {
  const d = new Date(
    Date.UTC(Number(day.slice(0, 4)), Number(day.slice(5, 7)) - 1, Number(day.slice(8, 10))),
  );
  return d.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

// -----------------------------------------------------------------------------
// Drafts: one row per document, the draft winning
// -----------------------------------------------------------------------------

const isDraftId = (id: string) => id.startsWith('drafts.');
export const publishedId = (id: string): string =>
  isDraftId(id) ? id.slice('drafts.'.length) : id;

/**
 * One row per document: the draft when there is one (what the pastor is working
 * on), with the published id, and `unpublished` when no published copy exists.
 * Release versions are ignored.
 */
export function pickLatest<T extends { _id: string }>(
  docs: T[] | null | undefined,
): Array<T & { _id: string; unpublished: boolean }> {
  const draft = new Map<string, T>();
  const live = new Map<string, T>();
  for (const d of docs ?? []) {
    if (d._id.startsWith('versions.')) continue;
    (isDraftId(d._id) ? draft : live).set(publishedId(d._id), d);
  }
  const ids = new Set([...draft.keys(), ...live.keys()]);
  return [...ids].sort().map((id) => {
    const doc = (draft.get(id) ?? live.get(id)) as T;
    return { ...doc, _id: id, unpublished: !live.has(id) };
  });
}

// -----------------------------------------------------------------------------
// Items by kind
// -----------------------------------------------------------------------------

/** Events as chips, a weekly one on every week of the range (the site's own `occurrences`). */
export function eventItems(
  events: CalendarEvent[],
  from: IsoDay,
  to: IsoDay,
  unpublishedIds: ReadonlySet<string> = new Set(),
): CalendarItem[] {
  const out: CalendarItem[] = [];
  for (const o of occurrences(events, from, to, { includeCancelled: true })) {
    const id = o.uid.replace(/^event-/, '');
    const days = Math.max(1, o.allDayDays);
    for (let i = 0; i < days; i++) {
      const day = addDays(o.date, i);
      if (day < from || day > to) continue;
      out.push({
        key: `${o.uid}-${o.date}-${i}`,
        kind: 'event',
        day,
        title: o.title,
        time: o.startMinutes === null ? 'All day' : timeLabel(o.startMinutes),
        minutes: o.startMinutes,
        target: { doc: id, type: 'event' },
        muted: o.cancelled,
        unpublished: unpublishedIds.has(id),
        ...(days > 1
          ? {
              span:
                i === 0
                  ? ('start' as const)
                  : i === days - 1
                    ? ('end' as const)
                    : ('middle' as const),
            }
          : {}),
        ...(o.location ? { note: o.location } : {}),
      });
    }
  }
  return out;
}

export interface SermonDoc {
  _id: string;
  title?: string | null;
  date?: string | null;
  unpublished?: boolean;
}

export function sermonItems(docs: SermonDoc[], from: IsoDay, to: IsoDay): CalendarItem[] {
  const out: CalendarItem[] = [];
  for (const d of docs) {
    const day = (d.date ?? '').slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || day < from || day > to) continue;
    out.push({
      key: `sermon-${d._id}`,
      kind: 'sermon',
      day,
      title: d.title?.trim() || 'Untitled sermon',
      time: '',
      minutes: null,
      target: { doc: d._id, type: 'sermon' },
      unpublished: Boolean(d.unpublished),
    });
  }
  return out;
}

export interface NoticeDoc {
  _id: string;
  internalTitle?: string | null;
  message?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  enabled?: boolean | null;
  unpublished?: boolean;
}

const short = (s: string, max = 48) => (s.length > max ? `${s.slice(0, max - 1).trimEnd()}...` : s);

/** What a notice is called in a chip: its own name, else the start of its message. */
export const noticeName = (d: Pick<NoticeDoc, 'internalTitle' | 'message'>): string =>
  short((d.internalTitle ?? '').trim() || (d.message ?? '').trim() || 'Untitled notice');

const dayOfStamp = (stamp?: string | null): IsoDay | null => {
  if (!stamp) return null;
  const at = new Date(stamp);
  return Number.isNaN(at.getTime()) ? null : churchClock(at).date;
};

/**
 * A notice on every day it shows. Start and end: each day between. Only a start: that day.
 * Only an end ("hide after"): that day. A notice switched off is left out, and one with no
 * dates has nothing to place. A run longer than a year is capped, so a typo cannot flood the grid.
 */
export function noticeItems(docs: NoticeDoc[], from: IsoDay, to: IsoDay): CalendarItem[] {
  const out: CalendarItem[] = [];
  for (const d of docs) {
    if (d.enabled === false) continue;
    const start = dayOfStamp(d.startDate);
    const end = dayOfStamp(d.endDate);
    if (!start && !end) continue;
    const first = start ?? (end as IsoDay);
    let last = end ?? first;
    if (last < first) last = first;
    if (daysBetween(first, last) > 366) last = addDays(first, 366);
    const len = daysBetween(first, last) + 1;
    for (let day = first < from ? from : first; day <= last && day <= to; day = addDays(day, 1)) {
      const at = daysBetween(first, day);
      out.push({
        key: `notice-${d._id}-${day}`,
        kind: 'notice',
        day,
        title: noticeName(d),
        time: '',
        minutes: null,
        target: { doc: d._id, type: 'announcement' },
        unpublished: Boolean(d.unpublished),
        ...(len > 1
          ? {
              span:
                at === 0
                  ? ('start' as const)
                  : at === len - 1
                    ? ('end' as const)
                    : ('middle' as const),
            }
          : {}),
        note: start && end ? 'Showing' : start ? 'Starts showing' : 'Last day showing',
      });
    }
  }
  return out;
}

/** Drafts with a publishAt (the Home card's own rule), placed on the church day they go live. */
export function publishItems(
  docs: ScheduledDoc[],
  from: IsoDay,
  to: IsoDay,
  typeTitle: (type: string) => string,
): CalendarItem[] {
  const out: CalendarItem[] = [];
  for (const row of comingUp(docs, new Date(0))) {
    const at = new Date(row.publishAt);
    const { date, minutes } = churchClock(at);
    if (date < from || date > to) continue;
    out.push({
      key: `publish-${row.id}`,
      kind: 'publish',
      day: date,
      title: row.name || typeTitle(row.type),
      time: timeLabel(minutes),
      minutes,
      target: { doc: row.id, type: row.type },
      note: `Goes live by itself (${typeTitle(row.type)})`,
    });
  }
  return out;
}

/** "A different Sunday" entries from Church facts, by the site's own reader. */
export function changeItems(
  raw: RawChurchFacts['timeChanges'],
  from: IsoDay,
  to: IsoDay,
): CalendarItem[] {
  const out: CalendarItem[] = [];
  for (const c of resolveTimeChanges(raw)) {
    if (c.date < from || c.date > to) continue;
    const who = c.service || 'Every gathering';
    const title =
      c.kind === 'cancelled' ? `${who} cancelled` : c.kind === 'extra' ? c.label : `${who} moves`;
    out.push({
      key: `change-${c.key}`,
      kind: 'change',
      day: c.date,
      title,
      time: c.minutes === null ? '' : timeLabel(c.minutes),
      minutes: c.minutes,
      target: { doc: 'siteSettings', type: 'siteSettings', field: 'timeChanges' },
      muted: c.kind === 'cancelled',
      ...(c.note ? { note: c.note } : {}),
    });
  }
  return out;
}

// -----------------------------------------------------------------------------
// "Add an event on this day"
// -----------------------------------------------------------------------------

/** The template the Studio registers for it (sanity.config.ts). */
export const EVENT_ON_DAY_TEMPLATE = 'event-on-day';

/**
 * The UTC instant at which the church's wall clock reads `day` at `minutes`, as an ISO string.
 * Tries the two offsets Ohio has had (EDT, EST), so it is right on either side of a clock change.
 */
export function churchInstant(day: IsoDay, minutes: number): string {
  const [y, m, d] = day.split('-').map(Number);
  const base = Date.UTC(y, m - 1, d, Math.floor(minutes / 60), minutes % 60);
  for (const offset of [240, 300]) {
    const at = new Date(base + offset * 60_000);
    const seen = churchClock(at);
    if (seen.date === day && seen.minutes === minutes) return at.toISOString();
  }
  return new Date(base + 300 * 60_000).toISOString();
}

/** A new event's starting values for a day: noon on the church's clock, for the editor to change. */
export function newEventOn(day: IsoDay): { start: string; allDay: boolean; repeats: string } {
  return { start: churchInstant(day, 12 * 60), allDay: false, repeats: 'none' };
}

export { CHURCH_TIME_ZONE };
