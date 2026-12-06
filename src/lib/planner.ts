// Safe to edit by hand
// scaffold-file: planner
// =============================================================================
// planner - the pure logic behind the Plan your Sunday block (2026-12-02)
// =============================================================================
// The Auburn classic Home (docs/design-directions/2026-12-02-auburn-classic/) has a calm planner:
// a visitor taps who is coming (grown-ups always, plus a baby, kids or a teenager) and a card shows
// their Sunday morning in time order. The pastor types the rows in the Studio (a time from the
// list, what happens, a short note, and who the row is for); everything else is fixed or worked
// out here: the chip labels, which chips show (only groups that have a row), the time order and
// the "For you and your kids" line. The block is drawn by
// src/components/builder-blocks/PlannerBlock.astro; its script imports plannerFor() from here, so
// the line a visitor reads is the line the tests check.
//
// Every string an editor typed goes through plain() first: in the Studio preview it arrives
// stega-encoded. `who` and `startTime` are on NON_STEGA_FIELDS (rule 8b) as well.
// =============================================================================

import { plain } from './church-facts.ts';
import { minutesOf } from './builder-blocks.ts';

/** Who a row is for. `everyone` rows always show; the others follow their chip. */
export interface PlannerGroup {
  value: 'baby' | 'kids' | 'teen';
  /** The chip's words. No ages: those are the church's facts, typed in the rows. */
  chip: string;
  /** How the card's line names them ("For you and your kids"). */
  name: string;
  /** The small tag beside a row's title. */
  tag: string;
}

export const PLANNER_GROUPS: readonly PlannerGroup[] = [
  { value: 'baby', chip: 'A baby or toddler', name: 'your little one', tag: 'Baby' },
  { value: 'kids', chip: 'Kids', name: 'your kids', tag: 'Kids' },
  { value: 'teen', chip: 'A teenager', name: 'your teenager', tag: 'Teen' },
];

/** The Studio's "Who is this for" list. */
export const PLANNER_WHO_OPTIONS = [
  { title: 'Everyone', value: 'everyone' },
  ...PLANNER_GROUPS.map((g) => ({ title: g.tag, value: g.value })),
];

/** The chip that is always on, and the groups switched on when the page opens (the mockup's). */
export const PLANNER_EVERYONE_CHIP = 'Grown-ups';
export const PLANNER_DEFAULT_ON: readonly PlannerGroup['value'][] = ['kids'];

export const PLANNER_HEADING = 'Your first Sunday, planned in a minute';
export const PLANNER_CARD_TITLE = 'Your Sunday morning';
export const PLANNER_MAX_ROWS = 12;

export interface RawPlannerRow {
  _key?: string;
  startTime?: string | null;
  title?: string | null;
  note?: string | null;
  who?: string | null;
}

export interface PlannerRow {
  key: string;
  minutes: number;
  /** "9:45" or "12:00": the card shows the clock time alone, as the mockup does. */
  time: string;
  title: string;
  note: string;
  who: 'everyone' | PlannerGroup['value'];
}

const GROUP_VALUES = new Set<string>(PLANNER_GROUPS.map((g) => g.value));

/** "9:45" for 585 minutes; 12-hour, no am or pm (a Sunday morning reads fine without). */
export function clockTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')}`;
}

/** The rows to draw: cleaned, each with a time and a title, in time order (ties keep typed order). */
export function plannerRows(
  raw: (RawPlannerRow | null | undefined)[] | null | undefined,
): PlannerRow[] {
  const out: (PlannerRow & { i: number })[] = [];
  (raw ?? []).forEach((r, i) => {
    if (!r) return;
    const minutes = minutesOf(r.startTime);
    const title = plain(r.title);
    if (minutes === null || !title) return;
    const who = plain(r.who);
    out.push({
      key: r._key ?? `row-${i}`,
      minutes,
      time: clockTime(minutes),
      title,
      note: plain(r.note),
      who: GROUP_VALUES.has(who) ? (who as PlannerGroup['value']) : 'everyone',
      i,
    });
  });
  out.sort((a, b) => a.minutes - b.minutes || a.i - b.i);
  return out.map(({ i: _i, ...row }) => row);
}

