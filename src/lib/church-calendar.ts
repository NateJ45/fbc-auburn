// Safe to edit by hand
// The church calendar's arithmetic. Pure: no clock (the caller passes `now`), no network, no
// Sanity. The events themselves are typed in the Studio under Events and mapped into
// `CalendarEvent` by src/lib/sanity-events.ts; the build-time read is src/lib/church-feeds.ts
// (`loadChurchEvents`), and everything that shows events (the Events page, Home's "This week",
// the Upcoming events band, the newsletter, the calendar file) draws from that one list.
//
// PORTED 2026-10-17 from First Baptist Muncie (clients/fbcm, same file name). The recurrence
// expansion and the "What's On" grouping are that proven code. The iCal reader it came with was
// removed on 2026-12-12, when the church stopped using an outside calendar and its events moved
// into the Studio (docs/agent/events.md).

import { CHURCH_TIME_ZONE } from './church-clock.ts';
export { CHURCH_TIME_ZONE };

/** A day on the church's calendar, "YYYY-MM-DD". */
export type IsoDay = string;

export interface Recurrence {
  freq: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY';
  interval: number;
  /** Last day an occurrence may fall on (inclusive), church calendar. */
  until: IsoDay | null;
  count: number | null;
  /** BYDAY for a weekly rule: 0 = Sunday ... 6 = Saturday. */
  byDay: number[];
  /** BYDAY with an ordinal for a monthly rule ("2TH" = second Thursday, -1 = last). */
  byDayOrdinal: Array<{ day: number; nth: number }>;
  /** BYMONTHDAY for a monthly rule. */
  byMonthDay: number[];
}

export interface CalendarEvent {
  uid: string;
  title: string;
  location: string;
  description: string;
  date: IsoDay;
  /** Minutes after midnight on the church's clock; null for an all-day event. */
  startMinutes: number | null;
  /** Length in minutes; null when the event has no end (or is all-day). */
  durationMinutes: number | null;
  /** How many days an all-day event spans (1 for a single day). */
  allDayDays: number;
  recurrence: Recurrence | null;
  /** A repeat rule that could not be read; the event then shows once, on its first date. */
  unreadRule: string | null;
  exdates: Set<IsoDay>;
  cancelled: boolean;
  /** "UTC" for a Studio event (its datetimes are UTC instants, read on the church clock). */
  zone: string;
  /** The event's own page on this site (/events/<slug>/, src/lib/sanity-events.ts). */
  href?: string;
  /** How to sign up, when the Studio asks for sign-ups: the event page's form, or a link elsewhere. */
  signup?: { kind: 'form' | 'link'; url: string };
  /** A made-up event that only shows how the page looks (src/lib/sample-content.ts). */
  sample?: boolean;
}

export interface Occurrence {
  uid: string;
  title: string;
  location: string;
  description: string;
  date: IsoDay;
  startMinutes: number | null;
  durationMinutes: number | null;
  allDayDays: number;
  /** Called off in the Studio; only present when the caller asked for cancelled ones. */
  cancelled: boolean;
  /** The event's own page, when it has one. */
  href?: string;
  /** A sample event (CalendarEvent.sample). */
  sample?: boolean;
}

// ── The church's clock ──────────────────────────────────────────────────────
const pad = (n: number) => String(n).padStart(2, '0');

/** A Date's calendar day and wall-clock minutes in the church's zone. */
export function churchClock(d: Date): { date: IsoDay; minutes: number } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: CHURCH_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '0';
  return {
    date: `${get('year')}-${get('month')}-${get('day')}`,
    minutes: Number(get('hour')) * 60 + Number(get('minute')),
  };
}

// ── Calendar arithmetic ─────────────────────────────────────────────────────

const toUtc = (iso: IsoDay) => {
  const [y, m, d] = iso.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};
const fromUtc = (ms: number): IsoDay => {
  const d = new Date(ms);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
};
export const addDays = (iso: IsoDay, n: number): IsoDay => fromUtc(toUtc(iso) + n * 86_400_000);
export const daysBetween = (a: IsoDay, b: IsoDay): number =>
  Math.round((toUtc(b) - toUtc(a)) / 86_400_000);
/** 0 = Sunday ... 6 = Saturday. */
export const weekday = (iso: IsoDay): number => new Date(toUtc(iso)).getUTCDay();
const daysInMonth = (y: number, m0: number) => new Date(Date.UTC(y, m0 + 1, 0)).getUTCDate();

