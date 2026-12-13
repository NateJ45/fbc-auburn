// Safe to edit by hand (the words especially)
// =============================================================================
// church-rota - the serving rota's rules (FBC Auburn, 2026-12-13)
// =============================================================================
// Pure: no D1, no Sanity, no React, no network and no clock (today comes in), so
// node --test reaches every rule (church-rota.test.ts). The D1 store and the
// Studio route are src/lib/studio-rota.ts; the public Accept / Can't make it page
// is src/lib/rota-respond.ts; the reminder email is renderRotaReminder in
// src/lib/auburn-mail.ts.
//
// The model:
//   rota_roles   Greeter, Sound, Slides... (editable in the Rota tool; hidden, never deleted)
//   rota_slots   one row per Sunday and role: who (a contact), and a status
//                open | asked | accepted | declined. ONE person per role per Sunday
//                (UNIQUE(service_date, role_id)): a church that wants two greeters adds
//                "Greeter 2", which keeps the grid a plain table and every cell one answer.
//   Volunteers ARE contacts (src/lib/church-contacts.ts), tagged "volunteer".
//
// The signed links in a reminder carry the slot id and a nonce (token_nonce). The
// nonce changes whenever the slot is given to someone else, so an old link stops
// working the moment it no longer belongs to the person who has it. Links expire
// at the end of the service day.
//
// Imports are relative with .ts endings so node --test can load it.
// =============================================================================

import { addDays, andList, churchNow, monthDay, weekdayOf } from './church-facts.ts';
import { signToken, verifyToken, type TokenPurpose } from './mail-token.ts';

/** The migration's tables. migrations/0008_rota.sql must carry this verbatim (the test checks). */
export const ROTA_DDL = `CREATE TABLE IF NOT EXISTS rota_roles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  -- Rows in the grid go by sort, then id.
  sort INTEGER NOT NULL DEFAULT 0,
  -- 0 hides a role from the grid; its old slots are kept.
  active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS rota_slots (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  -- The Sunday, YYYY-MM-DD on the church's clock.
  service_date TEXT NOT NULL,
  role_id INTEGER NOT NULL,
  -- A row in contacts (0007), or NULL while the slot is open.
  contact_id INTEGER,
  -- open | asked | accepted | declined
  status TEXT NOT NULL DEFAULT 'open',
  -- Signed into the Accept / Can't make it links; changes when the slot changes hands.
  token_nonce TEXT,
  -- When the reminder email went out. Set before sending, so a second run never sends twice.
  reminded_at TEXT,
  updated_at TEXT NOT NULL,
  UNIQUE (service_date, role_id)
);
CREATE INDEX IF NOT EXISTS rota_slots_contact ON rota_slots (contact_id);
CREATE INDEX IF NOT EXISTS rota_slots_status ON rota_slots (status, service_date);`;

/** The starter roles the migration seeds. Renamed, reordered or hidden in the Rota tool. */
export const DEFAULT_ROLES = ['Greeter', 'Sound', 'Slides', 'Nursery', 'Coffee', 'Reader'] as const;

// ---------------------------------------------------------------------------
// Statuses
// ---------------------------------------------------------------------------

export const ROTA_STATUSES = ['open', 'asked', 'accepted', 'declined'] as const;
export type RotaStatus = (typeof ROTA_STATUSES)[number];

export const isRotaStatus = (v: unknown): v is RotaStatus =>
  typeof v === 'string' && (ROTA_STATUSES as readonly string[]).includes(v);

/** The words on a cell and a pill. */
export const ROTA_STATUS_WORDS: Record<RotaStatus, string> = {
  open: 'Needs someone',
  asked: 'Asked',
  accepted: 'Confirmed',
  declined: "Can't make it",
};

/** The status.tsx tone each one wears (five tones, never a new colour). */
export const ROTA_STATUS_TONE: Record<RotaStatus, 'draft' | 'warn' | 'ok' | 'alert'> = {
  open: 'draft',
  asked: 'warn',
  accepted: 'ok',
  declined: 'alert',
};

/** A cell that still needs someone: nobody on it, or the person said no. */
export const needsSomeone = (status: RotaStatus) => status === 'open' || status === 'declined';

// ---------------------------------------------------------------------------
// Rows
// ---------------------------------------------------------------------------

export interface RotaRoleRow {
  id: number;
  name: string;
  sort: number;
  active: number;
}

