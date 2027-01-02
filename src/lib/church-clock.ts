// Safe to edit by hand
// The church's clock: what day and minute it is in Hamilton, how a start time is written, and how long around worship
// counts as "on now". Nothing here reads Church facts, and nothing here may import church-facts.ts: the "This Sunday"
// chip runs in the browser on this file and sunday-chip-words.ts alone. When it asked church-facts.ts for two small
// functions, every visitor to Plan your visit was sent all of it (2027-01-02, tests/page-weight.spec.ts).

export const CHURCH_TIME_ZONE = 'America/New_York';

/** "Live now" starts this many minutes before worship... */
export const LIVE_LEAD_MINUTES = 5;
/** ...and lasts this long after it starts (the hour plus the time a service runs over). */
export const LIVE_WINDOW_MINUTES = 80;

/** 585 -> "9:45 am", 660 -> "11:00 am", 720 -> "12:00 pm". */
export function clockLabel(minutes: number): string {
  const h = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
}

const DAY_FMT = new Intl.DateTimeFormat('en-CA', {
  timeZone: CHURCH_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});
const CLOCK_FMT = new Intl.DateTimeFormat('en-US', {
  timeZone: CHURCH_TIME_ZONE,
  hour: 'numeric',
  minute: 'numeric',
  hourCycle: 'h23',
});

/** Today (YYYY-MM-DD) and minutes since midnight on the church's clock. */
export function churchNow(now: Date): { date: string; minutes: number } {
  const parts = CLOCK_FMT.formatToParts(now);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  return { date: DAY_FMT.format(now), minutes: get('hour') * 60 + get('minute') };
}
