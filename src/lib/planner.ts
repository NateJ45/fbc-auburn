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