/** The days a recurring event falls on, from its first date, in order, up to `to`. */
function* recurrenceDays(ev: CalendarEvent, to: IsoDay): Generator<IsoDay> {
  const r = ev.recurrence;
  if (!r) {
    yield ev.date;
    return;
  }
  const last = r.until && r.until < to ? r.until : to;
  let emitted = 0;
  const emit = function* (day: IsoDay): Generator<IsoDay> {
    if (day < ev.date || day > last) return;
    if (r.count !== null && emitted >= r.count) return;
    emitted++; // COUNT counts excluded dates too (RFC 5545 3.8.5.1)
    yield day;
  };
  const [y0, m0] = ev.date.split('-').map(Number);
  // Plenty of periods to cover any window a church calendar asks for.
  for (let i = 0; i < 5000; i++) {
    if (r.count !== null && emitted >= r.count) return;
    if (r.freq === 'DAILY') {
      const day = addDays(ev.date, i * r.interval);
      if (day > last) return;
      yield* emit(day);
    } else if (r.freq === 'WEEKLY') {
      const days = r.byDay.length ? [...r.byDay].sort() : [weekday(ev.date)];
      // Weeks run Monday to Sunday (WKST's default); find this period's Monday.
      const monday = addDays(ev.date, -((weekday(ev.date) + 6) % 7) + i * 7 * r.interval);
      if (monday > last) return;
      const inWeek = days
        .map((d) => addDays(monday, (d + 6) % 7))
        .sort()
        .filter((d) => d >= ev.date);
      for (const d of inWeek) yield* emit(d);
    } else if (r.freq === 'MONTHLY') {
      const mIndex = m0 - 1 + i * r.interval;
      const y = y0 + Math.floor(mIndex / 12);
      const m = mIndex % 12;
      const first = `${y}-${pad(m + 1)}-01`;
      if (first > last) return;
      const dim = daysInMonth(y, m);
      let days: number[] = [];
      if (r.byDayOrdinal.length) {
        for (const { day, nth } of r.byDayOrdinal) {
          const firstDow = weekday(first);
          const firstHit = 1 + ((day - firstDow + 7) % 7);
          const hits: number[] = [];
          for (let d = firstHit; d <= dim; d += 7) hits.push(d);
          const pick = nth > 0 ? hits[nth - 1] : hits[hits.length + nth];
          if (pick) days.push(pick);
        }
      } else {
        const want = r.byMonthDay.length ? r.byMonthDay : [Number(ev.date.slice(8, 10))];
        days = want.map((d) => (d > 0 ? d : dim + d + 1)).filter((d) => d >= 1 && d <= dim);
      }
      for (const d of [...new Set(days)].sort((a, b) => a - b)) {
        yield* emit(`${y}-${pad(m + 1)}-${pad(d)}`);
      }
    } else {
      const y = y0 + i * r.interval;
      const day = `${y}-${ev.date.slice(5)}`;
      if (`${y}-01-01` > last) return;
      // A February 29 event keeps to leap years, as RFC 5545 says.
      if (Number(day.slice(8)) <= daysInMonth(y, Number(day.slice(5, 7)) - 1)) yield* emit(day);
    }
  }
}

/**
 * Every occurrence between two church days (inclusive), in date and time order. Cancelled events
 * are left out unless `includeCancelled` (Home's Coming up shows them struck through, so a
 * visitor sees a cancelled night rather than a puzzling gap; Home audit research, 2026-10-17).
 */
export function occurrences(
  events: CalendarEvent[],
  from: IsoDay,
  to: IsoDay,
  { includeCancelled = false }: { includeCancelled?: boolean } = {},
): Occurrence[] {
  const out: Occurrence[] = [];
  for (const ev of events) {
    if (ev.cancelled && !includeCancelled) continue;
    for (const day of recurrenceDays(ev, to)) {
      // An all-day event spanning several days is still on while it lasts.
      const lastDay = addDays(day, ev.allDayDays - 1);
      if (lastDay < from || day > to || ev.exdates.has(day)) continue;
      out.push({
        uid: ev.uid,
        title: ev.title,
        location: ev.location,
        description: ev.description,
        date: day,
        startMinutes: ev.startMinutes,
        durationMinutes: ev.durationMinutes,
        allDayDays: ev.allDayDays,
        cancelled: ev.cancelled,
        ...(ev.href ? { href: ev.href } : {}),
        ...(ev.sample ? { sample: true } : {}),
      });
    }
  }
  return out.sort(byWhen);
}

const byWhen = (a: Occurrence, b: Occurrence) =>
  a.date.localeCompare(b.date) ||
  (a.startMinutes ?? -1) - (b.startMinutes ?? -1) ||
  a.title.localeCompare(b.title);

