// Safe to edit by hand
// =============================================================================
// Sanity events -> the calendar the site already draws (2026-12-12)
// =============================================================================
// The church's events are typed in the Studio (src/sanity/schemaTypes/event.ts).
// Every place events show reads one list of
// CalendarEvent (src/lib/church-calendar.ts): the Events page, Home's This week,
// the Upcoming events section, the structured data. This file turns an event
// document into that same shape, so repeats, skipped dates, runs of weeks and
// "today's has finished" all come from the code that already does them.
//
// Pure: no network, no Sanity client, no clock (callers pass `now`). The
// build-time fetch is loadChurchEvents() in src/lib/church-feeds.ts.
//
// TIMES. A Sanity datetime is a UTC instant; churchClock() reads it as the wall
// clock in Hamilton, so a 7 pm event stays 7 pm across the DST change.
// =============================================================================

import {
  addDays,
  churchClock,
  CHURCH_TIME_ZONE,
  occurrences,
  weekday,
  type CalendarEvent,
  type IsoDay,
  type Occurrence,
  type Recurrence,
} from './church-calendar.ts';
import { placeWithAddress } from './church-facts.ts';
import type { IcsEvent, IcsLocalTime } from './ics.ts';
import { isSample } from './sample-content.ts';

/** The fields the build reads from an event document (EVENTS_QUERY projects these). */
export interface SanityEventDoc {
  _id: string;
  title?: string | null;
  slug?: string | null;
  start?: string | null;
  end?: string | null;
  allDay?: boolean | null;
  days?: number | null;
  location?: string | null;
  summary?: string | null;
  cancelled?: boolean | null;
  /** How people sign up (2026-12-13, the event panel in src/components/porch/EventPanel.astro). */
  signup?: 'none' | 'form' | 'link' | null;
  signupUrl?: string | null;
  repeats?: string | null;
  weekdays?: string[] | null;
  every?: number | null;
  endsOn?: string | null;
  skipDates?: string[] | null;
}

/** Every published event with a title and a start (drafts never reach the build). */
export const EVENTS_QUERY = `*[_type == "event" && defined(title) && defined(start) && !(_id in path("drafts.**"))]{
  _id, title, "slug": slug.current, start, end, allDay, days, location, summary, cancelled,
  signup, signupUrl, repeats, weekdays, every, endsOn, skipDates
}`;

const DAY_CODES = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

/** The page an event lives on, or undefined without a slug. */
export const eventHref = (slug?: string | null): string | undefined =>
  slug ? `/events/${slug}/` : undefined;

/** The repeat rule an editor's choices stand for, or null for a one-off. */
export function eventRecurrence(doc: SanityEventDoc, firstDay: IsoDay): Recurrence | null {
  const kind = doc.repeats ?? 'none';
  if (kind === 'none') return null;
  const interval = Math.max(1, Math.floor(doc.every ?? 1));
  const base: Recurrence = {
    freq: 'WEEKLY',
    interval,
    until: doc.endsOn || null,
    count: null,
    byDay: [],
    byDayOrdinal: [],
    byMonthDay: [],
  };
  if (kind === 'weekly') {
    const days = (doc.weekdays ?? []).map((d) => DAY_CODES.indexOf(d)).filter((d) => d >= 0);
    return { ...base, byDay: [...new Set(days)].sort() };
  }
  if (kind === 'monthlyDate') return { ...base, freq: 'MONTHLY' };
  if (kind === 'monthlyWeekday' || kind === 'monthlyLast') {
    const dom = Number(firstDay.slice(8, 10));
    // A fifth Tuesday is not in every month: read it as "the last Tuesday", which is.
    const nth = kind === 'monthlyLast' ? -1 : Math.ceil(dom / 7) > 4 ? -1 : Math.ceil(dom / 7);
    return { ...base, freq: 'MONTHLY', byDayOrdinal: [{ day: weekday(firstDay), nth }] };
  }
  return null;
}

