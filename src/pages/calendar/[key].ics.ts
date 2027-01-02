// Safe to edit by hand
// /calendar/<key>.ics: a weekly gathering for somebody's own calendar, built at build time from Site
// settings > Church facts > Service times, one weekly event from its next date. Two kinds of key:
// one gathering ("worship", the "Every week" list, audit 2026-10-25), and a whole weekday
// ("every-wednesday", 2027-01-02: "Add every Wednesday to my calendar" on the Events page). Only a
// CONFIRMED time gets a file: we never put a provisional time in someone's calendar, and the links
// hide until the box is ticked. /sunday.ics stays the all-Sundays file.
import type { APIRoute, GetStaticPaths } from 'astro';
import { site } from '@/data/site';
import { getChurchFacts } from '@/lib/church-data';
import { churchDataNow } from '@/lib/church-feeds';
import { gatheringIcs, weekdayIcs, weekdayKey } from '@/lib/gatherings';

const WEEKDAYS = [0, 1, 2, 3, 4, 5, 6];

export const getStaticPaths: GetStaticPaths = async () => {
  const confirmed = (await getChurchFacts()).serviceTimes.filter((s) => s.confirmed);
  const keys = new Set([
    ...confirmed.filter((s) => /^[a-z0-9-]+$/i.test(s.key)).map((s) => s.key),
    ...confirmed.filter((s) => s.dayIndex !== 0).map((s) => weekdayKey(s.dayIndex)),
  ]);
  return [...keys].map((key) => ({ params: { key } }));
};

export const GET: APIRoute = async ({ params }) => {
  const facts = { ...(await getChurchFacts()), title: site.name };
  const key = String(params.key);
  const day = WEEKDAYS.find((d) => weekdayKey(d) === key);
  const body =
    day === undefined
      ? gatheringIcs(facts, key, churchDataNow(), site.url)
      : weekdayIcs(facts, day, churchDataNow(), site.url);
  if (!body) return new Response('Not found', { status: 404 });
  return new Response(body, { headers: { 'Content-Type': 'text/calendar; charset=utf-8' } });
};
