// Safe to edit by hand
// =============================================================================
// invite.ts - the words, the link and the name of an invitation (2027-01-02)
// =============================================================================
// FBC Auburn only. A member makes an invitation at /invite/ and sends it from their own phone; the
// friend opens /come/ (this Sunday), /come/wednesday/ or an event's own page. Nothing here imports
// anything, so the browser gets only these few functions; the days and times are worked out from
// Church facts at build time (src/lib/invite-days.ts).
//
// THE NAME. It rides after the # in the link (#from=Ruth). Browsers never send that part to a server,
// so the church's own server never sees who invited whom. It is a first name, not a message: letters,
// spaces, hyphens and apostrophes, 24 at most, written as plain text. Anything else is ignored and
// the page says "You're invited." src/scripts/invite-greeting.js is the other half: it reads the name,
// takes it out of the address, and holds the same rule (invite.test.ts runs both on the same list).
//
// Nothing is ever sent by the site. "Send by text" and "Send by email" open the person's own app.

import type { CardLook } from './invite-card.ts';

/** The words an invitation starts with. Sentence case, the way a person would say it. */
export const INVITE_WORDS = {
  heading: 'Invite a friend',
  intro: 'Pick a day, add your name if you like, and send it to someone you know.',
  sundayCard: 'Come with me this Sunday.',
  sundayWords:
    "Hi! Would you come to church with me this Sunday? I'd love to have you sit with me.",
  wednesdayCard: 'Come to dinner with me.',
  wednesdayWords:
    "Hi! Would you come to dinner at my church with me on Wednesday night? I'd love to have you at our table.",
  eventCard: 'Come with me to',
  eventWords: "Hi! We have something coming up at church, and I'd love for you to come with me.",
} as const;

/** The words on the page a friend opens. */
export const WELCOME_WORDS = {
  heading: 'You’re invited.',
  sundayLine: 'would love to see you this Sunday.',
  wednesdayLine: 'would love to see you Wednesday night.',
} as const;

/** The pages a friend can open. */
export const COME_PATH = '/come/';
export const COME_WEDNESDAY_PATH = '/come/wednesday/';
/** The page a member uses. Unpublished in the Studio, it and every link to it go. */
export const INVITE_PATH = '/invite/';

export const INVITE_NAME_MAX = 24;
const NAME = /^\p{L}[\p{L}\p{M}'’ -]*$/u;

/** A name from a link, or '' when it is anything but a short plain name. */
export function inviteName(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const name = raw.normalize('NFC').replace(/ {2,}/g, ' ').trim();
  return [...name].length <= INVITE_NAME_MAX && NAME.test(name) ? name : '';
}

/**
 * What someone typed in the name box, made into a name the link can carry: "Ruth & Jim" is two people
 * and becomes "Ruth and Jim", "Mr. Young" loses its full stop, and anything else a name does not have
 * is left out. Never an error message: the card shows what will be sent.
 */
export function typedName(raw: string): string {
  const kept = raw
    .normalize('NFC')
    .replace(/\s*[&+]\s*/g, ' and ')
    .replace(/[.,]/g, '')
    .replace(/[^\p{L}\p{M}'’-]+/gu, ' ')
    .replace(/^[^\p{L}]+/u, '');
  return inviteName([...kept].slice(0, INVITE_NAME_MAX).join('').trim());
}

/** A typed apostrophe as a printed one, for words set large. */
export const curly = (words: string): string => words.replace(/'/g, '’');

/** One date the church meets, or an event happens. */
export interface InviteDay {
  /** "Sunday, January 3" */
  day: string;
  /** "11:00 am", or '' for something that lasts all day. */
  time: string;
  /** When it starts, as an ISO time: nobody is invited to something that has begun. */
  starts: string;
  /** When it is over, so a friend who opens the link in the parking lot still sees today. */
  over: string;
  /** What happens, when the day alone does not say ("Free dinner for everyone"). */
  plan: string[];
  /** False when the coming one is called off and this is a later date: "this Sunday" would be wrong. */
  usual: boolean;
}

/** Something a friend can be asked to. */
export interface InviteChoice {
  /** "sunday", "wednesday", or the event's address. */
  id: string;
  kind: 'sunday' | 'wednesday' | 'event';
  /** On its button: "This Sunday". */
  label: string;
  look: CardLook;
  /** The page the friend opens: "/come/". */
  path: string;
  /** On the card, above an event's name. */
  lead?: string;
  /** The big words on the card. */
  title: string;
  /** The message, before the person changes it. */
  words: string;
  /** Who and where, a line each. */
  place: string[];
  /** The next dates, soonest first. */
  days: InviteDay[];
}

/** The first day that has not started (`starts`), or is not over (`over`). */
export function nextDay(
  days: readonly InviteDay[],
  now: Date,
  until: 'starts' | 'over' = 'starts',
): InviteDay | null {
  return days.find((d) => Date.parse(d[until]) > now.getTime()) ?? null;
}

/** "Sunday, January 3, 11:00 am" */
export const whenLine = (d: Pick<InviteDay, 'day' | 'time'>): string =>
  [d.day, d.time].filter(Boolean).join(', ');

/**
 * "this Sunday" means the coming one. When that one is called off the next date is later, so the
 * words name it instead: "on Sunday, January 17".
 */
export function datedWords(words: string, d: Pick<InviteDay, 'day' | 'usual'>): string {
  if (d.usual) return words;
  const weekday = d.day.split(',')[0];
  return words.replace(
    new RegExp(`(?:\\b(?:this|on) )?\\b${weekday}\\b(?! night)`, 'gi'),
    `on ${d.day}`,
  );
}

/** The friend's link. The name goes after the #, and an apostrophe is spelled out so that a text
 *  message does not end the link at it. */
export function inviteLink(origin: string, path: string, name = ''): string {
  const from = inviteName(name);
  const tail = from ? `#from=${encodeURIComponent(from).replace(/'/g, '%27')}` : '';
  return `${origin.replace(/\/+$/, '')}${path}${tail}`;
}

/** The day, what happens and where: the lines the site adds under the person's own words. */
export function factLines(
  choice: Pick<InviteChoice, 'kind' | 'title' | 'place'>,
  d: InviteDay,
): string[] {
  return [
    ...(choice.kind === 'event' ? [choice.title] : []),
    whenLine(d),
    ...d.plan,
    ...choice.place,
  ];
}

/** The whole message. The link comes last, which is where a phone turns it into a picture. */
export function inviteMessage(words: string, facts: readonly string[], link: string): string {
  return [words.trim(), facts.join('\n'), `What to expect: ${link}`].filter(Boolean).join('\n\n');
}

/** Opens the person's own messages with the words in place. This shape works on iPhone and Android. */
export const textHref = (message: string): string => `sms:?&body=${encodeURIComponent(message)}`;

/** Opens the person's own email. */
export const emailHref = (subject: string, message: string): string =>
  `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;

/** Phones, tablets and Macs have a messages app to open. Other computers mostly do not. */
export const hasMessages = (userAgent: string): boolean =>
  /android|iphone|ipad|ipod|macintosh/i.test(userAgent);
