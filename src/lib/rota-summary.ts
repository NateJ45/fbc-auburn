// Safe to edit by hand
// =============================================================================
// The rota's "awaiting reply" counts and the summary shown before reminders go out
// (FBC Auburn, 2026-12-14)
// =============================================================================
// Pure, so it is unit tested (rota-summary.test.ts). The Rota tool
// (src/sanity/rota/RotaTool.tsx) draws the chips and the summary; this file only counts
// what is already on screen, using the same rule the server sends by (`reminderPlan` in
// church-rota.ts). Nothing here sends anything.
// =============================================================================
import { reminderPlan, type GridCell, type ReminderCandidate } from './church-rota.ts';

export interface OccurrenceSummary {
  /** Spots that need a person at this service (not counting extras). */
  spots: number;
  /** Spots that have someone on them (asked, confirmed or can't make it). */
  filled: number;
  /** Distinct people with a spot who have not answered yet. */
  awaiting: number;
  /** Spots where the person said they cannot make it. */
  declined: number;
  /** People who would get a reminder if it were sent now. */
  toRemind: number;
  /** People (asked or confirmed) who already had their reminder. */
  alreadyReminded: number;
  /** People with no email, so no reminder can reach them. */
  noEmail: number;
  /** People paused or away that day, left out of a reminder. */
  leftOut: number;
}

type Cand = ReminderCandidate & { contactId: number };

/** Counts one service's spots from the grid cells already on screen. */
export function summarizeOccurrence(cells: readonly GridCell[], date: string): OccurrenceSummary {
  const out: OccurrenceSummary = {
    spots: 0,
    filled: 0,
    awaiting: 0,
    declined: 0,
    toRemind: 0,
    alreadyReminded: 0,
    noEmail: 0,
    leftOut: 0,
  };
  const awaiting = new Set<number>();
  const cands: Cand[] = [];
  for (const cell of cells) {
    for (const p of cell.positions) {
      if (!p.extra) out.spots++;
      if (p.status === 'open' || !p.person) continue;
      out.filled++;
      if (p.status === 'declined') {
        out.declined++;
        continue;
      }
      if (p.status === 'asked') awaiting.add(p.person.id);
      cands.push({
        contactId: p.person.id,
        status: p.status,
        remindedAt: p.slot?.remindedAt ?? null,
        serviceId: cell.occ.service.id,
        email: p.person.email,
        paused: p.person.paused,
        away: p.person.away.some((a) => a.from <= date && date <= a.to),
      });
    }
  }
  out.awaiting = awaiting.size;
  // A person in two jobs gets one email per spot on the server; count people here.
  const plan = reminderPlan(cands);
  const people = (list: Cand[]) => new Set(list.map((c) => c.contactId)).size;
  out.toRemind = people(plan.send);
  out.noEmail = people(cands.filter((c) => !c.remindedAt && !c.paused && !c.away && !c.email));
  out.leftOut = people(cands.filter((c) => !c.remindedAt && (c.paused || c.away)));
  out.alreadyReminded = people(cands.filter((c) => c.remindedAt));
  return out;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** The sentences under "Before you send", plain words. */
export function summaryLines(s: OccurrenceSummary): string[] {
  const lines = [
    `${s.filled} of ${plural(s.spots, 'spot', 'spots')} filled.`,
    s.toRemind
      ? `${plural(s.toRemind, 'person', 'people')} will get a reminder now.`
      : 'Nobody new to remind.',
  ];
  if (s.alreadyReminded)
    lines.push(`${s.alreadyReminded} already had theirs, so they are skipped.`);
  if (s.noEmail)
    lines.push(
      `${s.noEmail} ${s.noEmail === 1 ? 'has' : 'have'} no email, so no reminder can reach them.`,
    );
  if (s.leftOut) lines.push(`${s.leftOut} paused or away, so left out.`);
  if (s.awaiting)
    lines.push(`${s.awaiting} still ${s.awaiting === 1 ? 'has' : 'have'} not answered.`);
  return lines;
}