// ── What the page draws ─────────────────────────────────────────────────────

/** A standing weekly gathering: "Sundays, 9:30 am, Sunday School". */
export interface WeeklyItem {
  key: string;
  title: string;
  location: string;
  description: string;
  /** 0 = Sunday ... 6 = Saturday, in week order starting Sunday. */
  days: number[];
  startMinutes: number | null;
  durationMinutes: number | null;
  /** The next date it meets, for the calendar file. */
  next: IsoDay;
  /** The event's own page, when it has one. */
  href?: string;
  /** A sample event (CalendarEvent.sample). */
  sample?: boolean;
}

/** A dated row: one event, or a run of the same event on consecutive weeks. */
export interface DatedItem {
  key: string;
  /** The event it is a date of (CalendarEvent.uid). */
  uid: string;
  title: string;
  location: string;
  description: string;
  date: IsoDay;
  startMinutes: number | null;
  durationMinutes: number | null;
  allDayDays: number;
  /** For a run: the last date, when the event repeats weekly on the same day and time. */
  through: IsoDay | null;
  /** How many dates the row stands for (1 for a single event). */
  times: number;
  /** The event's own page, when it has one. */
  href?: string;
  /** A sample event (CalendarEvent.sample). */
  sample?: boolean;
}

export interface MonthGroup {
  /** "2026-10" */
  key: string;
  /** "October 2026" (or "October" when every group is in the current year). */
  label: string;
  items: DatedItem[];
}

export interface WhatsOn {
  today: IsoDay;
  weekly: WeeklyItem[];
  months: MonthGroup[];
  /** How many dated rows in total. */
  count: number;
}

/** How far ahead the page looks, in days. */
export const HORIZON_DAYS = 183;
/** A run of the same dated event this long or longer reads as one row. */
export const RUN_MIN = 3;

const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60) || 'event';

/** A stable, readable file key for an item ("messiah-sing-in-2026-12-11"). */
export const datedKey = (title: string, date: IsoDay) => `${slug(title)}-${date}`;
export const weeklyKey = (title: string) => `${slug(title)}-weekly`;

/**
 * Is this recurring event a standing weekly gathering (drawn in "Every week"
 * rather than as dated rows)? A plain weekly rule, every week, still running.
 */
function isStandingWeekly(ev: CalendarEvent, today: IsoDay): boolean {
  const r = ev.recurrence;
  return (
    !!r &&
    r.freq === 'WEEKLY' &&
    r.interval === 1 &&
    r.count === null &&
    (!r.until || r.until >= today)
  );
}

/**
 * What the page draws, as of `now`:
 *  - `weekly`: the standing weekly gatherings, Sunday first, then by time;
 *  - `months`: every other occurrence from today to HORIZON_DAYS ahead, by
 *    month. The same event on RUN_MIN or more consecutive weeks, same day and
 *    time (Worship entered one Sunday at a time), reads as one row, "through".
 * Today's events that have already finished are dropped.
 */
export function whatsOn(events: CalendarEvent[], now: Date, horizonDays = HORIZON_DAYS): WhatsOn {
  const clock = churchClock(now);
  const today = clock.date;
  const to = addDays(today, horizonDays);
  const live = events.filter((e) => !e.cancelled);

  // Standing weekly gatherings, grouped by title and time (one rule each today,
  // but a church might enter Tuesday and Thursday as two).
  const weeklyEvents = live.filter((e) => isStandingWeekly(e, today));
  const weeklyMap = new Map<string, WeeklyItem>();
  for (const ev of weeklyEvents) {
    const next = occurrences([ev], today, addDays(today, 7 * 8))[0];
    if (!next) continue; // not meeting in the next eight weeks
    const days = ev.recurrence!.byDay.length ? ev.recurrence!.byDay : [weekday(ev.date)];
    const k = `${ev.title.toLowerCase()}|${ev.startMinutes}`;
    const had = weeklyMap.get(k);
    if (had) {
      had.days = [...new Set([...had.days, ...days])].sort();
      if (next.date < had.next) had.next = next.date;
    } else {
      weeklyMap.set(k, {
        key: weeklyKey(ev.title),
        title: ev.title,
        location: ev.location,
        description: ev.description,
        days: [...new Set(days)].sort(),
        startMinutes: ev.startMinutes,
        durationMinutes: ev.durationMinutes,
        next: next.date,
        ...(ev.href ? { href: ev.href } : {}),
        ...(ev.sample ? { sample: true } : {}),
      });
    }
  }
  const weekly = [...weeklyMap.values()].sort(
    (a, b) => a.days[0] - b.days[0] || (a.startMinutes ?? -1) - (b.startMinutes ?? -1),
  );
  // Two items sharing a slug would share a file: suffix the later ones.
  dedupeKeys(weekly);

  const dated = occurrences(
    live.filter((e) => !isStandingWeekly(e, today)),
    today,
    to,
  ).filter((o) => {
    // Drop what has already finished today.
    if (o.date !== today || o.startMinutes === null) return true;
    const end = o.startMinutes + (o.durationMinutes ?? 60);
    return end > clock.minutes;
  });

  const items = runs(dated);
  dedupeKeys(items);
  return { today, weekly, months: byMonth(items, today), count: items.length };
}

