// Safe to edit by hand
// =============================================================================
// Contacts: the three numbers above the list (FBC Auburn, 2026-12-14)
// =============================================================================
// Only counts that tell the team what to do next, no totals for their own sake:
//   New this month       cards made since the first of the month (church clock)
//   Waiting for a reply  cards still at the New stage (nobody has been in touch)
//   Followed up          of this month's new cards, the ones that moved past New
// Pure, so it is unit tested (church-contact-stats.test.ts). The tool draws it
// (src/sanity/inbox/ContactsTool.tsx).
// =============================================================================
import { churchNow } from './church-facts.ts';
import type { Stage } from './church-contacts.ts';

export interface ContactStats {
  newThisMonth: number;
  waiting: number;
  followedUp: number;
}

/** A stored timestamp ("2026-12-03 14:05:00" or ISO) read as UTC when it names no zone. */
function toDate(stamp: string): Date | null {
  const iso = /[zZ]|[+-]\d{2}:?\d{2}$/.test(stamp) ? stamp : `${stamp.replace(' ', 'T')}Z`;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** The church-clock month ("2026-12") of a stored timestamp, or null. */
export function monthOf(stamp: string): string | null {
  const d = toDate(stamp);
  return d ? churchNow(d).date.slice(0, 7) : null;
}

export function contactStats(
  list: readonly { stage: Stage; createdAt: string }[],
  now: Date,
): ContactStats {
  const month = churchNow(now).date.slice(0, 7);
  const out: ContactStats = { newThisMonth: 0, waiting: 0, followedUp: 0 };
  for (const c of list) {
    if (c.stage === 'new') out.waiting++;
    if (monthOf(c.createdAt) === month) {
      out.newThisMonth++;
      if (c.stage !== 'new') out.followedUp++;
    }
  }
  return out;
}

/** The one line under the numbers: what to do next. */
export function statsSentence(s: ContactStats): string {
  if (s.waiting === 0) return 'Nobody is waiting for a reply.';
  return s.waiting === 1
    ? '1 person is waiting for a reply.'
    : `${s.waiting} people are waiting for a reply.`;
}
