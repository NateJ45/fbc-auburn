// scaffold-file: events
// Safe to edit by hand
// /events.ics: the church's events as a calendar people can subscribe to (2026-12-12). Built at
// build time from the same list the Events page draws (loadChurchEvents: the events typed in the
// Studio, plus any iCal feed still set), so a phone that subscribes picks up new events as the
// site rebuilds. Cancelled events are left out; an event with no place gets the church's address.
// The "Add to your calendar" buttons use this when Site settings names no other feed
// (SubscribeButtons.astro, CalendarSubscribeBlock.astro).
import type { APIRoute } from 'astro';
import { site } from '@/data/site';
import { getChurchFacts } from '@/lib/church-data';
import { churchDataNow, loadChurchEvents } from '@/lib/church-feeds';
import { eventPlace } from '@/lib/builder-blocks';
import { buildIcs } from '@/lib/ics';
import { eventsIcs } from '@/lib/sanity-events';

export const GET: APIRoute = async () => {
  const facts = await getChurchFacts();
  const events = (await loadChurchEvents(facts)) ?? [];
  const church = eventPlace(null, facts.address);
  const body = buildIcs({
    prodId: '-//fbc-auburn//events//EN',
    name: `${site.name} events`,
    now: churchDataNow(),
    events: eventsIcs(events, site.url, church?.confirmed ? church.oneLine : ''),
  });
  return new Response(body, { headers: { 'Content-Type': 'text/calendar; charset=utf-8' } });
};