/** Dated rows under their months; the year is said only when they run into another one. */
function byMonth(items: DatedItem[], today: IsoDay): MonthGroup[] {
  const months = new Map<string, DatedItem[]>();
  for (const it of items) {
    const k = it.date.slice(0, 7);
    if (!months.has(k)) months.set(k, []);
    months.get(k)!.push(it);
  }
  const allThisYear = [...months.keys()].every((k) => k.startsWith(today.slice(0, 4)));
  return [...months.entries()].map(([key, list]) => ({
    key,
    label: monthLabel(key, !allThisYear),
    items: list,
  }));
}

/**
 * "Coming up" under the week on the Events page (2027-01-02): what is on from `from`, by month. An
 * event that repeats is there once, on its next date, with its rule said beside it (repeatSaid), so
 * a monthly breakfast is one line and not six. One held every week is left to the week itself.
 */
export function comingUp(
  events: CalendarEvent[],
  today: IsoDay,
  from: IsoDay,
  horizonDays = HORIZON_DAYS,
): MonthGroup[] {
  const live = events.filter((e) => !e.cancelled && !isStandingWeekly(e, today));
  const seen = new Set<string>();
  const next = occurrences(live, from, addDays(today, horizonDays)).filter((o) => {
    // One that started before is in the week already.
    if (o.date < from || seen.has(o.uid)) return false;
    seen.add(o.uid);
    return true;
  });
  const items = runs(next);
  dedupeKeys(items);
  return byMonth(items, today);
}

/** Collapse the same event on consecutive weeks (same weekday and time) into one row. */
function runs(list: Occurrence[]): DatedItem[] {
  const sig = (o: Occurrence) =>
    `${o.title.toLowerCase()}|${o.startMinutes}|${o.location.toLowerCase()}|${weekday(o.date)}`;
  const groups = new Map<string, Occurrence[]>();
  for (const o of list) {
    if (!groups.has(sig(o))) groups.set(sig(o), []);
    groups.get(sig(o))!.push(o);
  }
  const used = new Set<Occurrence>();
  const out: DatedItem[] = [];
  for (const o of list) {
    if (used.has(o)) continue;
    const same = groups.get(sig(o))!;
    const run = [o];
    for (let i = same.indexOf(o) + 1; i < same.length; i++) {
      if (daysBetween(run[run.length - 1].date, same[i].date) === 7) run.push(same[i]);
      else break;
    }
    const isRun = run.length >= RUN_MIN && o.allDayDays === 1;
    for (const r of isRun ? run : [o]) used.add(r);
    out.push({
      key: datedKey(o.title, o.date),
      uid: o.uid,
      title: o.title,
      location: o.location,
      description: o.description,
      date: o.date,
      startMinutes: o.startMinutes,
      durationMinutes: o.durationMinutes,
      allDayDays: o.allDayDays,
      through: isRun ? run[run.length - 1].date : null,
      times: isRun ? run.length : 1,
      ...(o.href ? { href: o.href } : {}),
      ...(o.sample ? { sample: true } : {}),
    });
  }
  return out;
}

function dedupeKeys(items: Array<{ key: string }>) {
  const seen = new Map<string, number>();
  for (const it of items) {
    const n = seen.get(it.key) ?? 0;
    seen.set(it.key, n + 1);
    if (n > 0) it.key = `${it.key}-${n + 1}`;
  }
}

// ── Words ───────────────────────────────────────────────────────────────────

