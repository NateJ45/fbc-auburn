// Safe to edit by hand
// The "This Sunday" status chip's words (2026-12-13; Details reference: Interfere's footer status
// pill). Pure functions, so the unit tests can pin the clock, daylight saving and the Sunday edge
// times (src/lib/sunday-chip.test.ts).
//
// Two halves share this file:
//   chipTargets(facts, now)  at BUILD time: the next two worship starts, from Church facts > Service
//                            times and any "A different Sunday" entry (rule 15: nothing is typed).
//   chipText(targets, now)   in the BROWSER, once a minute: the sentence for the visitor's moment,
//                            read on the CHURCH's clock (America/New_York), so a visitor in
//                            California at 8:00 their time is told it is 11:00 here.
//   staticLine(target)       the plain sentence the HTML is built with, true at any moment, so the
//                            page has the same shape without JavaScript and does not shift.
//
// Worship is the LAST Sunday gathering of that day's plan (Sunday School comes first), the same
// rule live-service.ts uses, and "on now" uses the same window (5 minutes before to 80 after).

import {
  addDays,
  churchNow,
  clockLabel,
  dayPlan,
  thisSunday,
  type ChurchFacts,
} from './church-facts.ts';
import { LIVE_LEAD_MINUTES, LIVE_WINDOW_MINUTES } from './live-service.ts';

/** One worship gathering: its date on the church's calendar and its start in minutes after midnight. */
export interface ChipTarget {
  /** YYYY-MM-DD, church time. */
  date: string;
  /** Minutes after midnight. */
  start: number;
  /** False while the time is still marked "to confirm" in Church facts. */
  confirmed: boolean;
}

export type ChipState = 'on-now' | 'today' | 'next';

export interface Chip {
  state: ChipState;
  text: string;
}

/** Whole days from one YYYY-MM-DD to another. */
function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T12:00:00Z`) - Date.parse(`${from}T12:00:00Z`)) / 86_400_000);
}

/** The worship gathering of one Sunday, or null when it does not meet that day. */
function worshipOn(
  facts: Pick<ChurchFacts, 'serviceTimes'> & Partial<Pick<ChurchFacts, 'timeChanges'>>,
  date: string,
): ChipTarget | null {
  const services = dayPlan(facts, date).services;
  if (services.length === 0) return null;
  const last = services.reduce((a, b) => (b.minutes > a.minutes ? b : a));
  return { date, start: last.minutes, confirmed: last.confirmed };
}

/** The coming Sunday's worship and the one after it (a cancelled Sunday is skipped), at build time. */
export function chipTargets(
  facts: Pick<ChurchFacts, 'serviceTimes'> & Partial<Pick<ChurchFacts, 'timeChanges'>>,
  now: Date,
): ChipTarget[] {
  const sunday = thisSunday(facts, now);
  if (!sunday) return [];
  return [sunday.date, addDays(sunday.date, 7)]
    .map((date) => worshipOn(facts, date))
    .filter((t): t is ChipTarget => t !== null);
}

/** "Worship Sunday at 11:00 am": true at any moment, so it is the HTML's own text. */
export function staticLine(target: ChipTarget): string {
  return `Worship Sunday at ${clockLabel(target.start)}`;
}

/** "25 min", "1 h", "2 h": the time to go, to the nearest hour from an hour out. */
export function untilLabel(minutes: number): string {
  if (minutes < 60) return `${Math.max(1, Math.round(minutes))} min`;
  return `${Math.round(minutes / 60)} h`;
}

/**
 * The chip for this moment, or null when the targets are all behind us (a page left open, or a
 * stale one), in which case the built line stays. `liveOverride` is the Live now machinery's
 * answer (live-client.ts, which can ask YouTube): when it says "not live" inside the clock's
 * window the chip stops saying "on now"; when it says "live" the chip agrees.
 */
export function chipText(targets: ChipTarget[], now: Date, liveOverride?: boolean): Chip | null {
  const { date: today, minutes } = churchNow(now);
  for (const t of targets) {
    // Minutes from now until the start: negative once it has begun.
    const until = daysBetween(today, t.date) * 1440 + t.start - minutes;
    if (until <= -LIVE_WINDOW_MINUTES && liveOverride !== true) continue;
    const clock = clockLabel(t.start);
    const inWindow = until <= LIVE_LEAD_MINUTES && until > -LIVE_WINDOW_MINUTES;
    const onNow =
      liveOverride === undefined ? inWindow : liveOverride && until <= LIVE_LEAD_MINUTES;
    if (onNow) return { state: 'on-now', text: 'Worship is on now' };
    if (until <= 0) return { state: 'today', text: `Worship today at ${clock}` };
    if (daysBetween(today, t.date) === 0) {
      return { state: 'today', text: `Worship today at ${clock}, starts in ${untilLabel(until)}` };
    }
    return { state: 'next', text: staticLine(t) };
  }
  return null;
}
