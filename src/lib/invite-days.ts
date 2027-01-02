// Safe to edit by hand
// =============================================================================
// invite-days.ts - what a member can invite a friend to, from Church facts and the calendar
// =============================================================================
// FBC Auburn only, build time. Nothing about a service is typed here: the days, times, what happens
// and the address all come from Site settings > Church facts, with any "A different Sunday" change
// already made, and events from Events. A day that is called off is skipped, and a sample event
// (src/lib/sample-content.ts) is never offered, so nobody is invited to something that is not on.
//
// The words are the church's own, in the Studio on the page Invite a friend. INVITE_WORDS are what a
// box left empty falls back to.

import { nextEvents, whatsOn, whenLine as eventWhen } from './church-calendar.ts';
import type { CalendarEvent, DatedItem } from './church-calendar.ts';
import {
  SUNDAY_GRACE_MINUTES,
  addDays,
  changeSummary,
  churchIso,
  churchNow,
  clockLabel,
  dayPlan,
  dayTitle,
  monthDay,
  plain,
  weekdayOf,
} from './church-facts.ts';
import type { ChurchFacts } from './church-facts.ts';
import { COME_PATH, COME_WEDNESDAY_PATH, INVITE_WORDS } from './invite.ts';
import type { InviteChoice, InviteDay } from './invite.ts';

export type InviteWords = { [K in keyof typeof INVITE_WORDS]?: string | null };

const SUNDAY = 0;
const WEDNESDAY = 3;
/** How many dates to hand the browser, so the page stays right until the next build. */
const DATES = 3;
const WEEKS = 8;
/** How long after the last thing starts an evening counts as still on, when no end is given. */
const EVENING_MINUTES = 90;

type Facts = Pick<ChurchFacts, 'serviceTimes'> & Partial<Pick<ChurchFacts, 'timeChanges'>>;

/** The one a friend is asked to on a Sunday: worship, or whatever comes last. */
export const mainSunday = <T extends { label: string }>(services: readonly T[]): T | undefined =>
  services.find((s) => /worship/i.test(s.label)) ?? services[services.length - 1];

/** A date at the church, with what the friend's page says about it. */
export interface ChurchDay extends InviteDay {
  date: string;
  /** Everything that meets, by time. */
  services: { label: string; time: string; note: string; main: boolean }[];
  /** "7:00 pm", when the church has said when an evening ends. */
  home: string;
  /** What is different that day: "Worship at 10:30 am instead of 11:00 am." '' when nothing is. */
  change: string;
  /** What was called off just before it: "There is no service on Sunday, January 3." '' mostly. */
  missed: string;
}

/** One date, or null when nothing meets. */
function inviteDay(facts: Facts, date: string, missed: string): ChurchDay | null {
  const plan = dayPlan(facts, date);
  const { services } = plan;
  if (!services.length) return null;
  const sunday = weekdayOf(date) === SUNDAY;
  const last = services[services.length - 1];
  const start = sunday ? (mainSunday(services) ?? services[0]) : services[0];
  const over = last.minutes + (sunday ? SUNDAY_GRACE_MINUTES : EVENING_MINUTES);
  return {
    date,
    day: `${dayTitle(date)}, ${monthDay(date)}`,
    time: start.timeLabel,
    starts: churchIso(date, start.minutes),
    over: churchIso(date, Math.min(over, 23 * 60 + 59)),
    // An evening has a few parts, so the card says what they are. On a Sunday the title says it all.
    plan: sunday
      ? []
      : services.map((s, i) =>
          i === 0 ? plain(s.label) : `then ${plain(s.label)} at ${s.timeLabel}`,
        ),
    usual: !missed,
    missed,
    change: plan.changed ? changeSummary(plan) : '',
    services: services.map((s) => ({
      label: plain(s.label),
      time: s.timeLabel,
      note: plain(s.note),
      main: s === start,
    })),
    home: services.map((s) => s.homeLabel).find(Boolean) ?? '',
  };
}

