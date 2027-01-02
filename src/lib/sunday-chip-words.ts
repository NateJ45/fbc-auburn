// Safe to edit by hand
// The "This Sunday" chip's sentence, the half that runs in the browser (see sunday-chip.ts, which works out the two
// Sundays while the site is built). It imports church-clock.ts and nothing else, on purpose.
import { LIVE_LEAD_MINUTES, LIVE_WINDOW_MINUTES, churchNow, clockLabel } from './church-clock.ts';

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