/** The chips to draw after Grown-ups: only groups some row is for, in the fixed order. */
export function plannerChips(rows: PlannerRow[]): PlannerGroup[] {
  const used = new Set(rows.map((r) => r.who));
  return PLANNER_GROUPS.filter((g) => used.has(g.value));
}

/** The groups on when the page opens: the defaults that have a chip. */
export function plannerDefaults(chips: PlannerGroup[]): PlannerGroup['value'][] {
  return chips.filter((c) => PLANNER_DEFAULT_ON.includes(c.value)).map((c) => c.value);
}

/** The card's line for the groups switched on: "For you and your kids", "Just the grown-ups". */
export function plannerFor(on: readonly string[]): string {
  const names = PLANNER_GROUPS.filter((g) => on.includes(g.value)).map((g) => g.name);
  if (!names.length) return 'Just the grown-ups';
  const list =
    names.length === 1
      ? names[0]
      : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
  return `For you and ${list}`;
}

// -----------------------------------------------------------------------------
// The hand-off (UX upgrade, PR C, 2026-12-06): the planner ends in a summary and a link to the
// "Tell us you're coming" section, carrying who is coming in `?party=`. Everything below is
// derived from the rows and the chips, never typed (rule 13).
// -----------------------------------------------------------------------------

/** The `?party=` key for the grown-ups (always on). The other keys are the group values. */
export const PLANNER_PARTY_ADULTS = 'grownups';

/** How the RSVP section names each key when it echoes the choice back ("grown-ups, a toddler"). */
const PARTY_WORDS: Record<string, string> = {
  [PLANNER_PARTY_ADULTS]: 'grown-ups',
  baby: 'a toddler',
  kids: 'kids',
  teen: 'a teenager',
};

/** `grownups,kids`: the keys for `?party=`, grown-ups first, the rest in the fixed chip order. */
export function plannerParty(on: readonly string[]): string {
  const keys = PLANNER_GROUPS.filter((g) => on.includes(g.value)).map((g) => g.value);
  return [PLANNER_PARTY_ADULTS, ...keys].join(',');
}

/** The hand-off link: the Plan your visit page's RSVP anchor, carrying the party. */
export function plannerComingHref(on: readonly string[]): string {
  return `/plan-your-visit/?party=${plannerParty(on)}#coming`;
}

/**
 * Read a `?party=` value back into the words the RSVP section shows: "grown-ups, a toddler".
 * Only the known keys count (anything else in the URL is ignored), in the fixed order, and an
 * empty or unknown value gives an empty string, so the line stays hidden.
 */
export function partyWords(param: string | null | undefined): string {
  const asked = new Set((param ?? '').split(',').map((k) => k.trim().toLowerCase()));
  return Object.keys(PARTY_WORDS)
    .filter((k) => asked.has(k))
    .map((k) => PARTY_WORDS[k])
    .join(', ');
}

export interface PlannerSummaryRow {
  time: string;
  title: string;
  who: string;
}

/** The rows the chosen party sees: everyone's rows plus those of each group switched on. */
export function plannerVisible<T extends { who: string }>(rows: T[], on: readonly string[]): T[] {
  return rows.filter((r) => r.who === 'everyone' || on.includes(r.who));
}

/**
 * The summary card's line. Compact (Home): the whole morning, one stop per line ("9:30 Come to the
 * front door\n9:45 Sunday School\n11:00 Worship"; the card sets white-space: pre-line). It was one
 * run-on sentence until 2026-12-06, which read as a wall of text with six stops. Full (Plan your
 * visit, where the timeline is just above): how many stops and the span, "6 stops, 9:30 to 12:00".
 */
export function plannerSummary(
  rows: PlannerSummaryRow[],
  on: readonly string[],
  compact: boolean,
): string {
  const seen = plannerVisible(rows, on);
  if (!seen.length) return '';
  if (compact) return seen.map((r) => `${r.time} ${r.title}`).join('\n');
  const first = seen[0];
  const last = seen[seen.length - 1];
  const stops = seen.length === 1 ? '1 stop' : `${seen.length} stops`;
  return seen.length === 1 ? `${stops}, ${first.time}` : `${stops}, ${first.time} to ${last.time}`;
}