/** The next dates a weekday's gathering really happens, soonest first. */
export function inviteDays(facts: Facts, dayIndex: number, now: Date, count = DATES): ChurchDay[] {
  const today = churchNow(now).date;
  let date = addDays(today, (dayIndex - weekdayOf(today) + 7) % 7);
  const out: ChurchDay[] = [];
  let missed = '';
  for (let week = 0; week < WEEKS && out.length < count; week++, date = addDays(date, 7)) {
    const day = inviteDay(facts, date, missed);
    missed = day ? '' : calledOff(facts, date);
    if (day) out.push(day);
  }
  return out;
}

/** A day with nothing on, in words, with the church's own reason when it gave one. */
function calledOff(facts: Facts, date: string): string {
  const what = weekdayOf(date) === SUNDAY ? 'There is no service' : 'There is nothing';
  const why = dayPlan(facts, date).notes.map((n) => (/[.!?]$/.test(n) ? n : `${n}.`));
  return [`${what} on ${dayTitle(date)}, ${monthDay(date)}.`, ...why].join(' ');
}

/** One answer on the friend's page. */
export interface FriendAnswer {
  question: string;
  answer: string;
  detail: string;
}

/** The most answers a friend reads before the page stops being a short one. */
export const FRIEND_ANSWERS_MAX = 4;
const ABOUT_DOOR = /\b(door|park|parking|go in|come in|entrance)\b/i;
const ABOUT_WEDNESDAY = /\b(mid-?week|wednesdays?)\b/i;
const ABOUT_CLOTHES = /\b(wear|dress|clothes)\b/i;

/**
 * What a friend reads under the address: the answers typed on Plan your visit, in an order that
 * follows the address (which door first). They are written about a Sunday, so a Wednesday page keeps
 * only the one about clothes, and says which door only when the church has typed it for Wednesdays.
 */
export function friendAnswers(
  rows:
    | { question?: string | null; answer?: string | null; detail?: string | null }[]
    | null
    | undefined,
  evening = false,
  eveningDoor: string | null | undefined = '',
): FriendAnswer[] {
  const all = (rows ?? [])
    .map((r) => ({
      question: plain(r.question),
      answer: plain(r.answer),
      detail: plain(r.detail),
    }))
    .filter((r) => r.question && r.answer);
  if (evening) {
    const door = plain(eveningDoor);
    return [
      ...(door ? [{ question: 'Which door do I use?', answer: door, detail: '' }] : []),
      ...all.filter((r) => ABOUT_CLOTHES.test(r.question)),
    ];
  }
  const sunday = all.filter((r) => !ABOUT_WEDNESDAY.test(r.question));
  return [
    ...sunday.filter((r) => ABOUT_DOOR.test(r.question)),
    ...sunday.filter((r) => !ABOUT_DOOR.test(r.question)),
  ].slice(0, FRIEND_ANSWERS_MAX);
}

/** True when the answers say people come in at the front, so the picture may point at those doors. */
export const atFrontDoors = (answers: readonly FriendAnswer[]): boolean =>
  answers.some(
    (r) => ABOUT_DOOR.test(r.question) && /\bfront doors?\b/i.test(`${r.answer} ${r.detail}`),
  );

/** Only what the browser needs of a date. */
const slim = ({ day, time, starts, over, plan, usual }: InviteDay): InviteDay => ({
  day,
  time,
  starts,
  over,
  plan,
  usual,
});

/** Words typed as an event's place that mean a room in this building, so the church's address still
 *  goes under them. Anything else typed there is somewhere else, and its own words stand alone. */
const ROOM =
  /^(the )?(fellowship hall|sanctuary|auditorium|basement|lower level|kitchen|parking lot|front lawn|lawn|classrooms?|church)$/i;

