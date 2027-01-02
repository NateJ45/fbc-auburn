// Safe to edit by hand
// The week on the Events page, laid as a wall: a brick for every day, and on the brick of a day with
// something on, a drawing of it (2027-01-02, NoticeboardBlock.astro and porch/WallDay.astro). Each
// day holds what the church does every week (gatherings.ts) and the events typed in the Studio, so a
// gathering is said once, in its place in the week, with its own links. Pure: no fetch, no clock.
import type { BrickPicture } from './brick-pictures.ts';
import {
  addDays,
  dayName,
  daysBetween,
  weekday,
  type IsoDay,
  type Occurrence,
} from './church-calendar.ts';
import { eventPicture } from './event-picture.ts';
import type { GatheringDay, MinistryCard } from './gatherings.ts';
import { matchMinistry } from './gatherings.ts';

/** An event on one of its days. */
export interface WallEvent extends Occurrence {
  /** 1, or 2 on the second day of an event that lasts for several. */
  day: number;
}

export interface WallDay {
  date: IsoDay;
  week: GatheringDay | null;
  events: WallEvent[];
  /** What stands on the day's brick: what happens every week, then the first event's. Two at most. */
  art: BrickPicture[];
}

const WORSHIP = /worship|\bservice\b/i;

/** The drawing for a day's gatherings: the church when there is worship, else the first one's. */
function weekPicture(week: GatheringDay): BrickPicture | null {
  if (week.slots.length === 0) return null;
  if (week.slots.some((s) => WORSHIP.test(s.what))) return 'church';
  return eventPicture(week.slots[0].what);
}

/** Every day from `from` to `to` (both included), busy or not. */
export function wallDays(
  weeks: GatheringDay[],
  events: Occurrence[],
  from: IsoDay,
  to: IsoDay,
): WallDay[] {
  const weekOn = new Map(weeks.map((w) => [w.date, w]));
  const out: WallDay[] = [];
  for (let date = from; date <= to; date = addDays(date, 1)) {
    const week = weekOn.get(date) ?? null;
    const on = events
      .filter((ev) => ev.date <= date && date <= addDays(ev.date, ev.allDayDays - 1))
      .map((ev) => ({ ...ev, day: daysBetween(ev.date, date) + 1 }));
    const art = [
      week && weekPicture(week),
      ...on.filter((ev) => !ev.cancelled).map((ev) => eventPicture(ev.title)),
    ].filter((p): p is BrickPicture => p !== null);
    out.push({ date, week, events: on, art: [...new Set(art)].slice(0, 2) });
  }
  return out;
}

export interface DayLink {
  href: string;
  text: string;
}

const KIDS = /\bkids?\b|children/i;

/**
 * Where a day's gatherings lead: on a Sunday the visit page, on another day that has something for
 * children the part of the visit page that says where they go, and each gathering's own card on
 * Ministries (`cards`, whose page is `hub`). The Kids card is left to the visit page, which says more.
 */
export function dayLinks(week: GatheringDay, cards: MinistryCard[], hub: string): DayLink[] {
  const sunday = weekday(week.date) === 0;
  const out: DayLink[] = [];
  if (sunday) out.push({ href: '/plan-your-visit/', text: 'Plan your visit' });
  else if (week.slots.some((s) => KIDS.test(s.what)))
    out.push({ href: '/plan-your-visit/#kids', text: `What kids do on ${dayName(week.date)}` });
  for (const s of week.slots) {
    const card = matchMinistry(s.what, cards);
    if (!card || KIDS.test(card.title)) continue;
    const href = `${hub}#${card.id}`;
    if (!out.some((l) => l.href === href)) out.push({ href, text: `About ${card.title}` });
  }
  return out;
}
