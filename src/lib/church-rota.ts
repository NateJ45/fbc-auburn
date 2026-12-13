// Safe to edit by hand (the words especially)
// =============================================================================
// church-rota - the serving rota's rules (FBC Auburn, 2026-12-13; services,
// jobs and people 2026-12-13, migration 0009)
// =============================================================================
// Pure: no D1, no Sanity, no React, no network and no clock (today comes in), so
// node --test reaches every rule (church-rota.test.ts). The D1 store and the
// Studio route are src/lib/studio-rota.ts; the public Accept / Can't make it page
// is src/lib/rota-respond.ts; the reminder email is renderRotaReminder in
// src/lib/auburn-mail.ts; the noticeboard page is src/lib/rota-print.ts.
//
// The model (docs/agent/studio-rota.md):
//   rota_services      Sunday worship (seeded), Wednesday Bible study, Christmas Eve...
//                      weekly (a weekday) or once (a date), each with a time. Paused
//                      (active 0) or removed (hidden 1, when it has history); never
//                      hard-deleted once anyone was put down for it.
//   rota_roles         the jobs: Greeter, Sound... each with `needed` (people per
//                      service, 1 to 10). Hidden, never deleted.
//   rota_service_roles the jobs a service does NOT need (enabled 0). No row: on.
//   rota_slots         one row per (date, service, job, position 1..needed): who (a
//                      contact) and a status open | asked | accepted | declined.
//   rota_skills        which jobs a volunteer can do.
//   rota_away          dates a volunteer is away (from, to, note).
//   rota_people        a volunteer paused ("not serving for now").
//   rota_settings      monthly limit (warn past it) and how many days ahead reminders go.
//   Volunteers ARE contacts (src/lib/church-contacts.ts), tagged "volunteer".
//
// An occurrence is one service on one date ("Sunday worship on December 20"). The
// grid's columns are occurrences in date order.
//
// The signed links in a reminder carry the slot id, a nonce (token_nonce) and the
// date. The nonce changes whenever the slot is given to someone else, so an old
// link stops working the moment it no longer belongs to the person who has it.
// Links expire at the end of the service day.
//
// Imports are relative with .ts endings so node --test can load it.
// =============================================================================

import { addDays, andList, churchNow, clockLabel, monthDay, weekdayOf } from './church-facts.ts';
import { isPlaceholderEmail } from './church-contacts.ts';
import { signToken, verifyToken, type TokenPurpose } from './mail-token.ts';

/** The first migration's tables. migrations/0008_rota.sql must carry this verbatim (the test checks). */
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

/**
 * The second migration (services, jobs with more than one person, volunteers' skills,
 * away dates and pauses, settings). migrations/0009_rota_services.sql must carry this
 * verbatim (the test checks). The rota_slots rebuild keeps every row and every id (the
 * Inbox's status rows point at slot ids), puts each one on the seeded Sunday service
 * (id 1) in position 1, and is safe on an empty table.
 */