const MONTHS = [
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
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const monthLabel = (key: string, withYear: boolean): string => {
  const [y, m] = key.split('-').map(Number);
  return withYear ? `${MONTHS[m - 1]} ${y}` : MONTHS[m - 1];
};

export const dayName = (iso: IsoDay): string => DAY_NAMES[weekday(iso)];
export const dayShort = (iso: IsoDay): string => DAY_NAMES[weekday(iso)].slice(0, 3);
export const dayOfMonth = (iso: IsoDay): number => Number(iso.slice(8, 10));
export const monthShort = (iso: IsoDay): string => MONTHS[Number(iso.slice(5, 7)) - 1].slice(0, 3);

/** "October 4" */
export const dateLabel = (iso: IsoDay): string =>
  `${MONTHS[Number(iso.slice(5, 7)) - 1]} ${dayOfMonth(iso)}`;

/** Two days as a stretch: "June 21 to 25", or "June 29 to July 3" across two months. */
export const spanLabel = (from: IsoDay, to: IsoDay): string =>
  `${dateLabel(from)} to ${from.slice(0, 7) === to.slice(0, 7) ? dayOfMonth(to) : dateLabel(to)}`;

/** Wall-clock minutes as "9:30 am", "7 pm", "12 noon". */
export function timeLabel(minutes: number): string {
  const m = ((minutes % 1440) + 1440) % 1440;
  if (m === 720) return '12 noon';
  const h = Math.floor(m / 60);
  const mm = m % 60;
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}${mm ? `:${pad(mm)}` : ''} ${h < 12 ? 'am' : 'pm'}`;
}

/** "9:30 to 10:15 am", "7 to 8:30 pm", "11:30 am to 1 pm"; the start alone with no end. */
export function timeRange(start: number | null, duration: number | null): string {
  if (start === null) return 'All day';
  if (!duration) return timeLabel(start);
  const end = start + duration;
  if (end >= 1440) return timeLabel(start);
  const a = timeLabel(start);
  const b = timeLabel(end);
  const sameHalf = start < 720 === end < 720 && start !== 720 && end !== 720;
  return sameHalf ? `${a.replace(/ [ap]m$/, '')} to ${b}` : `${a} to ${b}`;
}

/** "Sundays", "Mondays and Wednesdays", "Tuesdays, Wednesdays and Thursdays". */
export function daysPlural(days: number[]): string {
  const names = days.map((d) => `${DAY_NAMES[d]}s`);
  if (names.length <= 1) return names[0] ?? '';
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

/** The dated row's day line: "Sunday, October 4", or a run's "Sundays through November 1". */
export function whenLine(it: Pick<DatedItem, 'date' | 'through' | 'allDayDays'>): string {
  if (it.through) return `${dayName(it.date)}s, ${dateLabel(it.date)} to ${dateLabel(it.through)}`;
  if (it.allDayDays > 1) {
    return spanLabel(it.date, addDays(it.date, it.allDayDays - 1));
  }
  return `${dayName(it.date)}, ${dateLabel(it.date)}`;
}

const list = (names: string[]) =>
  names.length <= 1 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
const nthOf = (n: number) =>
  `${n}${n % 100 > 10 && n % 100 < 14 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th')}`;

/** How an event repeats, in words: "Second Tuesday of every month". '' for a one-off. */
export function repeatSaid(ev: Pick<CalendarEvent, 'recurrence' | 'date'>): string {
  const r = ev.recurrence;
  if (!r || (r.freq !== 'WEEKLY' && r.freq !== 'MONTHLY')) return '';
  const until = r.until ? `, until ${dateLabel(r.until)}` : '';
  if (r.freq === 'WEEKLY') {
    const days = list((r.byDay.length ? r.byDay : [weekday(ev.date)]).map((d) => DAY_NAMES[d]));
    if (r.interval === 1) return `Every ${days}${until}`;
    return `${r.interval === 2 ? `Every other ${days}` : `${days}, every ${r.interval} weeks`}${until}`;
  }
  const on = r.byDayOrdinal[0];
  const which = on
    ? `${['Last', 'First', 'Second', 'Third', 'Fourth'][Math.max(0, on.nth)]} ${DAY_NAMES[on.day]}`
    : `The ${nthOf(dayOfMonth(ev.date))}`;
  if (r.interval === 1) return `${which} of every month${until}`;
  return `${which}, every ${r.interval === 2 ? 'other month' : `${r.interval} months`}${until}`;
}

// ── Home ────────────────────────────────────────────────────────────────────

/** How many dated rows Home's "What's On" band shows. */
export const HOME_EVENTS = 3;

/**
 * The next dated rows for Home's band, soonest first, or [] (the band is then
 * not drawn). Weekly gatherings are left to the Sunday-times band above them.
 */
export function nextEvents(on: WhatsOn | null | undefined, n: number = HOME_EVENTS): DatedItem[] {
  return (on?.months ?? []).flatMap((m) => m.items).slice(0, Math.max(0, n));
}
