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
import {
  addDays,
  dateLabel,
  dayName,
  dayOfMonth,
  weekday,
  type IsoDay,
} from './church-calendar.ts';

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

// ── Giving ledger ───────────────────────────────────────────────────────────
// Give in "Letters from the porch" (2026-12-13, group 2): where a gift goes, as ruled ledger lines.
// Words only, never amounts: the church has published no figures, and none are invented here.

export interface LedgerRowIn {
  _key?: string | null;
  title?: string | null;
  note?: string | null;
}

export interface LedgerRow {
  key: string;
  title: string;
  note: string;
}

/** The ledger's rows to draw. Rows without a title are skipped. */
export function ledgerRows(rows: LedgerRowIn[] | null | undefined): LedgerRow[] {
  return (rows ?? [])
    .filter((r) => plain(r?.title))
    .map((r, n) => ({ key: r._key || `row${n}`, title: plain(r.title), note: plain(r.note) }));
}

// ── Watch cinema ────────────────────────────────────────────────────────────
// Watch (group 2): the live pill counts down to worship. `weekMinutes` is minutes since Sunday
// 00:00 on the church's clock (live-service.ts weekMinutesIn); `start` is worship's start on
// Sunday (worshipStart), so in week minutes it is the same number.

/** Minutes in a week. */
export const WEEK_MINUTES = 7 * 1440;

/**
 * Whole minutes from `weekMinutes` until the next worship start, wrapping the week (Sunday 11:30
 * counts to next Sunday's 11:00). 0 at the very minute it starts. null with no Sunday gathering.
 */
export function minutesUntilWorship(weekMinutes: number, start: number | null): number | null {
  if (start === null || !Number.isFinite(weekMinutes)) return null;
  return (((start - Math.floor(weekMinutes)) % WEEK_MINUTES) + WEEK_MINUTES) % WEEK_MINUTES;
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/**
 * The live pill's words: "Live in 2 days, 4 hours", "Live in 3 hours, 20 minutes", "Live in 12
 * minutes", or "Live now" (while live, or at 0). The two largest units only, and a zero second
 * unit is left off ("Live in 1 day").
 */
export function liveCountdownLabel(minutes: number | null, live = false): string {
  if (live || minutes === 0) return 'Live now';
  if (minutes === null || minutes < 0) return 'Watch live';
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  const mins = minutes % 60;
  if (days > 0) return `Live in ${plural(days, 'day')}${hours ? `, ${plural(hours, 'hour')}` : ''}`;
  if (hours > 0)
    return `Live in ${plural(hours, 'hour')}${mins ? `, ${plural(mins, 'minute')}` : ''}`;
  return `Live in ${plural(mins, 'minute')}`;
}

// ── Stone path ──────────────────────────────────────────────────────────────
// Next steps (group 2): one stone per step, and a "Where are you?" chip for each stone that has a
// `whereLabel` ("I am still asking questions" lights Know Jesus).

export interface PathStoneIn {
  _key?: string | null;
  icon?: string | null;
  title?: string | null;
  body?: string | null;
  linkLabel?: string | null;
  linkHref?: string | null;
  whereLabel?: string | null;
}

export interface PathStone<T extends PathStoneIn = PathStoneIn> {
  key: string;
  stone: T;
  /** The chip's words, or '' when this stone has no chip. */
  where: string;
  /** The link, only when it has both words and an address. */
  link: { label: string; href: string } | null;
}

/** The stones to draw, and which get a chip. Stones without a title are skipped. */
export function pathStones<T extends PathStoneIn>(stones: T[] | null | undefined): PathStone<T>[] {
  return (stones ?? [])
    .filter((s) => plain(s?.title))
    .map((stone, n) => {
      const label = plain(stone.linkLabel);
      const href = plain(stone.linkHref);
      return {
        key: stone._key || `stone${n}`,
        stone,
        where: plain(stone.whereLabel),
        link: label && href ? { label, href } : null,
      };
    });
}

/**
 * The countdown tiles (days, hours, minutes), each as two digits: 3,005 minutes is
 * { days: '02', hours: '02', minutes: '05' }. Days stop at 99 (a week is the most there can be).
 */
export function countdownParts(minutes: number): { days: string; hours: string; minutes: string } {
  const m = Math.max(0, Math.floor(minutes));
  const two = (n: number) => String(Math.min(n, 99)).padStart(2, '0');
  return {
    days: two(Math.floor(m / 1440)),
    hours: two(Math.floor((m % 1440) / 60)),
    minutes: two(m % 60),
  };
}

// ── Group 3 (2026-12-13): Leadership, Pastoral care, Events, Bulletin ───────────────────────────

/** "Jacob Wysong" -> "JW"; "Dr. Roger Sheldon" -> "RS" (a title is not an initial). */
export function initialsOf(name?: string | null): string {
  return plain(name)
    .split(/\s+/)
    .filter((w) => w && !/^(dr|mr|mrs|ms|rev|brother|sister|pastor)\.?$/i.test(w))
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

/** A letter typed as plain text: paragraphs split on blank lines, single breaks kept as spaces. */
export function letterParagraphs(text?: string | null): string[] {
  return plain(text)
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s*\n\s*/g, ' ').trim())
    .filter(Boolean);
}