export const ROTA_SERVICES_DDL = `CREATE TABLE IF NOT EXISTS rota_services (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  -- weekly | once
  kind TEXT NOT NULL DEFAULT 'weekly',
  -- Weekly: 0 Sunday to 6 Saturday. NULL for a one-off.
  weekday INTEGER,
  -- A one-off: YYYY-MM-DD. NULL for a weekly service.
  date TEXT,
  -- HH:MM on the church's clock.
  time TEXT NOT NULL DEFAULT '11:00',
  -- 0 pauses it: off the grid, kept in the Services list.
  active INTEGER NOT NULL DEFAULT 1,
  -- 1 removes it from the tool but keeps who served (a service with history is never deleted).
  hidden INTEGER NOT NULL DEFAULT 0,
  sort INTEGER NOT NULL DEFAULT 0
);

-- The jobs a service does not need (enabled 0). No row means the job is on.
CREATE TABLE IF NOT EXISTS rota_service_roles (
  service_id INTEGER NOT NULL,
  role_id INTEGER NOT NULL,
  enabled INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (service_id, role_id)
);

-- Which jobs a volunteer (a contact) can do.
CREATE TABLE IF NOT EXISTS rota_skills (
  contact_id INTEGER NOT NULL,
  role_id INTEGER NOT NULL,
  PRIMARY KEY (contact_id, role_id)
);

-- Dates a volunteer is away, inclusive. The note is for the team only.
CREATE TABLE IF NOT EXISTS rota_away (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  contact_id INTEGER NOT NULL,
  from_date TEXT NOT NULL,
  to_date TEXT NOT NULL,
  note TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS rota_away_contact ON rota_away (contact_id, to_date);

-- A volunteer who is not serving for now (paused 1).
CREATE TABLE IF NOT EXISTS rota_people (
  contact_id INTEGER PRIMARY KEY,
  paused INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);

-- monthly_limit and remind_days. No row: the defaults in church-rota.ts.
CREATE TABLE IF NOT EXISTS rota_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

-- People per service for each job (1 to 10).
ALTER TABLE rota_roles ADD COLUMN needed INTEGER NOT NULL DEFAULT 1;

-- rota_slots gains the service and a position: rebuilt, keeping every row and id.
CREATE TABLE rota_slots_next (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  -- The date of the service, YYYY-MM-DD on the church's clock.
  service_date TEXT NOT NULL,
  -- A row in rota_services. Rows from 0008 belong to the seeded Sunday service (1).
  service_id INTEGER NOT NULL DEFAULT 1,
  role_id INTEGER NOT NULL,
  -- 1 to the job's needed. A filled position past it is kept ("more than needed").
  position INTEGER NOT NULL DEFAULT 1,
  -- A row in contacts (0007), or NULL while the slot is open.
  contact_id INTEGER,
  -- open | asked | accepted | declined
  status TEXT NOT NULL DEFAULT 'open',
  -- Signed into the Accept / Can't make it links; changes when the slot changes hands.
  token_nonce TEXT,
  -- When the reminder email went out. Set before sending, so a second run never sends twice.
  reminded_at TEXT,
  updated_at TEXT NOT NULL,
  UNIQUE (service_date, service_id, role_id, position)
);
INSERT INTO rota_slots_next (id, service_date, service_id, role_id, position, contact_id, status, token_nonce, reminded_at, updated_at)
  SELECT id, service_date, 1, role_id, 1, contact_id, status, token_nonce, reminded_at, updated_at FROM rota_slots;
DROP TABLE rota_slots;
ALTER TABLE rota_slots_next RENAME TO rota_slots;
CREATE INDEX IF NOT EXISTS rota_slots_contact ON rota_slots (contact_id);
CREATE INDEX IF NOT EXISTS rota_slots_status ON rota_slots (status, service_date);
CREATE INDEX IF NOT EXISTS rota_slots_service ON rota_slots (service_id, service_date);

-- The Sunday service every 0008 row belongs to. 11:00 is Church facts' worship time
-- (FALLBACK_FACTS in church-facts.ts; the test checks they agree). Fixed id, so a
-- second apply adds nothing.
INSERT OR IGNORE INTO rota_services (id, name, kind, weekday, date, time, active, hidden, sort) VALUES
  (1, 'Sunday worship', 'weekly', 0, NULL, '11:00', 1, 0, 10);`;

/** The starter roles the first migration seeds. Renamed, reordered or hidden in the Rota tool. */
export const DEFAULT_ROLES = ['Greeter', 'Sound', 'Slides', 'Nursery', 'Coffee', 'Reader'] as const;

/** The seeded service (0009): every slot from before services existed belongs to it. */
export const DEFAULT_SERVICE = {
  id: 1,
  name: 'Sunday worship',
  weekday: 0,
  time: '11:00',
} as const;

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

/** A position that still needs someone: nobody on it, or the person said no. */
export const needsSomeone = (status: RotaStatus) => status === 'open' || status === 'declined';

/** Someone is down for it and has not said no. */
export const isServing = (status: string) => status === 'asked' || status === 'accepted';

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------

export interface RotaSettings {
  /** Warn when someone would serve more than this many times in a month. */
  monthlyLimit: number;
  /** Reminders go out this many days before each service. */
  remindDays: number;
}

export const DEFAULT_SETTINGS: RotaSettings = { monthlyLimit: 2, remindDays: 3 };
export const SETTING_LIMITS = {
  monthlyLimit: { min: 1, max: 10 },
  remindDays: { min: 1, max: 7 },
} as const;

/** A whole number within bounds, or null. */
export function intIn(v: unknown, min: number, max: number): number | null {
  const n = typeof v === 'string' && v.trim() !== '' ? Number(v) : v;
  return typeof n === 'number' && Number.isInteger(n) && n >= min && n <= max ? n : null;
}