/** One event document as a calendar event, or null when it has no usable start. */
export function toCalendarEvent(doc: SanityEventDoc): CalendarEvent | null {
  const startAt = doc.start ? new Date(doc.start) : null;
  if (!doc.title || !startAt || Number.isNaN(startAt.getTime())) return null;
  const start = churchClock(startAt);
  const allDay = !!doc.allDay;
  let duration: number | null = null;
  if (!allDay && doc.end) {
    const endAt = new Date(doc.end);
    const mins = Math.round((endAt.getTime() - startAt.getTime()) / 60_000);
    if (Number.isFinite(mins) && mins > 0) duration = mins;
  }
  const href = eventHref(doc.slug);
  // A sample event is drawn with its tag and never takes a sign-up (src/lib/sample-content.ts).
  const sample = isSample(doc._id);
  // A sign-up the event panel can offer: the form on the event's page, or the outside link.
  const signup = sample
    ? null
    : doc.signup === 'form' && href
      ? { kind: 'form' as const, url: `${href}#signup` }
      : doc.signup === 'link' && doc.signupUrl
        ? { kind: 'link' as const, url: doc.signupUrl }
        : null;
  return {
    uid: `event-${doc._id}`,
    title: doc.title.trim(),
    location: (doc.location ?? '').trim(),
    description: (doc.summary ?? '').trim(),
    date: start.date,
    startMinutes: allDay ? null : start.minutes,
    durationMinutes: duration,
    allDayDays: allDay ? Math.min(14, Math.max(1, Math.floor(doc.days ?? 1))) : 1,
    recurrence: eventRecurrence(doc, start.date),
    unreadRule: null,
    exdates: new Set((doc.skipDates ?? []).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))),
    cancelled: !!doc.cancelled,
    zone: 'UTC',
    ...(href ? { href } : {}),
    ...(signup ? { signup } : {}),
    ...(sample ? { sample: true } : {}),
  };
}

/** Every usable event document as calendar events. */
export const toCalendarEvents = (docs: SanityEventDoc[] | null | undefined): CalendarEvent[] =>
  (docs ?? []).map(toCalendarEvent).filter((e): e is CalendarEvent => e !== null);

/** How far ahead an event page looks for its next date. */
export const NEXT_LOOKAHEAD_DAYS = 400;

/** The dates still to come for one event (cancelled ones included, flagged), soonest first. */
export function upcomingDates(ev: CalendarEvent, now: Date, limit = 6): Occurrence[] {
  const clock = churchClock(now);
  return occurrences([ev], clock.date, addDays(clock.date, NEXT_LOOKAHEAD_DAYS), {
    includeCancelled: true,
  })
    .filter((o) => {
      if (o.date !== clock.date || o.startMinutes === null) return true;
      return o.startMinutes + (o.durationMinutes ?? 60) > clock.minutes;
    })
    .slice(0, limit);
}

/** Has this event anything still to come? A finished one-off stops building its page. */
export const hasUpcoming = (ev: CalendarEvent, now: Date): boolean =>
  upcomingDates(ev, now, 1).length > 0;

// ── The calendar file (/events.ics) ─────────────────────────────────────────

