// Safe to edit by hand
// The "This Sunday" status chip's words (2026-12-13; Details reference: Interfere's footer status
// pill). Pure functions, so the unit tests can pin the clock, daylight saving and the Sunday edge
// times (src/lib/sunday-chip.test.ts).
//
// Two halves, the browser's in sunday-chip-words.ts (so a page is not sent the whole of church-facts.ts for it):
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

import { addDays, dayPlan, thisSunday, type ChurchFacts } from './church-facts.ts';
import type { ChipTarget } from './sunday-chip-words.ts';

export * from './sunday-chip-words.ts';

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