/** The stored settings rows, defaults where a row is missing or out of range. */
export function readSettings(rows: readonly { key: string; value: string }[]): RotaSettings {
  const by = new Map(rows.map((r) => [r.key, r.value]));
  const pick = (key: 'monthlyLimit' | 'remindDays', col: string) =>
    intIn(by.get(col), SETTING_LIMITS[key].min, SETTING_LIMITS[key].max) ?? DEFAULT_SETTINGS[key];
  return {
    monthlyLimit: pick('monthlyLimit', 'monthly_limit'),
    remindDays: pick('remindDays', 'remind_days'),
  };
}

// ---------------------------------------------------------------------------
// Rows
// ---------------------------------------------------------------------------

export interface RotaRoleRow {
  id: number;
  name: string;
  sort: number;
  active: number;
  needed?: number | null;
}

export interface RotaServiceRow {
  id: number;
  name: string;
  kind: string;
  weekday: number | null;
  date: string | null;
  time: string;
  active: number;
  hidden: number;
  sort: number;
}

export interface RotaSlotRow {
  id: number;
  service_date: string;
  service_id: number;
  role_id: number;
  position: number;
  contact_id: number | null;
  status: string;
  token_nonce: string | null;
  reminded_at: string | null;
  updated_at: string;
}

export interface AwaySpell {
  id: number;
  from: string;
  to: string;
  note: string;
}

/** A person as the Rota tool sees them: a contact, trimmed, with their rota details. */
export interface RotaPerson {
  id: number;
  name: string;
  /** '' when the contact has no real email (a placeholder address, see church-contacts.ts). */
  email: string;
  phone: string;
  volunteer: boolean;
  paused: boolean;
  /** Role ids they can do. */
  skills: number[];
  away: AwaySpell[];
}

export interface RotaRole {
  id: number;
  name: string;
  sort: number;
  active: boolean;
  needed: number;
}

export type ServiceKind = 'weekly' | 'once';

export interface RotaService {
  id: number;
  name: string;
  kind: ServiceKind;
  weekday: number | null;
  date: string | null;
  /** HH:MM */
  time: string;
  active: boolean;
  hidden: boolean;
  sort: number;
}

export interface RotaSlot {
  id: number;
  date: string;
  serviceId: number;
  roleId: number;
  position: number;
  contactId: number | null;
  status: RotaStatus;
  remindedAt: string | null;
  updatedAt: string;
}

export const MAX_NEEDED = 10;

export const toRole = (r: RotaRoleRow): RotaRole => ({
  id: r.id,
  name: r.name,
  sort: r.sort,
  active: Boolean(r.active),
  needed: intIn(r.needed, 1, MAX_NEEDED) ?? 1,
});

export const toService = (r: RotaServiceRow): RotaService => ({
  id: r.id,
  name: r.name,
  kind: r.kind === 'once' ? 'once' : 'weekly',
  weekday: r.weekday ?? null,
  date: r.date ?? null,
  time: r.time,
  active: Boolean(r.active),
  hidden: Boolean(r.hidden),
  sort: r.sort,
});

/** A stored slot for the screen. The nonce never leaves the server. */
export const toSlot = (r: RotaSlotRow): RotaSlot => ({
  id: r.id,
  date: r.service_date,
  serviceId: r.service_id ?? DEFAULT_SERVICE.id,
  roleId: r.role_id,
  position: r.position ?? 1,
  contactId: r.contact_id ?? null,
  status: isRotaStatus(r.status) ? r.status : 'open',
  remindedAt: r.reminded_at ?? null,
  updatedAt: r.updated_at,
});

/** Roles (or services) in order: sort, then id. */
export const sortRoles = <T extends { sort: number; id: number }>(roles: readonly T[]): T[] =>
  [...roles].sort((a, b) => a.sort - b.sort || a.id - b.id);

/** A contact's real email, or '' for none (empty or a placeholder). */
export const realEmail = (email: string | null | undefined) =>
  email && !isPlaceholderEmail(email) ? email : '';

// ---------------------------------------------------------------------------
// Dates and times
// ---------------------------------------------------------------------------

export const isIsoDate = (v: unknown): v is string =>
  typeof v === 'string' &&
  /^\d{4}-\d{2}-\d{2}$/.test(v) &&
  !Number.isNaN(Date.parse(`${v}T12:00:00Z`)) &&
  new Date(`${v}T12:00:00Z`).toISOString().slice(0, 10) === v;