const hhmm = (m: number) =>
  `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

const ICS_DAY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];

/** RRULE text for a recurrence (the ics builder's own rule type has no ordinals). */
export function rruleText(r: Recurrence, firstDay: IsoDay): string {
  const parts = [`FREQ=${r.freq}`];
  if (r.interval > 1) parts.push(`INTERVAL=${r.interval}`);
  if (r.freq === 'WEEKLY') {
    const days = r.byDay.length ? r.byDay : [weekday(firstDay)];
    parts.push(`BYDAY=${days.map((d) => ICS_DAY[d]).join(',')}`);
  }
  if (r.byDayOrdinal.length) {
    parts.push(`BYDAY=${r.byDayOrdinal.map((o) => `${o.nth}${ICS_DAY[o.day]}`).join(',')}`);
  }
  // UNTIL as the end of that day, church time, written in UTC (RFC 5545 needs UTC with a TZID start).
  if (r.until) parts.push(`UNTIL=${r.until.replace(/-/g, '')}T235959Z`);
  return parts.join(';');
}

/**
 * The events as calendar-file entries, for /events.ics. Cancelled events are left out (a
 * subscriber's phone should not ring for them), and so are samples; `site` makes each event's
 * page a full URL.
 */
export function eventsIcs(
  events: CalendarEvent[],
  site: string,
  fallbackLocation = '',
): IcsEvent[] {
  return events
    .filter((ev) => !ev.cancelled && !ev.sample)
    .map((ev) => {
      const at = (date: IsoDay): IcsLocalTime =>
        ev.startMinutes === null
          ? { date }
          : { date, time: hhmm(ev.startMinutes), tzid: CHURCH_TIME_ZONE };
      const start = at(ev.date);
      const entry: IcsEvent = {
        uid: `${ev.uid}@${new URL(site).host}`,
        start,
        summary: ev.title,
        ...(ev.description ? { description: ev.description } : {}),
        ...(ev.location || fallbackLocation
          ? { location: placeWithAddress(ev.location, fallbackLocation) }
          : {}),
        ...(ev.href ? { url: new URL(ev.href, site).href } : {}),
      };
      if (ev.startMinutes === null) {
        entry.end = { date: addDays(ev.date, ev.allDayDays) };
      } else if (ev.durationMinutes) {
        entry.duration = `PT${ev.durationMinutes}M`;
      }
      if (ev.recurrence) {
        entry.rrule = rruleText(ev.recurrence, ev.date);
        if (ev.exdates.size) entry.exdate = [...ev.exdates].sort().map(at);
      }
      return entry;
    });
}

/** The two ways to put ONE event in a calendar (AddEvent.astro). */
export interface AddEventLinks {
  /** Google Calendar's own "add this" page, filled in. */
  google: string;
  /** The event's calendar file, which Apple Calendar and Outlook open. */
  file: string;
}

/**
 * "Add this event" (2027-01-01): links that add the one event, never the whole calendar. Null for
 * a sample, a cancelled event, or one with no page of its own (its file is built beside the page,
 * src/pages/events/[slug].ics.ts). Google gets the date on the row; the file holds every date of a
 * repeating event.
 */
export function addEventLinks(
  ev: Pick<
    Occurrence,
    'title' | 'date' | 'startMinutes' | 'durationMinutes' | 'allDayDays' | 'href' | 'sample'
  > &
    Partial<Pick<Occurrence, 'location' | 'description' | 'cancelled'>>,
  siteUrl: string,
  fallbackLocation = '',
): AddEventLinks | null {
  if (ev.sample || ev.cancelled || !ev.href) return null;
  const day = (d: IsoDay) => d.replace(/-/g, '');
  const at = (minutes: number) => {
    const d = addDays(ev.date, Math.floor(minutes / 1440));
    return `${day(d)}T${hhmm(minutes % 1440).replace(':', '')}00`;
  };
  // Google needs an end: an hour when the church gave none.
  const dates =
    ev.startMinutes === null
      ? `${day(ev.date)}/${day(addDays(ev.date, ev.allDayDays))}`
      : `${at(ev.startMinutes)}/${at(ev.startMinutes + (ev.durationMinutes ?? 60))}`;
  const page = new URL(ev.href, siteUrl).href;
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: ev.title,
    dates,
    ctz: CHURCH_TIME_ZONE,
    details: [ev.description, page].filter(Boolean).join('\n\n'),
  });
  const place = placeWithAddress(ev.location, fallbackLocation);
  if (place) q.set('location', place);
  return {
    google: `https://calendar.google.com/calendar/render?${q}`,
    file: `${ev.href.replace(/\/$/, '')}.ics`,
  };
}

/**
 * The address the "whole church calendar" buttons subscribe to: the site's own /events.ics once
 * any real event is on the calendar, else null (no buttons). Samples do not count: they are not in
 * the file. The Events page shows the buttons before then too, for the weekly gatherings in it.
 */
export function subscribeFeedUrl(
  events: CalendarEvent[] | null | undefined,
  siteUrl: string,
): string | null {
  return events?.some((ev) => !ev.sample) ? new URL('/events.ics', siteUrl).href : null;
}
