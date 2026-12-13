// Safe to edit by hand
// scaffold-file: porch-pages
// "Letters from the porch" (2026-12-13, docs/design-directions/2026-12-13-inner-pages/): the logic
// behind the three page blocks Nathan chose, kept out of the components so it is unit-tested
// (porch.test.ts). Nothing here is typed by the pastor twice (rule 13):
//   - Prayer note: which "What happens" step lights with which tick box on the note. The step
//     says "always" or "with tick box 1/2/3"; the box is the form's own checkbox question, counted
//     in the order the form asks them.
//   - Sunday spine: a stop's time. A stop tied to a gathering (Life Groups, Worship) takes that
//     gathering's time from Church facts, so a changed service time moves the spine too; other
//     stops (parking, the door) take the time typed on the stop. The small clock's hands are worked
//     out from the minutes.
//   - Contact porch: the doors, from Church facts (the church phone, the pastor's phone, the
//     form below). The live time in Auburn is drawn by the browser; the zone is the church's.

import { plain } from './church-facts.ts';
export { CHURCH_TIME_ZONE } from './church-calendar.ts';

// ── Prayer note ─────────────────────────────────────────────────────────────

export const PRAYER_LIGHTS_OPTIONS = [
  { title: 'Always', value: 'always' },
  { title: 'When the first tick box is ticked', value: 'tick1' },
  { title: 'When the second tick box is ticked', value: 'tick2' },
  { title: 'When the third tick box is ticked', value: 'tick3' },
] as const;

export type PrayerLights = (typeof PRAYER_LIGHTS_OPTIONS)[number]['value'];

export interface PrayerStepIn {
  _key?: string | null;
  title?: string | null;
  body?: string | null;
  lightsWith?: string | null;
}

export interface PrayerStep {
  key: string;
  title: string;
  body: string;
  /** null: always lit. Otherwise the 0-based index of the form question it follows. */
  question: number | null;
  /** "If you tick the first box", worded from the box's order. */
  ifLine: string;
}

const ORDINALS = ['first', 'second', 'third'];

/**
 * The steps to draw, each tied to the form question it follows. `questionKinds` is the form's
 * questions' kinds in order; "tick box N" is the Nth checkbox among them. A step tied to a box the
 * form does not have is drawn always lit, so a removed question never leaves a step stuck faint.
 */
export function prayerSteps(
  steps: PrayerStepIn[] | null | undefined,
  questionKinds: string[],
): PrayerStep[] {
  const boxes = questionKinds.flatMap((k, i) => (k === 'checkbox' ? [i] : []));
  return (steps ?? [])
    .filter((s) => plain(s?.title))
    .map((s, n) => {
      const m = /^tick([1-3])$/.exec(plain(s.lightsWith));
      const nth = m ? Number(m[1]) - 1 : -1;
      const question = nth >= 0 && nth < boxes.length ? boxes[nth] : null;
      return {
        key: s._key || `step${n}`,
        title: s.title ?? '',
        body: s.body ?? '',
        question,
        ifLine: question === null ? '' : `If you tick the ${ORDINALS[nth]} box`,
      };
    });
}

// ── Sunday spine ────────────────────────────────────────────────────────────

/**
 * The Sunday gatherings a stop can follow. The value is the Service times row's key in Church facts;
 * findService() also matches on the gathering's name, so a renamed key still finds it.
 */
export const SPINE_SERVICE_OPTIONS = [
  { title: 'Life Groups (Sunday School)', value: 'sunday-school' },
  { title: 'Worship', value: 'worship' },
] as const;

export interface SpineStopIn {
  _key?: string | null;
  time?: string | null;
  service?: string | null;
  title?: string | null;
  body?: string | null;
}

export interface SpineService {
  key: string;
  label: string;
  minutes: number;
  timeLabel: string;
  confirmed: boolean;
}

export interface SpineStop<T extends SpineStopIn = SpineStopIn> {
  key: string;
  stop: T;
  /** Minutes after midnight, or null when the stop has no time. */
  minutes: number | null;
  /** "9:45" (no am/pm: the spine reads like a morning's notes). */
  time: string;
  /** False when the time comes from a gathering that is not yet confirmed. */
  confirmed: boolean;
}

