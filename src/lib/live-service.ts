// Safe to edit by hand
// Is Sunday worship streaming right now? (2026-10-24, ported from First Baptist Muncie's
// src/lib/live-service.ts, 2026-09-24.)
//
// The site is static, so every page is built saying nothing about "live". In the browser,
// src/lib/live-client.ts asks liveState() once a minute and, only inside the window, shows the
// Live now banner (components/church/LiveBanner.astro), the Live tag on Home's watch card and the
// phone menu's Live now row. Without JavaScript nothing claims to be live, which is always true
// enough.
//
// THE WINDOW. Worship is the LAST Sunday gathering in Church facts > Service times (Sunday School
// comes first and is not streamed). "Live now" shows from 5 minutes before it starts to 80 minutes
// after, read on the CHURCH's wall clock (America/New_York), not the visitor's: a visitor in
// California at 8:00 their time is watching the 11:00 service. The zone's own wall clock (via
// Intl) is also what makes daylight saving a non-event.
//
// A REAL "LIVE NOW", ONCE THERE IS A YOUTUBE CHANNEL. The window is a guess about the clock.
// With a YouTube channel id in Church facts, the browser also asks /api/live-status
// (src/lib/live-status.ts) whether the channel is actually on air, inside a wider CHECK window
// (an hour before to 135 minutes after the start), at most once a minute. Its answer, while
// fresh, overrides the clock: 'live' shows Live now (and links to the live video), 'not-live'
// hides it even at 11:10, 'unknown' (no key, YouTube failing) leaves the clock in charge.
// Facebook offers no keyless way to ask, so on Facebook the clock always decides.

import { thisSunday, type ChurchFacts } from './church-facts.ts';

// The browser's half lives in live-clock.ts, which reads nothing but the clock. A script on a page
// imports it from there, never from here: this file needs church-facts.ts, and every page carries the
// Live now banner, so one import here was church-facts.ts for every visitor (2027-01-02).
export {
  CHECK_AFTER_MINUTES,
  CHECK_BEFORE_MINUTES,
  LIVE_LEAD_MINUTES,
  LIVE_WINDOW_MINUTES,
  STATUS_FRESH_MS,
  inCheckWindow,
  isLiveNow,
  liveState,
  safeLiveUrl,
  weekMinutesIn,
  type ClientLiveStatus,
} from './live-clock.ts';

/**
 * The site's own watch panel, at the top of Sermons (2027-01-01). Every "Watch live" on the site goes
 * here, never straight to Facebook: Facebook shows people who are not logged in "This content isn't
 * available right now", and a link that ends there reads as a church that has closed. The panel says
 * when to watch, offers every place worship streams, and says who will ask for a log-in.
 */
export const WATCH_PATH = '/sermons/#live';

/** A place Sunday worship streams, for the panel's links. */
export interface WatchPlace {
  name: string;
  href: string;
  /** It will ask the visitor to log in first. */
  login: boolean;
}

/** Where worship streams, best first: the live stream link (or the Facebook page), then TikTok. */
export function watchPlaces(
  facts: Pick<ChurchFacts, 'liveUrl' | 'liveVia' | 'tiktokUrl' | 'facebookLogin'>,
): WatchPlace[] {
  const places: WatchPlace[] = [];
  if (facts.liveUrl)
    places.push({
      name: facts.liveVia ?? 'The live stream',
      href: facts.liveUrl,
      login: facts.liveVia === 'Facebook' && facts.facebookLogin,
    });
  if (facts.tiktokUrl && facts.tiktokUrl !== facts.liveUrl)
    places.push({ name: 'TikTok', href: facts.tiktokUrl, login: false });
  return places;
}

/** What the pages carry for the browser: everything live-client.ts needs, derived at build. */
export interface WatchLive {
  /** The site's own watch panel (WATCH_PATH); a live YouTube video replaces it while on air. */
  href: string;
  /** 'YouTube', 'Facebook' or null, for the words. */
  via: 'YouTube' | 'Facebook' | null;
  /** Worship's start, minutes after midnight church time, or null (no Sunday gathering set). */
  start: number | null;
  /** Ask /api/live-status? Only with a YouTube channel to ask about. */
  check: boolean;
}

/** Worship's start: the last Sunday gathering, in minutes after midnight, or null. */
export function worshipStart(facts: Pick<ChurchFacts, 'serviceTimes'>): number | null {
  const sunday = facts.serviceTimes.filter((s) => s.dayIndex === 0).map((s) => s.minutes);
  return sunday.length ? Math.max(...sunday) : null;
}

/**
 * Worship's start on the coming Sunday (A different Sunday, 2026-10-26): the usual start, or the
 * new time when that Sunday moves it, or null when worship is cancelled that Sunday. The site
 * rebuilds every morning, so the Live now banner keys on the right time for the right Sunday.
 */
export function worshipStartThisSunday(
  facts: Pick<ChurchFacts, 'serviceTimes'> & Partial<Pick<ChurchFacts, 'timeChanges'>>,
  now: Date,
): number | null {
  const usual = worshipStart(facts);
  const sunday = thisSunday(facts, now);
  if (usual === null || !sunday?.changed) return usual;
  const streamed = sunday.regular.find((s) => s.minutes === usual);
  const thatDay = streamed ? sunday.services.find((s) => s.key === streamed.key) : null;
  return thatDay ? thatDay.minutes : null;
}

/** The live settings for the pages, or null when there is nowhere to watch. */
export function watchLive(
  facts: Pick<ChurchFacts, 'serviceTimes' | 'liveUrl' | 'liveVia' | 'youtubeChannelId'>,
): WatchLive | null {
  if (!facts.liveUrl) return null;
  return {
    href: WATCH_PATH,
    via: facts.liveVia,
    start: worshipStart(facts),
    check: Boolean(facts.youtubeChannelId),
  };
}

/** "Watch live on Facebook", "Watch live on YouTube", or "Watch live". */
export function watchLabel(via: WatchLive['via']): string {
  return via ? `Watch live on ${via}` : 'Watch live';
}
