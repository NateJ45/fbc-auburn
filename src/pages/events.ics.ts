// scaffold-file: events
// Safe to edit by hand
// /events.ics: the whole church calendar, to follow on a phone (2026-12-12). Built at build time
// from the same lists the Events page draws: the weekly gatherings in Church facts whose times are
// confirmed (since 2027-01-01; "the whole calendar" has to have Sunday in it) and the events typed
// in the Studio (loadChurchEvents), so a phone that follows it picks up new events as the site
// rebuilds. Cancelled events and samples are left out; an event with no place gets the church's
// address. The "whole church calendar" buttons follow it (SubscribeButtons.astro).
import type { APIRoute } from 'astro';
import { site } from '@/data/site';
import { getChurchFacts } from '@/lib/church-data';
import { churchDataNow, loadChurchEvents } from '@/lib/church-feeds';
import { eventPlace } from '@/lib/builder-blocks';
import { gatheringIcsEvents } from '@/lib/gatherings';
import { buildIcs } from '@/lib/ics';
import { eventsIcs } from '@/lib/sanity-events';

export const GET: APIRoute = async () => {
  const facts = await getChurchFacts();
  const events = (await loadChurchEvents()) ?? [];
  const church = eventPlace(null, facts.address);
  const now = churchDataNow();
  const body = buildIcs({
    prodId: '-//fbc-auburn//events//EN',
    name: site.name,
    now,
    events: [
      ...facts.serviceTimes.flatMap((s) =>
        gatheringIcsEvents({ ...facts, title: site.name }, s.key, now, site.url),
      ),
      ...eventsIcs(events, site.url, church?.confirmed ? church.oneLine : ''),
    ],
  });
  return new Response(body, { headers: { 'Content-Type': 'text/calendar; charset=utf-8' } });
};