/** HH:MM, 24-hour, two digits each. */
export const isClock = (v: unknown): v is string =>
  typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);

export const isSunday = (iso: string) => isIsoDate(iso) && weekdayOf(iso) === 0;

export const WEEKDAY_WORDS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

/** The Sunday on or after a date. */
export const sundayOnOrAfter = (iso: string) => addDays(iso, (7 - weekdayOf(iso)) % 7);

/** The Sunday on or before a date (the first day of its week). */
export const sundayOnOrBefore = (iso: string) => addDays(iso, -weekdayOf(iso));

/** Today on the church's clock. */
export const churchToday = (now: Date) => churchNow(now).date;

/** The next Sunday on the church's clock: today when today is Sunday, else the coming one. */
export const nextSunday = (now: Date) => sundayOnOrAfter(churchToday(now));

/** `count` Sundays starting with the one on or after `fromIso`. */
export function sundays(fromIso: string, count: number): string[] {
  const first = sundayOnOrAfter(fromIso);
  return Array.from({ length: Math.max(0, count) }, (_, i) => addDays(first, i * 7));
}

/** "Sunday, December 20". */
export const dateLabel = (iso: string) => `${WEEKDAY_WORDS[weekdayOf(iso)]}, ${monthDay(iso)}`;

/** "Dec 20" for a narrow column head. */
export const shortDate = (iso: string) => {
  const [month, day] = monthDay(iso).split(' ');
  return `${month.slice(0, 3)} ${day}`;
};

/** "Sun" for a narrow column head. */
export const shortDay = (iso: string) => WEEKDAY_WORDS[weekdayOf(iso)].slice(0, 3);

/** "11:00 am" from "11:00"; '' when it is not a time. */
export const timeLabel = (hhmm: string) => {
  if (!isClock(hhmm)) return '';
  const [h, m] = hhmm.split(':').map(Number);
  return clockLabel(h * 60 + m);
};

/** "2026-12" for a date. */
export const monthOf = (iso: string) => iso.slice(0, 7);

/** The first and last day of a YYYY-MM month. */
export function monthRange(month: string): { from: string; to: string } {
  const from = `${month}-01`;
  const [y, m] = month.split('-').map(Number);
  const next = m === 12 ? `${y + 1}-01-01` : `${y}-${String(m + 1).padStart(2, '0')}-01`;
  return { from, to: addDays(next, -1) };
}

/** "December 2026". */
export const monthLabel = (month: string) =>
  `${monthDay(`${month}-01`).split(' ')[0]} ${month.slice(0, 4)}`;

/** How many weeks one GET may ask for, and the default. */
export const MAX_WEEKS = 12;
export const DEFAULT_WEEKS = 4;

// ---------------------------------------------------------------------------
// Services and occurrences
// ---------------------------------------------------------------------------

/** One service on one date: a column of the grid. */
export interface Occurrence {
  /** `${date}|${serviceId}` */
  key: string;
  date: string;
  service: RotaService;
}

export const occKey = (date: string, serviceId: number) => `${date}|${serviceId}`;

/** "Wednesday at 6:00 pm" or "December 24 at 7:00 pm", for the Services list. */
export function serviceWhen(s: Pick<RotaService, 'kind' | 'weekday' | 'date' | 'time'>): string {
  const t = timeLabel(s.time);
  const day =
    s.kind === 'once'
      ? s.date && isIsoDate(s.date)
        ? dateLabel(s.date)
        : 'One date'
      : `Every ${WEEKDAY_WORDS[s.weekday ?? 0]}`;
  return t ? `${day} at ${t}` : day;
}

/** Does this service meet on this date (and is it on the grid at all)? */
export function meetsOn(s: RotaService, date: string): boolean {
  if (!s.active || s.hidden || !isIsoDate(date)) return false;
  return s.kind === 'once' ? s.date === date : s.weekday === weekdayOf(date);
}

/**
 * Every occurrence from `from` to `to` inclusive, in date order, then time, then the
 * Services list order. Paused and removed services are left out.
 */
