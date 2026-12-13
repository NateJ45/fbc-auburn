// Safe to edit by hand
// =============================================================================
// /api/rsvp-calendar/?event=<event name> - the calendar file for an RSVP'd event
// =============================================================================
// The "Add it to my calendar" link in an RSVP confirmation email. Looks up the
// PUBLISHED rsvpSection blocks with that event name and answers with a .ics
// (src/lib/rsvp-calendar.ts) whose UID is stable, so a second download updates
// the same calendar entry. No personal data is read or stored; a wrong or
// unknown name is a plain 404.
// =============================================================================
import type { APIRoute } from 'astro';
import { site } from '@/data/site';
import { pickRsvpEvent, rsvpIcs } from '@/lib/rsvp-calendar';
import { sanityFetch } from '@/lib/sanity';

export const prerender = false;

const BLOCK = `_type == "rsvpSection" && eventName == $name`;

export const GET: APIRoute = async ({ url }) => {
  const name = (url.searchParams.get('event') ?? '').trim().slice(0, 120);
  if (!name) return new Response('Not found', { status: 404 });
  const rows = await sanityFetch<{ _id: string; blocks: unknown[] }>(
    `*[!(_id in path("drafts.**")) && (defined(pageBuilder) || defined(additionalSections) || defined(section))]{
      _id,
      "blocks": [
        ...coalesce(pageBuilder[${BLOCK}], []),
        ...coalesce(additionalSections[${BLOCK}], []),
        ...coalesce(section[${BLOCK}], [])
      ]
    }[count(blocks) > 0]`,
    { name },
    [],
  ).catch(() => []);
  const ev = pickRsvpEvent(rows, Date.now());
  const body = ev ? rsvpIcs(ev, new Date(), site.url) : null;
  if (!body) return new Response('Not found', { status: 404 });
  return new Response(body, {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': 'inline; filename="event.ics"',
      'Cache-Control': 'public, max-age=300',
    },
  });
};
