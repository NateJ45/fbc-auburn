// Safe to edit by hand
// =============================================================================
// rsvp-calendar - the .ics behind "Add it to my calendar" in an RSVP email
// =============================================================================
// Pure. An RSVP'd event becomes one calendar entry whose UID is built from the
// event's own key (page id + block key), so opening the link again after the
// church moves the time UPDATES the same entry instead of adding a second one.
// The route is src/pages/api/rsvp-calendar.ts; the link is written by
// auburn-mail.ts (rsvpCalendarUrl). No invitation is sent and no address is
// stored: it is a plain calendar file, like /sunday.ics.
// Imports are relative with .ts endings so node --test can load it.
// =============================================================================
import { buildIcs } from './ics.ts';
import { normalizeRsvpBlock, type RsvpEvent } from './mail-rsvp.ts';

/** The calendar file for one RSVP event, or null when it has no start time. */
export function rsvpIcs(ev: RsvpEvent, now: Date, siteUrl: string): string | null {
  if (!ev.startsAt) return null;
  const host = new URL(siteUrl).hostname;
  return buildIcs({
    prodId: '-//fbc-auburn//rsvp//EN',
    now,
    events: [
      {
        // Stable: same event, same entry, however many times the file is opened.
        uid: `rsvp-${ev.key.replace(/[^A-Za-z0-9_-]+/g, '-')}@${host}`,
        start: new Date(ev.startsAt),
        duration: 'PT1H',
        summary: ev.name,
        location: ev.where || undefined,
        description: 'You replied to this event on the church website.',
        url: `${siteUrl.replace(/\/+$/, '')}/`,
      },
    ],
  });
}

/** Of the blocks that carry this event's name, the next one still to come (else the latest). */
export function pickRsvpEvent(
  rows: Array<{ _id: string; blocks: unknown[] }>,
  now: number,
): RsvpEvent | null {
  const events: RsvpEvent[] = [];
  for (const row of rows) {
    for (const b of row.blocks ?? []) {
      const ev = normalizeRsvpBlock(b, row._id.replace(/^drafts\./, ''));
      if (ev) events.push(ev);
    }
  }
  const at = (e: RsvpEvent) => (e.startsAt ? Date.parse(e.startsAt) : 0);
  const upcoming = events.filter((e) => at(e) >= now).sort((x, y) => at(x) - at(y));
  return upcoming[0] ?? events.sort((x, y) => at(y) - at(x))[0] ?? null;
}