/** "Brother Tim Wisecup" -> "Tim"; the first name for "Read Tim's note". */
export function firstNameOf(name?: string | null): string {
  const words = plain(name)
    .split(/\s+/)
    .filter((w) => w && !/^(dr|mr|mrs|ms|rev|brother|sister|pastor)\.?$/i.test(w));
  return words[0] ?? '';
}

// Pastoral care: "What has happened?" rows, each with its answer.
export interface CareAnswerIn {
  _key?: string | null;
  label?: string | null;
  title?: string | null;
  body?: string | null;
}

export interface CareAnswer {
  key: string;
  /** The row's words ("Someone is in the hospital"). */
  label: string;
  /** The answer's heading; the row's words when left empty. */
  title: string;
  body: string;
}

/** The answers to draw. An answer needs its row's words and a body. */
export function careAnswers(answers: CareAnswerIn[] | null | undefined): CareAnswer[] {
  return (answers ?? [])
    .filter((a) => plain(a?.label) && plain(a?.body))
    .map((a, n) => ({
      key: a._key || `answer${n}`,
      label: plain(a.label),
      title: plain(a.title) || plain(a.label),
      body: plain(a.body),
    }));
}

// Events: the noticeboard's strip of seven days. It runs from today, not from a Sunday: on a Friday
// a Sunday-to-Saturday "This week" had nothing left on it but Saturday, and hid the next Sunday
// behind an arrow (2027-01-01). The month view keeps whole Sunday-first weeks.

/** The Sunday that starts the week holding `day`. */
export function weekStartOf(day: IsoDay): IsoDay {
  return addDays(day, -weekday(day));
}

/** Seven days, `offset` weeks on from today: always one of every weekday, so always a Sunday. */
export function boardWeek(today: IsoDay, offset = 0): IsoDay[] {
  return Array.from({ length: 7 }, (_, i) => addDays(today, offset * 7 + i));
}

/** "The next seven days", then the days themselves: "January 8 to 14", "January 29 to February 4". */
export function boardWeekLabel(offset: number, start: IsoDay): string {
  if (offset === 0) return 'The next seven days';
  const end = addDays(start, 6);
  const sameMonth = monthKeyOf(start) === monthKeyOf(end);
  return `${dateLabel(start)} to ${sameMonth ? dayOfMonth(end) : dateLabel(end)}`;
}

/** "1 event", "2 events". */
const eventCount = (n: number) => (n === 1 ? '1 event' : `${n} events`);

/**
 * What a screen reader hears for a day on the Events calendar: "Sunday, January 3: every week at
 * 9:45 and 11:00 am, and 1 event". `weekly` is the day's own line (gatheringDays), or ''.
 */