export function occurrences(
  services: readonly RotaService[],
  from: string,
  to: string,
): Occurrence[] {
  const out: Occurrence[] = [];
  const live = sortRoles(services.filter((s) => s.active && !s.hidden));
  for (let d = from; d <= to; d = addDays(d, 1)) {
    for (const s of live)
      if (meetsOn(s, d)) out.push({ key: occKey(d, s.id), date: d, service: s });
  }
  return out.sort(
    (a, b) =>
      a.date.localeCompare(b.date) ||
      a.service.time.localeCompare(b.service.time) ||
      a.service.sort - b.service.sort ||
      a.service.id - b.service.id,
  );
}

/** The previous dates a service met, newest first, before `before` (for "Copy from"). */
export function previousDates(service: RotaService, before: string, count: number): string[] {
  const out: string[] = [];
  if (service.kind === 'once') return out;
  let d = addDays(before, -1);
  for (let i = 0; i < 400 && out.length < count; i++, d = addDays(d, -1)) {
    if (service.weekday === weekdayOf(d)) out.push(d);
  }
  return out;
}

/** A key for the "off" pairs of rota_service_roles. */
export const pairKey = (serviceId: number, roleId: number) => `${serviceId}:${roleId}`;

/** Is this job needed at this service? (No row in rota_service_roles: yes.) */
export const roleOn = (off: ReadonlySet<string>, serviceId: number, roleId: number) =>
  !off.has(pairKey(serviceId, roleId));

// ---------------------------------------------------------------------------
// The grid
// ---------------------------------------------------------------------------

export interface GridPosition {
  position: number;
  slot: RotaSlot | null;
  status: RotaStatus;
  person: RotaPerson | null;
  /** A filled position past the job's `needed` (or at a service that no longer needs the job). */
  extra: boolean;
}

export interface GridCell {
  occ: Occurrence;
  role: RotaRole;
  /** The job is needed at this service. */
  enabled: boolean;
  positions: GridPosition[];
  /** How many filled positions are past what is needed. */
  over: number;
}

export interface GridRow {
  role: RotaRole;
  cells: GridCell[];
}

export interface RotaGrid {
  occurrences: Occurrence[];
  rows: GridRow[];
  /** Per occurrence key, how many needed positions still need someone. */
  open: Record<string, number>;
}

/** A slot is someone's when it names a contact still in Contacts and is not open. */
const filled = (slot: RotaSlot | null, person: RotaPerson | null) =>
  Boolean(slot && person && slot.status !== 'open');

/**
 * Occurrences across, active jobs down. Each cell has the job's `needed` positions;
 * a filled position past that (needed was lowered, or the job was switched off for
 * the service) is kept and marked extra. A slot whose contact left Contacts reads open.
 */
export function buildGrid(
  occs: readonly Occurrence[],
  roles: readonly RotaRole[],
  off: ReadonlySet<string>,
  slots: readonly RotaSlot[],
  people: readonly RotaPerson[],
): RotaGrid {
  const byCell = new Map<string, RotaSlot[]>();
  for (const s of slots) {
    const k = `${occKey(s.date, s.serviceId)}|${s.roleId}`;
    const list = byCell.get(k) ?? [];
    list.push(s);
    byCell.set(k, list);
  }
  const byId = new Map(people.map((p) => [p.id, p]));
  const open: Record<string, number> = Object.fromEntries(occs.map((o) => [o.key, 0]));
  const rows = sortRoles(roles.filter((r) => r.active)).map((role) => ({
    role,
    cells: occs.map((occ): GridCell => {
      const enabled = roleOn(off, occ.service.id, role.id);
      const needed = enabled ? role.needed : 0;
      const here = byCell.get(`${occ.key}|${role.id}`) ?? [];
      const at = new Map(here.map((s) => [s.position, s]));
      const positions: GridPosition[] = [];
      for (let p = 1; p <= needed; p++) {
        const slot = at.get(p) ?? null;
        const person = slot?.contactId ? (byId.get(slot.contactId) ?? null) : null;
        const status: RotaStatus = slot && filled(slot, person) ? slot.status : 'open';
        if (needsSomeone(status)) open[occ.key]++;
        positions.push({ position: p, slot, status, person, extra: false });
      }
      for (const slot of [...here].sort((a, b) => a.position - b.position)) {
        if (slot.position <= needed) continue;
        const person = slot.contactId ? (byId.get(slot.contactId) ?? null) : null;
        if (!filled(slot, person)) continue;
        positions.push({ position: slot.position, slot, status: slot.status, person, extra: true });
      }
      return { occ, role, enabled, positions, over: positions.filter((p) => p.extra).length };
    }),
  }));
  return { occurrences: [...occs], rows, open };
}

