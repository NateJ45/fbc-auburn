// Safe to edit by hand
// "Live now", the browser's half: the two windows around worship, read on the church's own clock, and what to make of
// YouTube's answer. live-service.ts says what the windows are for and passes these on to the pages and the tests.
//
// Scripts on a page import from here. Nothing here may import church-facts.ts or anything that reads it
// (browser-imports.test.ts checks): the Live now banner is on every page.

import { CHURCH_TIME_ZONE, LIVE_LEAD_MINUTES, LIVE_WINDOW_MINUTES } from './church-clock.ts';

export { LIVE_LEAD_MINUTES, LIVE_WINDOW_MINUTES };

/** Ask YouTube from this long before worship starts... */
export const CHECK_BEFORE_MINUTES = 60;
/** ...until this long after it starts. */
export const CHECK_AFTER_MINUTES = 135;
/** An answer older than this is ignored, and the clock decides again. */
export const STATUS_FRESH_MS = 150_000;

/** Minutes since Sunday 00:00 on the wall clock of `timeZone`. */
export function weekMinutesIn(now: Date, timeZone: string = CHURCH_TIME_ZONE): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
    hour: 'numeric',
    minute: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
  return day * 1440 + Number(get('hour')) * 60 + Number(get('minute'));
}

/** True inside the live window: Sunday, worship start minus the lead, plus the window. */
export function isLiveNow(now: Date, start: number | null): boolean {
  if (start === null) return false;
  const t = weekMinutesIn(now);
  return t >= start - LIVE_LEAD_MINUTES && t < start + LIVE_WINDOW_MINUTES;
}

/** Is it worth asking YouTube now? Sunday, around worship, church time. */
export function inCheckWindow(now: Date, start: number | null): boolean {
  if (start === null) return false;
  const t = weekMinutesIn(now);
  return t >= start - CHECK_BEFORE_MINUTES && t < start + CHECK_AFTER_MINUTES;
}

/** What the browser keeps of /api/live-status's last answer. */
export interface ClientLiveStatus {
  status: 'live' | 'not-live' | 'unknown';
  /** The live video, when YouTube named one. Only ever a youtube.com URL. */
  url?: string;
  /** Date.now() when the answer arrived. */
  at: number;
}

/** Only a youtube.com watch address may replace a link's own. */
export function safeLiveUrl(url: unknown): string | undefined {
  return typeof url === 'string' && /^https:\/\/(www\.)?youtube\.com\/[\w?=&/.-]+$/.test(url)
    ? url
    : undefined;
}

/**
 * The live state: the endpoint's answer while it is fresh and we are inside the check window,
 * else the clock. `href` is set only when the endpoint named the live video.
 */
export function liveState(
  now: Date,
  start: number | null,
  status: ClientLiveStatus | null | undefined,
): { live: boolean; href?: string } {
  const age = status ? now.getTime() - status.at : -1;
  if (status && age >= 0 && age < STATUS_FRESH_MS && inCheckWindow(now, start)) {
    if (status.status === 'live') return { live: true, href: safeLiveUrl(status.url) };
    if (status.status === 'not-live') return { live: false };
  }
  return { live: isLiveNow(now, start) };
}