export function boardDaySaid(day: IsoDay, today: IsoDay, weekly: string, events: number): string {
  const name = `${dayName(day)}, ${dateLabel(day)}${day === today ? ', today' : ''}`;
  if (day < today) return `${name}: past`;
  const on = [weekly, events > 0 ? eventCount(events) : ''].filter(Boolean).join(', and ');
  return `${name}: ${on || 'nothing on'}`;
}

/** The last day of the month holding `day`. */
export const monthEnd = (day: IsoDay): IsoDay =>
  addDays(`${shiftMonth(monthKeyOf(day), 1)}-01`, -1);

// Events: the noticeboard's month view (2026-12-14). A month is a 'YYYY-MM' key; its grid is whole
// Sunday-to-Saturday weeks, the days outside the month null.

/** The month key ('2026-12') holding an ISO day. */
export const monthKeyOf = (day: IsoDay): string => day.slice(0, 7);

/** The month key `n` months after `key` (n may be negative). */
export function shiftMonth(key: string, n: number): string {
  const [y, m] = key.split('-').map(Number);
  const total = y * 12 + (m - 1) + n;
  return `${Math.floor(total / 12)}-${String((total % 12) + 1).padStart(2, '0')}`;
}

/** The month as weeks of seven cells: an ISO day, or null before the 1st and after the last day. */
export function monthGrid(key: string): (IsoDay | null)[][] {
  const first = `${key}-01`;
  const next = `${shiftMonth(key, 1)}-01`;
  const days: (IsoDay | null)[] = Array.from({ length: weekday(first) }, () => null);
  for (let d = first; d < next; d = addDays(d, 1)) days.push(d);
  while (days.length % 7) days.push(null);
  return Array.from({ length: days.length / 7 }, (_, w) => days.slice(w * 7, w * 7 + 7));
}

// Bulletin: today's line in the order of service. Lines tied to a gathering take its time from
// Church facts, the rest the time typed on them (spineStops does both); untimed lines belong to the
// timed line above them.

/** How long after the last timed line the order still counts as happening, in minutes. */
export const ORDER_TAIL_MINUTES = 75;

/**
 * Which line is happening now, as an index into `minutes` (each line's start, or null), or -1.
 * Only on a Sunday (`weekMinutes` under 1,440, minutes since Sunday 00:00 on the church's clock),
 * from the first timed line until ORDER_TAIL_MINUTES after the last one starts.
 */
export function litLine(minutes: (number | null)[], weekMinutes: number): number {
  if (!Number.isFinite(weekMinutes) || weekMinutes < 0 || weekMinutes >= 1440) return -1;
  const timed = minutes.flatMap((m, i) => (m === null ? [] : [{ m, i }]));
  if (timed.length === 0) return -1;
  const first = Math.min(...timed.map((t) => t.m));
  const last = Math.max(...timed.map((t) => t.m));
  if (weekMinutes < first || weekMinutes >= last + ORDER_TAIL_MINUTES) return -1;
  let lit = -1;
  for (const t of timed)
    if (t.m <= weekMinutes && (lit < 0 || t.m >= (minutes[lit] ?? 0))) lit = t.i;
  return lit;
}

// ── Group 4: About, What we believe, Ministries, Sermons, News and notes, Christmas, Plan your visit

// About: the band of years. Entries without a year or a title are left out; the band's two ends
// ("1957 to 1987") come from the first and last kept year, never typed.
export interface YearMarkIn {
  _key?: string;
  year?: string | null;
  title?: string | null;
  text?: string | null;
}
export interface YearMark {
  key: string;
  year: string;
  title: string;
  text: string;
}
export function yearMarks(entries: YearMarkIn[] | null | undefined): YearMark[] {
  return (entries ?? [])
    .map((e, i) => ({
      key: e._key || `y${i}`,
      year: plain(e.year),
      title: plain(e.title),
      text: plain(e.text),
    }))
    .filter((e) => e.year && e.title);
}
/** "1957 to 1987" from the kept years; one year alone, or nothing. */
export function yearSpan(marks: Pick<YearMark, 'year'>[]): string {
  if (marks.length === 0) return '';
  const first = marks[0].year;
  const last = marks[marks.length - 1].year;
  return first === last ? first : `${first} to ${last}`;
}

