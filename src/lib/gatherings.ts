// Safe to edit by hand
// =============================================================================
// Every week: the church's regular gatherings as one list (audit 2026-10-25)
// =============================================================================
// Pure: no fetch, no clock (callers pass `now`). Used by the Events page's week
// (src/components/builder-blocks/NoticeboardBlock.astro), the "Every week" list
// (src/components/church/EveryWeekList.astro), the calendar files of a gathering or a day
// (src/pages/calendar/[key].ics.ts) and the Find your place hub's card anchors
// (src/components/sections/FindYourPlace.astro), so a gathering on Events can link to the card
// that describes it on Ministries.
//
// The gatherings ARE Site settings > Church facts > Service times, the same rows Home's "This
// week" merges by day, so the two pages cannot disagree (docs/agent/church-data.md).
import {
  addDays,
  changeSummary,
  churchNow,
  dayPlan,
  gatheringExceptions,
  plain,
  timesPhrase,
  weekdayOf,
  type ChurchFacts,
  type ServiceTime,
} from './church-facts.ts';
import { buildIcs, type IcsEvent, type IcsWeekday } from './ics.ts';

/** "Kids and youth" -> "kids-and-youth". */
export function slugify(title?: string | null): string {
  return (
    plain(title)
      .toLowerCase()
      .replace(/&/g, ' and ')
      .replace(/['’]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'group'
  );
}

export interface FypShape {
  title?: string | null;
  cards?: { title?: string | null }[] | null;
}

/** The groups Find your place shows: named, with at least one card. */
export const keptGroups = <T extends FypShape>(groups: T[]): T[] =>
  groups.filter((g) => g.title && g.cards?.length);

/**
 * The ids Find your place gives its groups and cards, in order: one id space for the whole
 * section, so a card and a group never share one, and a repeated name gets "-2". Cards are
 * prefixed "fyp-" ("/ministries/#fyp-sunday-school") so a card id never takes a group's name.
 */
export function fypIds(groups: FypShape[]): { group: string; cards: string[] }[] {
  const seen = new Map<string, number>();
  const take = (base: string) => {
    const n = (seen.get(base) ?? 0) + 1;
    seen.set(base, n);
    return n === 1 ? base : `${base}-${n}`;
  };
  return groups.map((g) => ({
    group: take(slugify(g.title)),
    cards: (g.cards ?? []).map((c) => take(`fyp-${slugify(c.title)}`)),
  }));
}

export interface MinistryCard {
  title: string;
  /** The card's anchor on its page. */
  id: string;
}

/** Every card of a Find your place section with its anchor (first of a repeated name wins). */
export function ministryCards(groups: FypShape[]): MinistryCard[] {
  // The groups Find your place draws (a named group with cards), so the ids line up with its own.
  const kept = keptGroups(groups);
  const ids = fypIds(kept);
  const out: MinistryCard[] = [];
  kept.forEach((g, gi) =>
    (g.cards ?? []).forEach((c, ci) => {
      const title = plain(c.title);
      if (title) out.push({ title, id: ids[gi].cards[ci] });
    }),
  );
  return out;
}

/**
 * The card that describes a gathering: its label contains the card's title or the other way
 * round ("Sunday School for all ages" finds "Sunday School"), the longest title winning; null
 * when nothing matches. Whole words only: a Thanksgiving service is not about Giving.
 */
export function matchMinistry(label: string, cards: MinistryCard[]): MinistryCard | null {
  const words = (t: string) =>
    ` ${
      t
        .toLowerCase()
        .match(/[\p{L}\p{N}'’]+/gu)
        ?.join(' ') ?? ''
    } `;
  const want = words(plain(label));
  if (!want.trim()) return null;
  let best: MinistryCard | null = null;
  for (const c of cards) {
    const t = words(c.title);
    if (!t.trim() || !(want.includes(t) || t.includes(want))) continue;
    if (!best || c.title.length > best.title.length) best = c;
  }
  return best;
}

const PLURAL_DAYS = [
  'Sundays',
  'Mondays',
  'Tuesdays',
  'Wednesdays',
  'Thursdays',
  'Fridays',
  'Saturdays',
];
/** "Sundays" for a weekday index. */
export const pluralDay = (dayIndex: number): string => PLURAL_DAYS[dayIndex] ?? '';

/** The gatherings in the order the week runs: Sunday first, then by time. */
export const everyWeek = (facts: Pick<ChurchFacts, 'serviceTimes'>): ServiceTime[] =>
  [...facts.serviceTimes].sort((a, b) => a.dayIndex - b.dayIndex || a.minutes - b.minutes);

const DAY_NAMES = PLURAL_DAYS.map((d) => d.slice(0, -1));

/** "Sunday and Wednesday": the days the church meets every week, for a line of copy. */
export function gatheringDayNames(facts: Pick<ChurchFacts, 'serviceTimes'>): string {
  const days = [...new Set(everyWeek(facts).map((s) => s.dayIndex))].map((d) => DAY_NAMES[d]);
  return days.length <= 1
    ? (days[0] ?? '')
    : `${days.slice(0, -1).join(', ')} and ${days[days.length - 1]}`;
}

/** One gathering on a day's row of the Events calendar. */
export interface GatheringSlot {
  /** "9:45 am" */
  timeLabel: string;
  what: string;
  /** "about an hour", or ''. */
  note: string;
  confirmed: boolean;
}

/** A day the church meets on its weekly rhythm, for the Events calendar (2027-01-01). */
export interface GatheringDay {
  date: string;
  /** Minutes after midnight the first one starts, so the day's rows sort by time. */
  start: number;
  /** "Every Sunday"; plain "Sunday" on a day that is not as usual. */
  title: string;
  /** What meets, by time. Empty when nothing does. */
  slots: GatheringSlot[];
  /** What is different that day ("Worship at 10:30 am instead of 11:00 am."), or ''. */
  change: string;
  /** The day in a few words for a screen reader: "every week at 9:45 and 11:00 am". */
  said: string;
}

/**
 * Every day from `from` to `to` (both included) that the church meets as it does every week, with
 * any "A different Sunday" entry for the date made. Until 2027-01-01 the Events calendar held only
 * the dated events, so every Sunday read "nothing on".
 */
export function gatheringDays(
  facts: Pick<ChurchFacts, 'serviceTimes'> & Partial<Pick<ChurchFacts, 'timeChanges'>>,
  from: string,
  to: string,
): GatheringDay[] {
  const out: GatheringDay[] = [];
  for (let date = from; date <= to; date = addDays(date, 1)) {
    const plan = dayPlan(facts, date);
    if (plan.services.length === 0 && plan.cancelled.length === 0) continue;
    const day = DAY_NAMES[weekdayOf(date)];
    const change = plan.changed ? changeSummary(plan) : '';
    const times = timesPhrase(plan.services.map((s) => s.minutes));
    out.push({
      date,
      start: Math.min(...[...plan.services, ...plan.cancelled].map((s) => s.minutes)),
      title: plan.changed ? day : `Every ${day}`,
      slots: plan.services.map((s) => ({
        timeLabel: s.timeLabel,
        what: plain(s.label),
        note: plain(s.note),
        confirmed: s.confirmed,
      })),
      change,
      said: plan.changed ? change.replace(/\.$/, '') : `every week at ${times}`,
    });
  }
  return out;
}

/** The next date (YYYY-MM-DD) a weekday falls on, today included. */
export function nextDateFor(dayIndex: number, now: Date): string {
  const today = churchNow(now).date;
  const ahead = (dayIndex - weekdayOf(today) + 7) % 7;
  return addDays(today, ahead);
}

const BYDAY: IcsWeekday[] = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
/**
 * A weekly calendar file for one gathering, or null while its time is not confirmed (the
 * church's rule since /sunday.ics: never put a provisional time in someone's calendar). The file
 * itself (escaping, line folding, the Eastern VTIMEZONE) comes from the starter's buildIcs
 * (src/lib/ics.ts, PORTS.md card 158).
 *
 * A different Sunday (2026-10-26): the dates this gathering does not meet as usual go in as
 * buildIcs exceptions (starter card 177). A cancelled date is an EXDATE on the weekly event; a
 * new time is the same event again with a RECURRENCE-ID, so calendar apps move that one date and
 * no other. Past dates and dates before the file's start are left out.
 */
export function gatheringIcs(
  facts: IcsFacts,
  key: string,
  now: Date,
  siteUrl: string,
): string | null {
  const events = gatheringIcsEvents(facts, key, now, siteUrl);
  return events.length ? buildIcs({ prodId: '-//fbc-auburn//gatherings//EN', now, events }) : null;
}

/**
 * Everything the church does on one weekday, in one file: "Add every Wednesday to my calendar" on the
 * Events page (2027-01-02). Null while none of its times is confirmed. Sunday's has been /sunday.ics
 * since 2026 (sundayIcs in church-facts.ts), so weekdayIcsHref keeps that one.
 */
export function weekdayIcs(
  facts: IcsFacts,
  dayIndex: number,
  now: Date,
  siteUrl: string,
): string | null {
  const events = facts.serviceTimes
    .filter((s) => s.dayIndex === dayIndex)
    .flatMap((s) => gatheringIcsEvents(facts, s.key, now, siteUrl));
  return events.length ? buildIcs({ prodId: '-//fbc-auburn//gatherings//EN', now, events }) : null;
}

/** "every-wednesday": the day's name in /calendar/<key>.ics. */
export const weekdayKey = (dayIndex: number): string =>
  `every-${DAY_NAMES[dayIndex].toLowerCase()}`;

/** Where a weekday's calendar file is, or null while none of its times is confirmed. */
export function weekdayIcsHref(
  facts: Pick<ChurchFacts, 'serviceTimes'>,
  dayIndex: number,
): string | null {
  if (!facts.serviceTimes.some((s) => s.dayIndex === dayIndex && s.confirmed)) return null;
  return dayIndex === 0 ? '/sunday.ics' : `/calendar/${weekdayKey(dayIndex)}.ics`;
}

type IcsFacts = Pick<ChurchFacts, 'serviceTimes' | 'address'> &
  Partial<Pick<ChurchFacts, 'timeChanges'>> & { title?: string };

/**
 * The same gathering as calendar entries: its own file above, and the whole church calendar
 * (/events.ics), which carries every confirmed one beside the dated events (2027-01-01).
 */
export function gatheringIcsEvents(
  facts: IcsFacts,
  key: string,
  now: Date,
  siteUrl: string,
): IcsEvent[] {
  const s = facts.serviceTimes.find((x) => x.key === key);
  if (!s || !s.confirmed) return [];
  const host = siteUrl.replace(/^https?:\/\//, '').replace(/\/.*$/, '');
  const name = facts.title ? plain(facts.title) : 'Church';
  const start = nextDateFor(s.dayIndex, now);
  // Eastern time, so the event keeps its local time through the clock changes.
  const at = (date: string, minutes: number) => ({
    date,
    time: `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`,
    tzid: 'America/New_York',
  });
  const uid = `weekly-${s.key}@${host}`;
  const words = {
    summary: `${plain(s.label)}, ${name}`,
    ...(facts.address?.confirmed ? { location: plain(facts.address.oneLine) } : {}),
    url: `${siteUrl}/events/`,
  };
  const { skip, moved } = gatheringExceptions(facts, key, now);
  const movedOn = moved.filter((m) => m.date >= start);
  const cancelledOn = skip.filter((d) => d >= start && !moved.some((m) => m.date === d));
  return [
    {
      uid,
      start: at(start, s.minutes),
      duration: 'PT1H',
      rrule: { freq: 'WEEKLY', byDay: [BYDAY[s.dayIndex]] },
      ...(cancelledOn.length ? { exdate: cancelledOn.map((d) => at(d, s.minutes)) } : {}),
      ...words,
    },
    ...movedOn.map((m) => ({
      uid,
      recurrenceId: at(m.date, s.minutes),
      start: at(m.date, m.minutes),
      duration: 'PT1H',
      ...words,
    })),
  ];
}