export interface RotaSlotRow {
  id: number;
  service_date: string;
  role_id: number;
  contact_id: number | null;
  status: string;
  token_nonce: string | null;
  reminded_at: string | null;
  updated_at: string;
}

/** A volunteer as the Rota tool sees them: a contact, trimmed. */
export interface RotaPerson {
  id: number;
  name: string;
  email: string;
  volunteer: boolean;
}

export interface RotaRole {
  id: number;
  name: string;
  sort: number;
  active: boolean;
}

export interface RotaSlot {
  id: number;
  date: string;
  roleId: number;
  contactId: number | null;
  status: RotaStatus;
  remindedAt: string | null;
  updatedAt: string;
}

export const toRole = (r: RotaRoleRow): RotaRole => ({
  id: r.id,
  name: r.name,
  sort: r.sort,
  active: Boolean(r.active),
});

/** A stored slot for the screen. The nonce never leaves the server. */
export const toSlot = (r: RotaSlotRow): RotaSlot => ({
  id: r.id,
  date: r.service_date,
  roleId: r.role_id,
  contactId: r.contact_id ?? null,
  status: isRotaStatus(r.status) ? r.status : 'open',
  remindedAt: r.reminded_at ?? null,
  updatedAt: r.updated_at,
});

/** Roles in grid order: sort, then id. */
export const sortRoles = <T extends { sort: number; id: number }>(roles: readonly T[]): T[] =>
  [...roles].sort((a, b) => a.sort - b.sort || a.id - b.id);

// ---------------------------------------------------------------------------
// Dates
// ---------------------------------------------------------------------------

export const isIsoDate = (v: unknown): v is string =>
  typeof v === 'string' &&
  /^\d{4}-\d{2}-\d{2}$/.test(v) &&
  !Number.isNaN(Date.parse(`${v}T12:00:00Z`)) &&
  new Date(`${v}T12:00:00Z`).toISOString().slice(0, 10) === v;

export const isSunday = (iso: string) => isIsoDate(iso) && weekdayOf(iso) === 0;

/** The Sunday on or after a date. */
export const sundayOnOrAfter = (iso: string) => addDays(iso, (7 - weekdayOf(iso)) % 7);

/**
 * The next Sunday on the church's clock: today when today is Sunday, else the
 * coming one. On a Thursday (the reminder run) that is three days ahead.
 */
export const nextSunday = (now: Date) => sundayOnOrAfter(churchNow(now).date);

/** `count` Sundays starting with the one on or after `fromIso`. */
export function sundays(fromIso: string, count: number): string[] {
  const first = sundayOnOrAfter(fromIso);
  return Array.from({ length: Math.max(0, count) }, (_, i) => addDays(first, i * 7));
}

/** "Sunday, December 20". */
export const sundayLabel = (iso: string) => `Sunday, ${monthDay(iso)}`;

/** "Dec 20" for a narrow column head. */
export const shortDate = (iso: string) => {
  const [month, day] = monthDay(iso).split(' ');
  return `${month.slice(0, 3)} ${day}`;
};

/** The most weeks one GET may ask for. */
export const MAX_WEEKS = 12;

// ---------------------------------------------------------------------------
// The grid
// ---------------------------------------------------------------------------

export interface GridCell {
  date: string;
  slot: RotaSlot | null;
  status: RotaStatus;
  person: RotaPerson | null;
}

export interface GridRow {
  role: RotaRole;
  cells: GridCell[];
}

export interface RotaGrid {
  dates: string[];
  rows: GridRow[];
  /** Per date, how many cells still need someone (open or declined). */
  open: Record<string, number>;
}

/**
 * Sundays across, active roles down. A cell with no row, or with a contact who is
 * no longer in Contacts, reads as open.
 */
export function buildGrid(
  dates: readonly string[],
  roles: readonly RotaRole[],
  slots: readonly RotaSlot[],
  people: readonly RotaPerson[],
): RotaGrid {
  const byKey = new Map(slots.map((s) => [`${s.date}|${s.roleId}`, s]));
  const byId = new Map(people.map((p) => [p.id, p]));
  const open: Record<string, number> = Object.fromEntries(dates.map((d) => [d, 0]));
  const rows = sortRoles(roles.filter((r) => r.active)).map((role) => ({
    role,
    cells: dates.map((date) => {
      const slot = byKey.get(`${date}|${role.id}`) ?? null;
      const person = slot?.contactId ? (byId.get(slot.contactId) ?? null) : null;
      const status: RotaStatus = slot && person ? slot.status : 'open';
      if (needsSomeone(status)) open[date]++;
      return { date, slot, status, person };
    }),
  }));
  return { dates: [...dates], rows, open };
}

