// Safe to edit by hand
// =============================================================================
// Church accounts: the rules behind the Studio tool (status, renewals, order)
// =============================================================================
// Pure functions, no Sanity and no React, so they are unit tested
// (studio-accounts.test.ts). The data is src/config/accounts.ts; the tool is
// src/sanity/accounts/AccountsTool.tsx. Nothing here reads a network or a clock:
// the live answers (`signals`) and today's date come in as arguments.
// =============================================================================

import type { AccountDef, AccountStatus } from '../config/accounts.ts';

/** A renewal inside this many days is flagged. */
export const RENEWAL_WARN_DAYS = 30;

export type RenewalFlag = 'due-soon' | 'overdue' | null;

export interface AccountRow {
  def: AccountDef;
  status: AccountStatus;
  /** The line shown under the name when the account needs words (not for a healthy one). */
  note: string | null;
  /** Whole days from today to the renewal (negative once past), or null when nothing renews. */
  renewsInDays: number | null;
  renewal: RenewalFlag;
  /** "Dec 12, 2027", or null. */
  renewsOn: string | null;
}

export interface AccountGroups {
  /** Connected, with the ones that need attention first. */
  connected: AccountRow[];
  notSetUp: AccountRow[];
}

/** What a live check found: true yes, false no, a missing key means it could not tell. */
export type AccountSignals = Partial<Record<string, boolean>>;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Days since the epoch for a YYYY-MM-DD date (UTC, so daylight saving never shifts a count). */
function dayNumber(iso: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  const t = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isNaN(t) ? null : Math.round(t / 86_400_000);
}

/** Whole days from `today` to `date` (both YYYY-MM-DD); null when either is not a date. */
export function daysUntil(date: string, today: string): number | null {
  const a = dayNumber(date);
  const b = dayNumber(today);
  return a === null || b === null ? null : a - b;
}

/** "Dec 12, 2027" from YYYY-MM-DD, or null. */
export function formatRenewal(date: string): string | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!m || dayNumber(date) === null) return null;
  return `${MONTHS[Number(m[2]) - 1]} ${Number(m[3])}, ${m[1]}`;
}

/** Overdue, due within RENEWAL_WARN_DAYS (today counts), or neither. */
export function renewalFlag(days: number | null): RenewalFlag {
  if (days === null) return null;
  if (days < 0) return 'overdue';
  return days <= RENEWAL_WARN_DAYS ? 'due-soon' : null;
}

/** The status: a live answer wins, then the row's own `base`. */
export function resolveStatus(def: AccountDef, signals: AccountSignals): AccountStatus {
  const live = def.signal ? signals[def.signal] : undefined;
  if (live === true) return 'connected';
  if (live === false) return def.onFalse ?? 'not-set-up';
  return def.base;
}

/** "Waiting on Pastor Jacob." and the like: only for a row that is not simply healthy. */
function noteFor(def: AccountDef, status: AccountStatus, flag: RenewalFlag): string | null {
  if (status !== 'connected') return def.note ?? null;
  if (flag === 'overdue') return 'The renewal date has passed. Ask your web studio to check it.';
  if (flag === 'due-soon') return 'Renews soon. Your web studio keeps it going.';
  return null;
}

export function accountRows(
  defs: readonly AccountDef[],
  signals: AccountSignals,
  today: string,
): AccountRow[] {
  return defs.map((def) => {
    const status = resolveStatus(def, signals);
    const days = def.renews ? daysUntil(def.renews, today) : null;
    const renewal = renewalFlag(days);
    return {
      def,
      status,
      note: noteFor(def, status, renewal),
      renewsInDays: days,
      renewal,
      renewsOn: def.renews ? formatRenewal(def.renews) : null,
    };
  });
}

/** Lower sorts first: needs attention, then a renewal coming up (soonest), then the rest. */
function urgency(r: AccountRow): number {
  if (r.status === 'attention') return 0;
  if (r.renewal === 'overdue') return 1;
  if (r.renewal === 'due-soon') return 2;
  return 3;
}

/**
 * Two groups, the connected above the not set up. Inside a group the order is urgency,
 * then soonest renewal, then the order in the config (the sort is stable).
 */
export function groupAccounts(rows: readonly AccountRow[]): AccountGroups {
  // Soonest renewal breaks a tie only between flagged rows; the rest keep the config order.
  const order = (a: AccountRow, b: AccountRow) =>
    urgency(a) - urgency(b) ||
    (urgency(a) < 3 ? (a.renewsInDays ?? 1e9) - (b.renewsInDays ?? 1e9) : 0);
  return {
    connected: rows.filter((r) => r.status !== 'not-set-up').sort(order),
    notSetUp: rows.filter((r) => r.status === 'not-set-up').sort(order),
  };
}

/** The text on a row's status dot. */
export const STATUS_LABEL: Record<AccountStatus, string> = {
  connected: 'Connected',
  attention: 'Needs attention',
  'not-set-up': 'Not set up',
};