/** Per occurrence, for the phone list: each job with its positions. Jobs not needed are left out. */
export function byOccurrence(grid: RotaGrid): { occ: Occurrence; cells: GridCell[] }[] {
  return grid.occurrences.map((occ, i) => ({
    occ,
    cells: grid.rows.map((r) => r.cells[i]).filter((c) => c.enabled || c.over > 0),
  }));
}

// ---------------------------------------------------------------------------
// Copy from an earlier date
// ---------------------------------------------------------------------------

/**
 * What "Copy from..." fills in: for each job the service needs, the people who served
 * (or were asked) on `from`, in position order, into `to`'s EMPTY positions only (no
 * slot, or an open one; a "Can't make it" stays for someone to look at). Never a person
 * who said no, never someone already in that job on `to`. Each copied slot starts Asked.
 */
export function copyPlan(
  from: readonly RotaSlot[],
  to: readonly RotaSlot[],
  roles: readonly Pick<RotaRole, 'id' | 'needed' | 'active'>[],
  enabled: (roleId: number) => boolean,
): { roleId: number; position: number; contactId: number }[] {
  const out: { roleId: number; position: number; contactId: number }[] = [];
  for (const role of roles) {
    if (!role.active || !enabled(role.id)) continue;
    const source = from
      .filter((s) => s.roleId === role.id && s.contactId !== null && isServing(s.status))
      .sort((a, b) => a.position - b.position);
    const target = to.filter((s) => s.roleId === role.id);
    const already = new Set(
      target.filter((s) => s.contactId !== null && s.status !== 'open').map((s) => s.contactId),
    );
    const empty: number[] = [];
    for (let p = 1; p <= role.needed; p++) {
      const s = target.find((t) => t.position === p);
      if (!s || s.status === 'open' || s.contactId === null) empty.push(p);
    }
    for (const s of source) {
      if (!empty.length) break;
      if (already.has(s.contactId)) continue;
      already.add(s.contactId);
      out.push({
        roleId: role.id,
        position: empty.shift() as number,
        contactId: s.contactId as number,
      });
    }
  }
  return out;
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
 * Is a write stale? Every write from the tool carries the updated_at it last saw for
 * that position (null for a position with no row yet). Anything else means someone
 * changed it in between, and the write is refused (409) so nobody is overwritten.
 */
export const isStale = (
  current: Pick<RotaSlot, 'updatedAt'> | null,
  expect: string | null | undefined,
): boolean => expect === undefined || (current?.updatedAt ?? null) !== expect;

/**
 * What a Studio change does to a slot (or to an empty position, `current` null).
 * Assigning someone new asks them (status Asked, a new nonce, a reminder still to
 * come); assigning the same person changes nothing. A status needs a person.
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
// The picker: who to suggest for a position, and what to warn about
// ---------------------------------------------------------------------------

export type PickWarning = 'paused' | 'away' | 'same-service' | 'busy-month' | 'no-email';

/** Short words for each warning (shown, never blocking). */
export function warningWords(w: PickWarning, count = 0, limit = 0): string {
  switch (w) {
    case 'paused':
      return 'Not serving for now';
    case 'away':
      return 'Away that day';
    case 'same-service':
      return 'Already serving at this service';
    case 'busy-month':
      return `This would be ${count} times this month (the limit is ${limit})`;
    case 'no-email':
      return 'No email, so no reminders';
  }
}

export interface PickContext {
  date: string;
  serviceId: number;
  roleId: number;
  /** Slots covering at least the whole month of `date`. */
  slots: readonly RotaSlot[];
  monthlyLimit: number;
  /** The person on the position now, left out of the list. */
  currentId?: number | null;
}

export interface PickRow {
  person: RotaPerson;
  canDo: boolean;
  /** Can do the job, is not paused, away or already serving here, and is under the monthly limit. */
  suggested: boolean;
  warnings: PickWarning[];
  /** Times serving this month, not counting this position. */
  monthCount: number;
}

/** Is a person away on a date? */
export const awayOn = (p: Pick<RotaPerson, 'away'>, date: string) =>
  p.away.some((a) => a.from <= date && date <= a.to);

/**
 * Everyone, with warnings, in picker order: suggested first (can do the job and is free),
 * then the rest; volunteers before other contacts; then by name.
 */
export function pickerRows(people: readonly RotaPerson[], ctx: PickContext): PickRow[] {
  const month = monthOf(ctx.date);
  const counts = new Map<number, number>();
  const here = new Set<number>();
  for (const s of ctx.slots) {
    if (s.contactId === null || !isServing(s.status)) continue;
    if (monthOf(s.date) === month) counts.set(s.contactId, (counts.get(s.contactId) ?? 0) + 1);
    if (s.date === ctx.date && s.serviceId === ctx.serviceId) here.add(s.contactId);
  }
  return people
    .filter((p) => p.id !== ctx.currentId)
    .map((person): PickRow => {
      const monthCount = counts.get(person.id) ?? 0;
      const warnings: PickWarning[] = [];
      if (person.paused) warnings.push('paused');
      if (awayOn(person, ctx.date)) warnings.push('away');
      if (here.has(person.id)) warnings.push('same-service');
      if (monthCount + 1 > ctx.monthlyLimit) warnings.push('busy-month');
      if (!person.email) warnings.push('no-email');
      const canDo = person.skills.includes(ctx.roleId);
      const suggested = canDo && warnings.every((w) => w === 'no-email');
      return { person, canDo, suggested, warnings, monthCount };
    })
    .sort(
      (a, b) =>
        Number(b.suggested) - Number(a.suggested) ||
        Number(b.person.volunteer) - Number(a.person.volunteer) ||
        Number(b.canDo) - Number(a.canDo) ||
        a.person.name.localeCompare(b.person.name, 'en-US'),
    );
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
  /** The slot is no longer theirs: given to someone else, or they were taken off. */
  | { kind: 'moved' }
  | { kind: 'gone' };

/**
 * A volunteer pressed Accept or Can't make it. The link must still belong to them:
 * same slot, same nonce, same date, still theirs (not open). They may change their
 * mind until the link expires.
 */
export function planRespond(
  slot: Pick<RotaSlotRow, 'contact_id' | 'status' | 'token_nonce' | 'service_date'> | null,
  link: { nonce: string; date: string | null },
  action: RespondAction,
): RespondOutcome {
  if (!slot) return { kind: 'gone' };
  if (link.date && link.date !== slot.service_date) return { kind: 'moved' };
  if (!slot.contact_id || slot.status === 'open' || !slot.token_nonce) return { kind: 'moved' };
  if (slot.token_nonce !== link.nonce) return { kind: 'moved' };
  const status = action === 'accept' ? 'accepted' : 'declined';
  return slot.status === status ? { kind: 'same', status } : { kind: 'changed', status };
}

// ---------------------------------------------------------------------------
// Reminders
// ---------------------------------------------------------------------------

/** The date reminders go out for on a given day: `remindDays` ahead on the church's clock. */
export const reminderDate = (now: Date, remindDays: number) =>
  addDays(churchToday(now), remindDays);

export interface ReminderCandidate {
  contactId: number | null;
  status: string;
  remindedAt: string | null;
  serviceId: number;
  /** The contact's real email, or ''. */
  email: string;
  paused: boolean;
  away: boolean;
}

export interface ReminderPlan<T> {
  send: T[];
  /** Counts of the people left out, for the run log (never names). */
  paused: number;
  away: number;
  noEmail: number;
}

/**
 * Who gets a reminder: someone on the slot, Asked or Confirmed (never a person who said
 * no), not reminded yet, with an email, not paused and not away that day. `serviceId`
 * narrows it to one service ("Send reminders now" picks an occurrence). The store claims
 * each slot (reminded_at set where it is still NULL) before sending, so two runs at once
 * still send one email each.
 */
export function reminderPlan<T extends ReminderCandidate>(
  slots: readonly T[],
  serviceId?: number,
): ReminderPlan<T> {
  const plan: ReminderPlan<T> = { send: [], paused: 0, away: 0, noEmail: 0 };
  for (const s of slots) {
    if (serviceId !== undefined && s.serviceId !== serviceId) continue;
    if (s.contactId === null || !isServing(s.status) || s.remindedAt) continue;
    if (s.paused) plan.paused++;
    else if (s.away) plan.away++;
    else if (!s.email) plan.noEmail++;
    else plan.send.push(s);
  }
  return plan;
}

/** "Sunday School at 9:45 am and Worship at 11:00 am", or '' when nothing is known. */
export function servicesLine(services: readonly { label: string; timeLabel: string }[]): string {
  return andList(
    services
      .filter((s) => s.timeLabel)
      .map((s) => (s.label ? `${s.label} at ${s.timeLabel}` : s.timeLabel)),
  );
}

/** "Sunday worship at 11:00 am" for the email and the answer page. */
export const serviceAt = (name: string, hhmm: string) => {
  const t = timeLabel(hhmm);
  return t ? `${name} at ${t}` : name;
};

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
    e: `rota:${slotId}:${nonce}:${date}`,
    p: ROTA_PURPOSE,
    x: rotaLinkExpiry(date),
  });
}