/** Per Sunday, for the phone list: each role with its person and status. */
export function byDate(
  grid: RotaGrid,
): { date: string; cells: (GridCell & { role: RotaRole })[] }[] {
  return grid.dates.map((date, i) => ({
    date,
    cells: grid.rows.map((r) => ({ ...r.cells[i], role: r.role })),
  }));
}

// ---------------------------------------------------------------------------
// Copy last week
// ---------------------------------------------------------------------------

/**
 * What "Copy last week" fills in: every role someone served (or was asked for) on
 * `from`, onto `to`, but only where `to` still needs someone, and never a person
 * who said they could not make it. Each copied slot starts as Asked.
 */
export function copyWeekPlan(
  from: readonly RotaSlot[],
  to: readonly RotaSlot[],
  activeRoleIds: ReadonlySet<number>,
): { roleId: number; contactId: number }[] {
  const taken = new Set(to.filter((s) => s.contactId && s.status !== 'open').map((s) => s.roleId));
  return from
    .filter(
      (s) =>
        s.contactId !== null &&
        (s.status === 'asked' || s.status === 'accepted') &&
        activeRoleIds.has(s.roleId) &&
        !taken.has(s.roleId),
    )
    .map((s) => ({ roleId: s.roleId, contactId: s.contactId as number }));
}

// ---------------------------------------------------------------------------
// Changes from the Studio
// ---------------------------------------------------------------------------

export type StudioChange =
  | { kind: 'assign'; contactId: number }
  | { kind: 'status'; status: Exclude<RotaStatus, 'open'> }
  | { kind: 'unassign' };

export interface SlotPatch {
  contactId: number | null;
  status: RotaStatus;
  /** A fresh nonce, null to clear it, or undefined to keep the stored one. */
  nonce: string | null | undefined;
  /** True when reminded_at goes back to NULL (a new person should get their own). */
  resetReminder: boolean;
}

export type Decision<T> = { ok: true; value: T } | { ok: false; error: string };

/**
 * What a Studio change does to a slot (or to an empty cell, `current` null).
 * Assigning someone new asks them (status Asked, a new nonce, a reminder still
 * to come); assigning the same person changes nothing. A status needs a person.
 */
export function planStudioChange(
  current: Pick<RotaSlot, 'contactId' | 'status'> | null,
  change: StudioChange,
  newNonce: () => string,
): Decision<SlotPatch | null> {
  if (change.kind === 'assign') {
    if (current?.contactId === change.contactId && current.status !== 'open') {
      return { ok: true, value: null };
    }
    return {
      ok: true,
      value: {
        contactId: change.contactId,
        status: 'asked',
        nonce: newNonce(),
        resetReminder: true,
      },
    };
  }
  if (change.kind === 'unassign') {
    if (!current || current.status === 'open') return { ok: true, value: null };
    return {
      ok: true,
      value: { contactId: null, status: 'open', nonce: null, resetReminder: true },
    };
  }
  if (!current?.contactId || current.status === 'open') {
    return { ok: false, error: 'Pick someone for this first.' };
  }
  if (current.status === change.status) return { ok: true, value: null };
  return {
    ok: true,
    value: {
      contactId: current.contactId,
      status: change.status,
      nonce: undefined,
      resetReminder: false,
    },
  };
}

// ---------------------------------------------------------------------------
// The volunteer's own answer (the signed link)
// ---------------------------------------------------------------------------

export type RespondAction = 'accept' | 'decline';

export const isRespondAction = (v: unknown): v is RespondAction =>
  v === 'accept' || v === 'decline';

export type RespondOutcome =
  | { kind: 'changed'; status: 'accepted' | 'declined' }
  | { kind: 'same'; status: 'accepted' | 'declined' }
  | { kind: 'gone' };

/**
 * A volunteer pressed Accept or Can't make it. The link must still belong to them:
 * same slot, same nonce, still theirs (not open). They may change their mind until
 * the link expires.
 */
