// scaffold-file: events
// Safe to edit by hand
// /events/<slug>.ics: one event as a calendar file (2027-01-01), for "Add this event"
// (src/components/porch/AddEvent.astro). A real address rather than a file made in the page, so an
// iPhone opens its own "Add to Calendar" sheet. A repeating event carries its rule, so adding it
// adds every date. None for a sample or a cancelled event (eventsIcs leaves them out).
import type { APIRoute, GetStaticPaths } from 'astro';
import { site } from '@/data/site';
import { getChurchFacts } from '@/lib/church-data';
import { churchDataNow, loadEventDocs } from '@/lib/church-feeds';
import { eventPlace } from '@/lib/builder-blocks';
import { buildIcs } from '@/lib/ics';
import { eventsIcs, hasUpcoming, toCalendarEvent } from '@/lib/sanity-events';
import { buildableAddress } from '@/lib/web-address';

export const getStaticPaths: GetStaticPaths = async () => {
  const now = churchDataNow();
  return ((await loadEventDocs()) ?? []).flatMap((d) => {
    const ev = d.slug && buildableAddress(d.slug) ? toCalendarEvent(d) : null;
    return ev && !ev.sample && !ev.cancelled && hasUpcoming(ev, now)
      ? [{ params: { slug: d.slug! }, props: { ev } }]
      : [];
  });
};

export const GET: APIRoute = async ({ props }) => {
  const church = eventPlace(null, (await getChurchFacts()).address);
  const body = buildIcs({
    prodId: '-//fbc-auburn//event//EN',
    now: churchDataNow(),
    events: eventsIcs([props.ev], site.url, church?.confirmed ? church.oneLine : ''),
  });
  return new Response(body, { headers: { 'Content-Type': 'text/calendar; charset=utf-8' } });
};