/** "09:45" or "9:45" or "9:45 am" as minutes after midnight, or null. */
export function clockMinutes(value?: string | null): number | null {
  const m = /^(\d{1,2}):(\d{2})\s*(am|pm)?$/i.exec(plain(value).toLowerCase());
  if (!m) return null;
  let h = Number(m[1]);
  const min = Number(m[2]);
  if (h > 23 || min > 59) return null;
  if (m[3] === 'pm' && h < 12) h += 12;
  if (m[3] === 'am' && h === 12) h = 0;
  return h * 60 + min;
}

/** 585 -> "9:45"; 780 -> "1:00". */
export function spineTime(minutes: number): string {
  const h = Math.floor(minutes / 60) % 12 || 12;
  return `${h}:${String(minutes % 60).padStart(2, '0')}`;
}

/** Find a Sunday gathering by its key, or by a name that contains the words ("worship"). */
export function findService(services: SpineService[], wanted?: string | null): SpineService | null {
  const w = plain(wanted).toLowerCase();
  if (!w) return null;
  return (
    services.find((s) => s.key.toLowerCase() === w) ??
    services.find((s) => s.label.toLowerCase().includes(w.replace(/-/g, ' '))) ??
    null
  );
}

/** The stops to draw, with their times worked out. Stops without a title are skipped. */
export function spineStops<T extends SpineStopIn>(
  stops: T[] | null | undefined,
  services: SpineService[],
): SpineStop<T>[] {
  return (stops ?? [])
    .filter((s) => plain(s?.title))
    .map((stop, n) => {
      const service = findService(services, stop.service);
      const minutes = service ? service.minutes : clockMinutes(stop.time);
      return {
        key: stop._key || `stop${n}`,
        stop,
        minutes,
        time: minutes === null ? '' : spineTime(minutes),
        confirmed: service ? service.confirmed : true,
      };
    });
}

/**
 * The small clock's hands, in degrees clockwise from twelve. They keep counting past a full turn
 * (9:45 is 292.5 and 3510), so moving from one stop to the next always sweeps forward the time
 * between them instead of spinning back round the dial.
 */
export function clockHands(minutes: number): { hour: number; minute: number } {
  return { hour: minutes * 0.5, minute: minutes * 6 };
}

// ── Contact porch ───────────────────────────────────────────────────────────

export interface PorchDoor {
  kind: 'call' | 'text' | 'write';
  title: string;
  note: string;
  action: string;
  href: string;
}

interface DoorFacts {
  phone: { display: string; tel: string; sms: string | null } | null;
  pastorPhone: { display: string; tel: string; sms: string; label: string } | null;
  email: { display: string; href: string } | null;
}

/**
 * The three doors: call the church, text the pastor, write. Each comes from Church facts and is
 * left out when its number is not set. "Write" goes to the form further down the page (`writeHref`)
 * or, with no form, to the church's email.
 */
export function porchDoors(facts: DoorFacts, writeHref: string | null): PorchDoor[] {
  const doors: PorchDoor[] = [];
  if (facts.phone) {
    doors.push({
      kind: 'call',
      title: 'Call the church',
      note: 'Leave a message if no one picks up.',
      action: facts.phone.display,
      href: facts.phone.tel,
    });
  }
  const text = facts.pastorPhone;
  if (text) {
    doors.push({
      kind: 'text',
      title: `Text ${text.label}`,
      note: `The quickest way to reach ${/pastor/i.test(text.label) ? 'him' : 'us'}.`,
      action: text.display,
      href: text.sms,
    });
  } else if (facts.phone?.sms) {
    doors.push({
      kind: 'text',
      title: 'Text the church',
      note: 'The same number takes texts.',
      action: facts.phone.display,
      href: facts.phone.sms,
    });
  }
  if (writeHref || facts.email) {
    doors.push({
      kind: 'write',
      title: 'Write to us',
      note: writeHref ? 'Below, or by email to the office.' : 'By email to the office.',
      action: writeHref ? 'Send a message' : (facts.email?.display ?? ''),
      href: writeHref ?? facts.email?.href ?? '',
    });
  }
  return doors;
}