export function planRespond(
  slot: Pick<RotaSlotRow, 'contact_id' | 'status' | 'token_nonce'> | null,
  nonce: string,
  action: RespondAction,
): RespondOutcome {
  if (!slot || !slot.contact_id || slot.status === 'open' || !slot.token_nonce) {
    return { kind: 'gone' };
  }
  if (slot.token_nonce !== nonce) return { kind: 'gone' };
  const status = action === 'accept' ? 'accepted' : 'declined';
  return slot.status === status ? { kind: 'same', status } : { kind: 'changed', status };
}

// ---------------------------------------------------------------------------
// Reminders
// ---------------------------------------------------------------------------

/**
 * Who gets a reminder for `date`: someone on the slot, Asked or Confirmed (never a
 * person who already said no), and not reminded yet. The store claims each slot
 * (reminded_at set where it is still NULL) before sending, so two runs at once
 * still send one email each.
 */
export function reminderTargets<
  T extends Pick<RotaSlot, 'date' | 'contactId' | 'status' | 'remindedAt'>,
>(slots: readonly T[], date: string): T[] {
  return slots.filter(
    (s) =>
      s.date === date &&
      s.contactId !== null &&
      (s.status === 'asked' || s.status === 'accepted') &&
      !s.remindedAt,
  );
}

/** "Sunday School at 9:45 am and Worship at 11:00 am", or '' when nothing is known. */
export function servicesLine(services: readonly { label: string; timeLabel: string }[]): string {
  return andList(
    services
      .filter((s) => s.timeLabel)
      .map((s) => (s.label ? `${s.label} at ${s.timeLabel}` : s.timeLabel)),
  );
}

/** "Greeter on Sunday, December 20" for a subject line. */
export const reminderSubject = (role: string, date: string) =>
  `Serving this Sunday: ${role}, ${sundayLabel(date).replace('Sunday, ', '')}`;

// ---------------------------------------------------------------------------
// Signed links
// ---------------------------------------------------------------------------

/**
 * The purpose signed into a rota link. mail-token.ts (PORTABLE) types purposes as
 * confirm | unsub; its verify compares the string, so a rota link can never be
 * replayed as either of those, nor they as this.
 */
const ROTA_PURPOSE = 'rota' as unknown as TokenPurpose;

/** The end of the service day on the church's clock (05:00 UTC the next day is midnight EST). */
export const rotaLinkExpiry = (date: string) =>
  Math.floor(Date.parse(`${addDays(date, 1)}T05:00:00Z`) / 1000);

/** A random nonce, 16 hex characters. */
export function makeNonce(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function rotaToken(secret: string, slotId: number, nonce: string, date: string) {
  return signToken(secret, {
    e: `rota:${slotId}:${nonce}`,
    p: ROTA_PURPOSE,
    x: rotaLinkExpiry(date),
  });
}

/** The slot id and nonce, when the link is genuine and not expired. */
export async function readRotaToken(
  secret: string,
  token: unknown,
  nowMs: number = Date.now(),
): Promise<{ slotId: number; nonce: string } | null> {
  const payload = await verifyToken(secret, token, ROTA_PURPOSE, nowMs);
  if (!payload || typeof payload.x !== 'number') return null;
  const m = /^rota:(\d+):([0-9a-f]{8,64})$/.exec(payload.e);
  return m ? { slotId: Number(m[1]), nonce: m[2] } : null;
}

export const respondUrl = (origin: string, token: string, action?: RespondAction) =>
  `${origin.replace(/\/+$/, '')}/api/rota/respond/?t=${encodeURIComponent(token)}${action ? `&a=${action}` : ''}`;

// ---------------------------------------------------------------------------
// Roles
// ---------------------------------------------------------------------------

export const ROLE_NAME_MAX = 40;
export const MAX_ROLES = 30;

/** A role name: one line, trimmed, at most 40 characters. '' when unusable. */
export const cleanRoleName = (v: unknown) =>
  typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, ROLE_NAME_MAX) : '';

/** The sort values after moving one role up or down one place. */
export function moveRole(
  roles: readonly RotaRole[],
  id: number,
  delta: -1 | 1,
): { id: number; sort: number }[] {
  const list = sortRoles(roles);
  const at = list.findIndex((r) => r.id === id);
  const to = at + delta;
  if (at < 0 || to < 0 || to >= list.length) return [];
  const next = [...list];
  [next[at], next[to]] = [next[to], next[at]];
  return next
    .map((r, i) => ({ id: r.id, sort: (i + 1) * 10 }))
    .filter((r, i) => list[i].id !== r.id || list[i].sort !== r.sort);
}