/**
 * Which of a run of markers is lit: the last one whose top has passed `line` (all in viewport
 * pixels), else the first. Used by the band of years and nothing else.
 */
export function litIndex(tops: number[], line: number): number {
  let lit = 0;
  tops.forEach((t, i) => {
    if (t <= line) lit = i;
  });
  return tops.length ? lit : -1;
}

// Ministries: the pill tabs. Arrow keys move along the row and wrap; Home and End jump.
export function nextTab(current: number, key: string, count: number): number {
  if (count <= 0) return -1;
  if (key === 'ArrowRight' || key === 'ArrowDown') return (current + 1) % count;
  if (key === 'ArrowLeft' || key === 'ArrowUp') return (current - 1 + count) % count;
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  return current;
}

// Sermons: the series pills over the list, worked out from the sermons themselves (newest first),
// one per series in use with how many sermons it has.
export interface SeriesPill {
  slug: string;
  title: string;
  count: number;
}
export function seriesPills(
  sermons: { series?: { slug?: string | null; title?: string | null } | null }[],
): SeriesPill[] {
  const out = new Map<string, SeriesPill>();
  for (const s of sermons) {
    const slug = plain(s.series?.slug);
    const title = plain(s.series?.title);
    if (!slug || !title) continue;
    const pill = out.get(slug) ?? { slug, title, count: 0 };
    pill.count += 1;
    out.set(slug, pill);
  }
  return [...out.values()];
}

// Christmas: one cream card per service. A service comes from Events when there is one (a
// Christmas-looking title or summary in December); the typed services fill only the days Events
// does not cover, and anything already past drops off.
const CHRISTMAS_WORDS = /christmas|advent|candlelight|carol|nativity/i;
export interface ChristmasOccurrence {
  title: string;
  description?: string;
  date: IsoDay;
  startMinutes: number | null;
  href?: string;
}
export interface ChristmasTyped {
  _key?: string;
  title?: string | null;
  date?: string | null;
  time?: string | null;
  note?: string | null;
}
export interface ChristmasService {
  key: string;
  title: string;
  date: IsoDay;
  minutes: number | null;
  note: string;
  href?: string;
}
/** The window the cards look in: from today to the end of this December. */
export function christmasWindow(today: IsoDay): { from: IsoDay; to: IsoDay } {
  return { from: today, to: `${today.slice(0, 4)}-12-31` };
}
export function christmasServices(
  events: ChristmasOccurrence[],
  typed: ChristmasTyped[] | null | undefined,
  today: IsoDay,
): ChristmasService[] {
  const { to } = christmasWindow(today);
  const inSeason = (d: IsoDay) => d >= today && d <= to && d.slice(5, 7) === '12';
  const fromEvents: ChristmasService[] = events
    .filter((e) => inSeason(e.date))
    .filter((e) => CHRISTMAS_WORDS.test(`${e.title} ${e.description ?? ''}`))
    .map((e, i) => ({
      key: `e${i}-${e.date}`,
      title: plain(e.title),
      date: e.date,
      minutes: e.startMinutes,
      note: plain(e.description),
      href: e.href,
    }));
  const covered = new Set(fromEvents.map((e) => e.date));
  const fromTyped: ChristmasService[] = (typed ?? [])
    .map((t, i) => ({
      key: t._key || `t${i}`,
      title: plain(t.title),
      date: plain(t.date),
      minutes: clockMinutes(t.time),
      note: plain(t.note),
    }))
    .filter((t) => t.title && /^\d{4}-\d{2}-\d{2}$/.test(t.date) && t.date >= today)
    .filter((t) => !covered.has(t.date));
  return [...fromEvents, ...fromTyped].sort(
    (a, b) => a.date.localeCompare(b.date) || (a.minutes ?? -1) - (b.minutes ?? -1),
  );
}
/** "December 24", the handwritten date on a card. */
export function longDate(iso: IsoDay): string {
  const months = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];
  return `${months[Number(iso.slice(5, 7)) - 1]} ${Number(iso.slice(8, 10))}`;
}