/** The slot id, nonce and date, when the link is genuine and not expired. */
export async function readRotaToken(
  secret: string,
  token: unknown,
  nowMs: number = Date.now(),
): Promise<{ slotId: number; nonce: string; date: string | null } | null> {
  const payload = await verifyToken(secret, token, ROTA_PURPOSE, nowMs);
  if (!payload || typeof payload.x !== 'number') return null;
  // Links from before 0009 had no date; they still read (date null).
  const m = /^rota:(\d+):([0-9a-f]{8,64})(?::(\d{4}-\d{2}-\d{2}))?$/.exec(payload.e);
  return m ? { slotId: Number(m[1]), nonce: m[2], date: m[3] ?? null } : null;
}

export const respondUrl = (origin: string, token: string, action?: RespondAction) =>
  `${origin.replace(/\/+$/, '')}/api/rota/respond/?t=${encodeURIComponent(token)}${action ? `&a=${action}` : ''}`;

// ---------------------------------------------------------------------------
// Checking what the tool sends
// ---------------------------------------------------------------------------

export const ROLE_NAME_MAX = 40;
export const SERVICE_NAME_MAX = 60;
export const PERSON_NAME_MAX = 120;
export const PHONE_MAX = 40;
export const AWAY_NOTE_MAX = 200;
export const MAX_ROLES = 30;
export const MAX_SERVICES = 30;

