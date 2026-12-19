// Safe to edit by hand
// =============================================================================
// The week as the Studio sees it, and moving a date by dragging (pure, tested)
// =============================================================================
//   1. weekMoment: what Home leads with today. Thursday to Saturday it is getting Sunday
//      ready; on Sunday, until the last service is over, it is today's service; from Sunday
//      afternoon to Tuesday it is adding the recording. Wednesday is quiet.
//   2. movePlan: which fields change when something on the Calendar is dragged to another
//      day. It only moves dates (a time of day stays the same on the church's clock), and it
//      says no, with the reason, to anything one drag cannot honestly move.
// =============================================================================
import { addDays, churchClock, daysBetween, weekday, type IsoDay } from './church-calendar.ts';
import { churchInstant } from './studio-calendar.ts';

export type WeekMoment = 'prep' | 'today' | 'after' | 'quiet';

/** `serviceToday`: a Sunday gathering is still to come or under way today (thisSunday().isToday). */
export function weekMoment(now: Date, serviceToday: boolean): WeekMoment {
  const day = weekday(churchClock(now).date);
  if (day === 0) return serviceToday ? 'today' : 'after';
  if (day <= 2) return 'after';
  return day === 3 ? 'quiet' : 'prep';
}

/** The Sunday just gone (today, on a Sunday). */
export function sundayGone(now: Date): IsoDay {
  const { date } = churchClock(now);
  return addDays(date, -weekday(date));
}

// ── Moving a date ───────────────────────────────────────────────────────────

/** A stored date moved by whole days: a plain date stays plain, an instant keeps its clock time. */
export function shiftStored(value: string, days: number): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return addDays(value, days);
  const at = churchClock(new Date(value));
  return churchInstant(addDays(at.date, days), at.minutes);
}

const DATE_FIELDS: Record<string, readonly string[]> = {
  event: ['start', 'end'],
  sermon: ['date'],
  notice: ['startDate', 'endDate'],
  publish: ['publishAt'],
};

/** Can this kind of thing be picked up at all? A changed Sunday lives in Church facts. */
export const canMove = (kind: string): boolean => kind in DATE_FIELDS;

export type MovePlan =
  | { ok: true; set: Record<string, string>; before: Record<string, string> }
  | { ok: false; why: string };

export function movePlan(
  kind: string,
  doc: Record<string, unknown>,
  from: IsoDay,
  to: IsoDay,
  now: Date,
): MovePlan {
  const fields = DATE_FIELDS[kind];
  if (!fields) return { ok: false, why: 'This one is changed in Church facts.' };
  if (kind === 'event' && doc.repeats && doc.repeats !== 'none')
    return {
      ok: false,
      why: 'This event repeats, so moving one day would move them all. Open it to change the days.',
    };
  if (kind === 'publish' && to < churchClock(now).date)
    return { ok: false, why: 'That day has passed. Pick today or later.' };
  const days = daysBetween(from, to);
  const set: Record<string, string> = {};
  const before: Record<string, string> = {};
  for (const f of fields) {
    const v = doc[f];
    if (typeof v !== 'string' || !v) continue;
    before[f] = v;
    set[f] = shiftStored(v, days);
  }
  if (days === 0 || Object.keys(set).length === 0)
    return { ok: false, why: 'There was nothing to move.' };
  if (kind === 'publish' && new Date(set.publishAt) <= now)
    return { ok: false, why: 'That time has passed today. Pick a later day.' };
  return { ok: true, set, before };
}