/** The slug of an event's own page: "/events/vbs/" is "vbs". */
const eventSlug = (href: string): string => href.replace(/\/+$/, '').split('/').pop() ?? '';

/** One date of an event: what the invitation and its share card (share-card.ts) need of it. */
export type EventDate = Pick<
  DatedItem,
  'date' | 'startMinutes' | 'durationMinutes' | 'allDayDays'
> & {
  through?: DatedItem['through'];
};

/** An evening starts at six: the card is drawn with the lights on. */
const EVENING_FROM = 18 * 60;

/** Where an event is, line by line: a room in this building has the church's own lines under it. */
export function eventPlace(location: string | null | undefined, church: string[]): string[] {
  const where = plain(location);
  if (!where) return church;
  return ROOM.test(where) ? [where, ...church] : where.split(/\r?\n/);
}

export function eventDay(ev: EventDate): InviteDay {
  const start = ev.startMinutes;
  const end = start === null ? 23 * 60 + 59 : start + (ev.durationMinutes ?? EVENING_MINUTES);
  const last = ev.allDayDays > 1 ? addDays(ev.date, ev.allDayDays - 1) : ev.date;
  return {
    day: eventWhen({ ...ev, through: ev.through ?? null }),
    time: start === null ? '' : clockLabel(start),
    starts: churchIso(ev.date, start ?? 23 * 60 + 59),
    over: churchIso(last, Math.min(end, 23 * 60 + 59)),
    plan: [],
    usual: true,
  };
}

const typed = (v: string | null | undefined, fallback: string): string => plain(v) || fallback;

/**
 * Everything a friend can be asked to, this Sunday first. An event somewhere else names that place
 * and not the church's address.
 */
export function inviteChoices(opts: {
  facts: Facts & Pick<ChurchFacts, 'address'>;
  events: CalendarEvent[] | null;
  now: Date;
  churchName: string;
  words?: InviteWords | null;
}): InviteChoice[] {
  const { facts, events, now, churchName } = opts;
  const w = opts.words ?? {};
  const street = facts.address ? [`${facts.address.street}, ${facts.address.city}`] : [];
  const place = [churchName, ...street];
  const out: InviteChoice[] = [];

  const sundays = inviteDays(facts, SUNDAY, now);
  if (sundays.length)
    out.push({
      id: 'sunday',
      kind: 'sunday',
      label: 'This Sunday',
      look: 'morning',
      path: COME_PATH,
      title: typed(w.sundayCard, INVITE_WORDS.sundayCard),
      words: typed(w.sundayWords, INVITE_WORDS.sundayWords),
      place,
      days: sundays.map(slim),
    });

  const evenings = inviteDays(facts, WEDNESDAY, now);
  if (evenings.length)
    out.push({
      id: 'wednesday',
      kind: 'wednesday',
      label: 'Wednesday night',
      look: 'evening',
      path: COME_WEDNESDAY_PATH,
      title: typed(w.wednesdayCard, INVITE_WORDS.wednesdayCard),
      words: typed(w.wednesdayWords, INVITE_WORDS.wednesdayWords),
      place,
      days: evenings.map(slim),
    });

  const coming = events ? nextEvents(whatsOn(events, now), 50) : [];
  for (const ev of coming) {
    if (ev.sample || !ev.href) continue;
    const id = eventSlug(ev.href);
    // One button for an event that repeats: its next date.
    if (!id || out.some((c) => c.id === id)) continue;
    out.push({
      id,
      kind: 'event',
      label: plain(ev.title),
      look: (ev.startMinutes ?? 0) >= EVENING_FROM ? 'evening' : 'event',
      path: ev.href,
      lead: typed(w.eventCard, INVITE_WORDS.eventCard),
      title: plain(ev.title),
      words: typed(w.eventWords, INVITE_WORDS.eventWords),
      place: eventPlace(ev.location, place),
      days: [eventDay(ev)],
    });
  }
  return out;
}