/**
 * A name: one line, trimmed, 1 to `max` characters. Too long is refused, not cut, so
 * nobody's typing is silently lost.
 */
export function checkName(v: unknown, max: number, what = 'name'): Decision<string> {
  const t = typeof v === 'string' ? v.replace(/\s+/g, ' ').trim() : '';
  if (!t) return { ok: false, error: `Give it a ${what}.` };
  if (t.length > max)
    return { ok: false, error: `That ${what} is too long (${max} characters at most).` };
  return { ok: true, value: t };
}

/** A role name: one line, trimmed, at most 40 characters. '' when unusable. */
export const cleanRoleName = (v: unknown) => {
  const r = checkName(v, ROLE_NAME_MAX);
  return r.ok ? r.value : '';
};

/** Email shape (the contacts rule): something@something.something, 6 to 254 characters. */
export const isEmailShape = (v: unknown): v is string =>
  typeof v === 'string' &&
  v.trim().length >= 6 &&
  v.trim().length <= 254 &&
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

export interface ServiceInput {
  name: string;
  kind: ServiceKind;
  weekday: number | null;
  date: string | null;
  time: string;
}

/** A new or edited service from the tool, checked. */
export function checkService(body: Record<string, unknown>): Decision<ServiceInput> {
  const name = checkName(body.name, SERVICE_NAME_MAX);
  if (!name.ok) return name;
  const kind = body.kind === 'once' ? 'once' : body.kind === 'weekly' ? 'weekly' : null;
  if (!kind) return { ok: false, error: 'Every week, or one date?' };
  if (!isClock(body.time)) return { ok: false, error: 'Give a time like 11:00 or 18:30.' };
  if (kind === 'weekly') {
    const weekday = intIn(body.weekday, 0, 6);
    if (weekday === null) return { ok: false, error: 'Which day of the week?' };
    return { ok: true, value: { name: name.value, kind, weekday, date: null, time: body.time } };
  }
  if (!isIsoDate(body.date)) return { ok: false, error: 'That date is not a real date.' };
  return {
    ok: true,
    value: { name: name.value, kind, weekday: null, date: body.date, time: body.time },
  };
}

/** The sort values after moving one role up or down one place. */
export function moveRole(
  roles: readonly Pick<RotaRole, 'id' | 'sort'>[],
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
