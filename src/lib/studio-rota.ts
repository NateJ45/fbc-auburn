// Foundation, edit with care
// =============================================================================
// studio-rota - the serving rota in D1, its Studio route and its reminders
// (FBC Auburn, 2026-12-13; services, jobs and people, migration 0009)
// =============================================================================
// The database half of the Rota tool. The rules (occurrences, the grid, copy-from,
// status changes, the picker's warnings, who gets a reminder, signed links) are pure
// and live in src/lib/church-rota.ts; this file runs them against CONTACT_DB
// (migrations/0008_rota.sql and 0009_rota_services.sql).
//
//   handleRota(request)     /api/studio/rota/: same origin and a signed-in Studio
//                           member first, on every method (the contacts pattern).
//                           Every write to a position carries the updated_at the tool
//                           last saw; a stale one gets 409 and the current position.
//   sendReminders(...)      one email per volunteer serving at a date (or one
//                           occurrence) who has not had one. Each slot is CLAIMED
//                           (reminded_at set where it is still NULL) before its email
//                           goes, so a double run, or the cron and "Send reminders now"
//                           at once, send one email each. A failed send gives the claim
//                           back. Paused and away people are skipped and counted.
//   rotaDeclines(db)        "Can't make it" answers, for the Inbox and the bell.
//   (The contact card's timeline and "Remove this person" read and release rota
//   slots themselves, in src/lib/studio-contacts.ts.)
//
// Volunteers are contacts (0007). Adding one with an email creates (or finds) the
// contact by email; without one it gets a placeholder address on the reserved .invalid
// domain (church-contacts.ts) and never gets a reminder. D1 only, never the Sanity
// dataset. Logs carry counts only, never a name or an email.
// =============================================================================

import type { D1Database } from './mail-db.ts';
import type { Mailer } from './mail-send.ts';
import { cleanText, normalizeEmail, parseTags, placeholderEmail } from './church-contacts.ts';
import { hasContacts, upsertContact } from './studio-contacts.ts';
import { renderRotaReminder } from './auburn-mail.ts';
import { renderRotaPrint } from './rota-print.ts';
import {
  AWAY_NOTE_MAX,
  checkName,
  checkService,
  churchToday,
  copyPlan,
  DEFAULT_WEEKS,
  dateLabel,
  intIn,
  isIsoDate,
  isRotaStatus,
  isStale,
  makeNonce,
  MAX_NEEDED,
  MAX_ROLES,
  MAX_SERVICES,
  MAX_WEEKS,
  meetsOn,
  monthOf,
  monthRange,
  moveRole,
  occurrences,
  pairKey,
  PERSON_NAME_MAX,
  PHONE_MAX,
  planStudioChange,
  previousDates,
  readSettings,
  realEmail,
  reminderDate,
  reminderPlan,
  respondUrl,
  ROLE_NAME_MAX,
  roleOn,
  rotaToken,
  serviceAt,
  SETTING_LIMITS,
  sortRoles,
  toRole,
  toService,
  toSlot,
  type AwaySpell,
  type RotaPerson,
  type RotaRole,
  type RotaRoleRow,
  type RotaService,
  type RotaServiceRow,
  type RotaSettings,
  type RotaSlot,
  type RotaSlotRow,
  type StudioChange,
} from './church-rota.ts';
import { addDays } from './church-facts.ts';

const SLOT_COLS =
  'id, service_date, service_id, role_id, position, contact_id, status, token_nonce, reminded_at, updated_at';

/** Is migration 0009 in? (rota_services present; 0008 alone reads as not set up yet.) */
export async function hasRota(db: D1Database): Promise<boolean> {
  const r = await db
    .prepare(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name IN ('rota_slots', 'rota_services')",
    )
    .all<{ name: string }>();
  return (r.results ?? []).length === 2;
}

export async function readRoles(db: D1Database): Promise<RotaRole[]> {
  const r = await db
    .prepare('SELECT id, name, sort, active, needed FROM rota_roles ORDER BY sort, id')
    .all<RotaRoleRow>();
  return (r.results ?? []).map(toRole);
}

export async function readServices(db: D1Database): Promise<RotaService[]> {
  const r = await db
    .prepare(
      'SELECT id, name, kind, weekday, date, time, active, hidden, sort FROM rota_services ORDER BY sort, id',
    )
    .all<RotaServiceRow>();
  return (r.results ?? []).map(toService);
}

/** The (service, job) pairs switched off, as pairKey strings. */
export async function readOff(db: D1Database): Promise<Set<string>> {
  const r = await db
    .prepare('SELECT service_id, role_id FROM rota_service_roles WHERE enabled = 0')
    .all<{ service_id: number; role_id: number }>();
  return new Set((r.results ?? []).map((x) => pairKey(x.service_id, x.role_id)));
}

export async function readRotaSettings(db: D1Database): Promise<RotaSettings> {
  const r = await db
    .prepare('SELECT key, value FROM rota_settings')
    .all<{ key: string; value: string }>();
  return readSettings(r.results ?? []);
}

export async function readSlots(db: D1Database, from: string, to: string): Promise<RotaSlot[]> {
  const r = await db
    .prepare(
      `SELECT ${SLOT_COLS} FROM rota_slots WHERE service_date >= ? AND service_date <= ? ORDER BY service_date, service_id, role_id, position`,
    )
    .bind(from, to)
    .all<RotaSlotRow>();
  return (r.results ?? []).map(toSlot);
}

async function slotAt(
  db: D1Database,
  date: string,
  serviceId: number,
  roleId: number,
  position: number,
): Promise<RotaSlotRow | null> {
  return db
    .prepare(
      `SELECT ${SLOT_COLS} FROM rota_slots WHERE service_date = ? AND service_id = ? AND role_id = ? AND position = ?`,
    )
    .bind(date, serviceId, roleId, position)
    .first<RotaSlotRow>();
}

/** Everyone in Contacts, volunteers first, with their rota details. Never more than 2000. */
export async function listPeople(db: D1Database): Promise<RotaPerson[]> {
  const [contacts, skills, away, paused] = await Promise.all([
    db
      .prepare(
        'SELECT id, name, email, phone, tags FROM contacts ORDER BY updated_at DESC LIMIT 2000',
      )
      .all<{
        id: number;
        name: string | null;
        email: string;
        phone: string | null;
        tags: string;
      }>(),
    db
      .prepare('SELECT contact_id, role_id FROM rota_skills')
      .all<{ contact_id: number; role_id: number }>(),
    db
      .prepare('SELECT id, contact_id, from_date, to_date, note FROM rota_away ORDER BY from_date')
      .all<{
        id: number;
        contact_id: number;
        from_date: string;
        to_date: string;
        note: string | null;
      }>(),
    db.prepare('SELECT contact_id FROM rota_people WHERE paused = 1').all<{ contact_id: number }>(),
  ]);
  const skillsOf = new Map<number, number[]>();
  for (const s of skills.results ?? []) {
    skillsOf.set(s.contact_id, [...(skillsOf.get(s.contact_id) ?? []), s.role_id]);
  }
  const awayOf = new Map<number, AwaySpell[]>();
  for (const a of away.results ?? []) {
    awayOf.set(a.contact_id, [
      ...(awayOf.get(a.contact_id) ?? []),
      { id: a.id, from: a.from_date, to: a.to_date, note: a.note ?? '' },
    ]);
  }
  const pausedSet = new Set((paused.results ?? []).map((p) => p.contact_id));
  return (contacts.results ?? [])
    .map((c) => {
      const email = realEmail(c.email);
      return {
        id: c.id,
        name: c.name || email || 'Someone with no name',
        email,
        phone: c.phone ?? '',
        volunteer: parseTags(c.tags).includes('volunteer'),
        paused: pausedSet.has(c.id),
        skills: skillsOf.get(c.id) ?? [],
        away: awayOf.get(c.id) ?? [],
      };
    })
    .sort(
      (a, b) => Number(b.volunteer) - Number(a.volunteer) || a.name.localeCompare(b.name, 'en-US'),
    );
}

/** Write a planned change to one position. */
async function writeSlot(
  db: D1Database,
  where: { date: string; serviceId: number; roleId: number; position: number },
  existing: RotaSlotRow | null,
  patch: {
    contactId: number | null;
    status: string;
    nonce: string | null | undefined;
    resetReminder: boolean;
  },
  at: string,
): Promise<void> {
  if (!existing) {
    await db
      .prepare(
        'INSERT INTO rota_slots (service_date, service_id, role_id, position, contact_id, status, token_nonce, reminded_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, NULL, ?)',
      )
      .bind(
        where.date,
        where.serviceId,
        where.roleId,
        where.position,
        patch.contactId,
        patch.status,
        patch.nonce ?? null,
        at,
      )
      .run();
    return;
  }
  const nonce = patch.nonce === undefined ? existing.token_nonce : patch.nonce;
  const reminded = patch.resetReminder ? null : existing.reminded_at;
  await db
    .prepare(
      'UPDATE rota_slots SET contact_id = ?, status = ?, token_nonce = ?, reminded_at = ?, updated_at = ? WHERE id = ?',
    )
    .bind(patch.contactId, patch.status, nonce, reminded, at, existing.id)
    .run();
  // A new "Can't make it" (or a change away from one) starts fresh in the Inbox.
  if (patch.status !== existing.status || patch.contactId !== existing.contact_id) {
    await clearInboxState(db, existing.id);
  }
}

/** Forget the Inbox's status and note for a rota item, so a new decline arrives as New. */
export async function clearInboxState(db: D1Database, slotId: number): Promise<void> {
  await db
    .prepare("DELETE FROM inbox_state WHERE source = 'rota' AND item_id = ?")
    .bind(slotId)
    .run()
    .catch(() => undefined);
}

export interface RotaDeclineRow {
  id: number;
  service_date: string;
  updated_at: string;
  role_name: string;
  service_name: string;
  contact_id: number | null;
  name: string | null;
  email: string | null;
}

/** "Can't make it" answers still on the rota (newest first), today or later. */
export async function rotaDeclines(
  db: D1Database,
  today: string,
  limit = 200,
): Promise<RotaDeclineRow[]> {
  if (!(await hasRota(db))) return [];
  const r = await db
    .prepare(
      `SELECT s.id, s.service_date, s.updated_at, r.name AS role_name, v.name AS service_name, s.contact_id, c.name, c.email
       FROM rota_slots s JOIN rota_roles r ON r.id = s.role_id
       JOIN rota_services v ON v.id = s.service_id
       LEFT JOIN contacts c ON c.id = s.contact_id
       WHERE s.status = 'declined' AND s.service_date >= ?
       ORDER BY s.updated_at DESC LIMIT ?`,
    )
    .bind(today, limit)
    .all<RotaDeclineRow>();
  return (r.results ?? []).map((d) => ({ ...d, email: realEmail(d.email) || null }));
}

// ---------------------------------------------------------------------------
// Reminders
// ---------------------------------------------------------------------------

export interface ReminderDeps {
  db: D1Database;
  mailer: Mailer;
  /** MAIL_SECRET, already checked as usable. */
  secret: string;
  /** Where the Accept / Can't make it links point (the site's own address). */
  origin: string;
  /** MAIL_REPLY_TO, else CONTACT_TO, else nothing. */
  replyTo?: string;
  siteName?: string;
  log?: (line: string) => void;
}

export interface ReminderResult {
  date: string;
  sent: number;
  /** Already reminded (or claimed by a run going on at the same moment). */
  already: number;
  failed: number;
  /** Left out: paused, away that day, or no email. */
  paused: number;
  away: number;
  noEmail: number;
}

type ReminderRow = RotaSlotRow &
  RotaServiceRow & {
    role_name: string;
    role_active: number;
    service_name: string;
    person_name: string | null;
    person_email: string | null;
    paused: number;
    away: number;
  };

/**
 * Send every reminder still owed for one date (every service that meets that day), or
 * for one occurrence when `serviceId` is given. Never sends one person two.
 */
export async function sendReminders(
  deps: ReminderDeps,
  date: string,
  at: string,
  serviceId?: number,
): Promise<ReminderResult> {
  const { db } = deps;
  const rows = await db
    .prepare(
      `SELECT s.id, s.service_date, s.service_id, s.role_id, s.position, s.contact_id, s.status, s.token_nonce, s.reminded_at, s.updated_at,
              v.name AS service_name, v.kind, v.weekday, v.date, v.time, v.active, v.hidden, v.sort,
              r.name AS role_name, r.active AS role_active, c.name AS person_name, c.email AS person_email,
              COALESCE(p.paused, 0) AS paused,
              EXISTS (SELECT 1 FROM rota_away a WHERE a.contact_id = s.contact_id AND a.from_date <= s.service_date AND a.to_date >= s.service_date) AS away
       FROM rota_slots s JOIN rota_roles r ON r.id = s.role_id
       JOIN rota_services v ON v.id = s.service_id
       LEFT JOIN contacts c ON c.id = s.contact_id
       LEFT JOIN rota_people p ON p.contact_id = s.contact_id
       WHERE s.service_date = ? AND s.contact_id IS NOT NULL`,
    )
    .bind(date)
    .all<ReminderRow>();
  // Only services that still meet that day (not paused, removed or moved), jobs still shown.
  const all = (rows.results ?? [])
    .filter(
      (r) =>
        r.role_active && meetsOn(toService({ ...r, id: r.service_id, name: r.service_name }), date),
    )
    .map((r) => ({
      ...toSlot(r),
      row: r,
      email: realEmail(r.person_email),
      paused: Boolean(r.paused),
      away: Boolean(r.away),
    }));
  const plan = reminderPlan(all, serviceId);
  const result: ReminderResult = {
    date,
    sent: 0,
    already: all.filter(
      (s) =>
        (serviceId === undefined || s.serviceId === serviceId) &&
        s.remindedAt &&
        s.status !== 'declined' &&
        s.status !== 'open',
    ).length,
    failed: 0,
    paused: plan.paused,
    away: plan.away,
    noEmail: plan.noEmail,
  };

  for (const slot of plan.send) {
    const r = slot.row;
    // Claim it first: only the run that flips NULL to a time sends.
    const claim = await db
      .prepare('UPDATE rota_slots SET reminded_at = ? WHERE id = ? AND reminded_at IS NULL')
      .bind(at, r.id)
      .run();
    if ((claim.meta?.changes ?? 0) !== 1) {
      result.already++;
      continue;
    }
    let nonce = r.token_nonce;
    if (!nonce) {
      nonce = makeNonce();
      await db
        .prepare('UPDATE rota_slots SET token_nonce = ? WHERE id = ?')
        .bind(nonce, r.id)
        .run();
    }
    const token = await rotaToken(deps.secret, r.id, nonce, date);
    const mail = renderRotaReminder({
      firstName: (r.person_name ?? '').split(/\s+/)[0] ?? '',
      role: r.role_name,
      dateLabel: dateLabel(date),
      service: serviceAt(r.service_name, r.time),
      acceptUrl: respondUrl(deps.origin, token, 'accept'),
      declineUrl: respondUrl(deps.origin, token, 'decline'),
      replyTo: deps.replyTo,
      siteName: deps.siteName,
    });
    const sent = await deps.mailer
      .send({
        to: slot.email,
        subject: mail.subject,
        text: mail.text,
        html: mail.html,
        replyTo: deps.replyTo || undefined,
        fromName: deps.siteName,
      })
      .catch((e: unknown) => ({
        ok: false,
        error: e instanceof Error ? e.message : 'send failed',
      }));
    if (sent.ok) {
      result.sent++;
    } else {
      result.failed++;
      // Give the claim back, so the next run (or "Send reminders now") tries again.
      await db
        .prepare('UPDATE rota_slots SET reminded_at = NULL WHERE id = ? AND reminded_at = ?')
        .bind(r.id, at)
        .run();
    }
  }
  (deps.log ?? console.log)(
    `[rota] reminders for ${date}${serviceId ? ` (one service)` : ''}: ${result.sent} sent, ${result.already} already, ${result.failed} failed, ${result.paused} paused, ${result.away} away, ${result.noEmail} no email`,
  );
  return result;
}

/** The cron's date: `remindDays` ahead of today on the church's clock. */
export const cronDate = (now: Date, settings: RotaSettings) =>
  reminderDate(now, settings.remindDays);

// ---------------------------------------------------------------------------
// The Studio route
// ---------------------------------------------------------------------------

export interface MailState {
  /** A provider, a sending address and MAIL_SECRET are all there. */
  on: boolean;
}

export interface RotaDeps {
  db: D1Database | null;
  sameOrigin: (request: Request) => boolean;
  verify: (request: Request) => Promise<{ id: string; name?: string } | null>;
  /** Reminders, when the mail backbone is set up; null when it is not. */
  reminders?: (() => Omit<ReminderDeps, 'db'> | null) | null;
  /** The church's name for the printed page. */
  siteName?: string;
  now?: () => Date;
  log?: (line: string) => void;
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });

const posInt = (v: unknown): number | null => {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 ? n : null;
};

const bad = (error: string, status = 400) => json({ ok: false, error }, status);

/** Contact row for the volunteer actions. */
async function contactRow(db: D1Database, id: number | null) {
  if (!id) return null;
  return db
    .prepare('SELECT id, name, email, phone, tags FROM contacts WHERE id = ?')
    .bind(id)
    .first<{
      id: number;
      name: string | null;
      email: string;
      phone: string | null;
      tags: string;
    }>();
}

async function setVolunteerTag(db: D1Database, id: number, on: boolean, at: string) {
  const row = await contactRow(db, id);
  if (!row) return;
  const tags = parseTags(row.tags);
  const has = tags.includes('volunteer');
  if (has === on) return;
  const next = on ? [...tags, 'volunteer'] : tags.filter((t) => t !== 'volunteer');
  await db
    .prepare('UPDATE contacts SET tags = ?, updated_at = ? WHERE id = ?')
    .bind(JSON.stringify(next), at, id)
    .run();
}

/**
 * GET  /api/studio/rota/?from=YYYY-MM-DD&weeks=N   -> { services, roles, off, slots, people, settings, from, to, today, mail }
 * GET  /api/studio/rota/?declines=1                -> { declines }
 * GET  /api/studio/rota/?copyFrom=1&service=ID&date=D -> { options: [{ date, people }] }
 * GET  /api/studio/rota/?print=1&service=ID&month=YYYY-MM -> { html } (names and jobs only)
 * POST /api/studio/rota/ { action, ... }:
 *   assign   { date, serviceId, roleId, position, contactId, expect }   someone on a position (Asked)
 *   status   { date, serviceId, roleId, position, status, expect }      asked | accepted | declined
 *   unassign { date, serviceId, roleId, position, expect }              back to open
 *     (expect: the updated_at the tool saw, or null for an empty position; stale -> 409)
 *   copy     { serviceId, from, to }                                    "Copy from...", empty positions only
 *   volunteer-add { name, email?, phone? } | volunteer-edit { contactId, name, email, phone }
 *   volunteer-skills { contactId, roleIds } | volunteer-pause { contactId, paused }
 *   volunteer-remove { contactId }   (the tag goes, upcoming spots open; contact and history stay)
 *   away-add { contactId, from, to, note? } | away-remove { id }
 *   service-add { name, kind, weekday | date, time } | service-edit { id, ... }
 *   service-active { id, active } | service-remove { id } | service-role { serviceId, roleId, enabled }
 *   role-add { name } | role-rename { id, name } | role-move { id, delta } | role-active { id, active }
 *   role-needed { id, needed }
 *   settings { monthlyLimit?, remindDays? }
 *   remind   { date, serviceId }                                        "Send reminders now"
 */
export async function handleRota(request: Request, deps: RotaDeps): Promise<Response> {
  if (!deps.sameOrigin(request)) return bad('Not allowed.', 403);
  const user = await deps.verify(request);
  if (!user) return bad('Sign in to the Studio again, then try once more.', 401);
  if (request.method !== 'GET' && request.method !== 'POST') return bad('Not allowed.', 405);
  const notSetUp = () =>
    json({ ok: false, configured: false, error: 'The rota is not set up yet.' }, 503);
  const db = deps.db;
  if (!db) return notSetUp();
  const nowDate = (deps.now ?? (() => new Date()))();
  const at = nowDate.toISOString();
  const today = churchToday(nowDate);
  try {
    if (!(await hasContacts(db)) || !(await hasRota(db))) return notSetUp();
    if (request.method === 'GET') return await handleGet(db, request, deps, user, nowDate, today);

    let body: Record<string, unknown>;
    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      return bad('That did not come through. Try again.');
    }
    const action = typeof body.action === 'string' ? body.action : '';
    if (action === 'assign' || action === 'status' || action === 'unassign')
      return await slotAction(db, action, body, at);
    if (action === 'copy') return await copyAction(db, body, at);
    if (action.startsWith('volunteer-') || action.startsWith('away-'))
      return await peopleAction(db, action, body, at, today);
    if (action.startsWith('service-')) return await serviceAction(db, action, body, today);
    if (action.startsWith('role-')) return await roleAction(db, action, body);

    if (action === 'settings') {
      const writes: [string, number][] = [];
      if (body.monthlyLimit !== undefined) {
        const n = intIn(
          body.monthlyLimit,
          SETTING_LIMITS.monthlyLimit.min,
          SETTING_LIMITS.monthlyLimit.max,
        );
        if (n === null) return bad('The monthly limit is a number from 1 to 10.');
        writes.push(['monthly_limit', n]);
      }
      if (body.remindDays !== undefined) {
        const n = intIn(
          body.remindDays,
          SETTING_LIMITS.remindDays.min,
          SETTING_LIMITS.remindDays.max,
        );
        if (n === null) return bad('Reminders go out 1 to 7 days before.');
        writes.push(['remind_days', n]);
      }
      for (const [key, value] of writes) {
        await db
          .prepare(
            'INSERT INTO rota_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
          )
          .bind(key, String(value))
          .run();
      }
      return json({ ok: true, settings: await readRotaSettings(db) });
    }

    if (action === 'remind') {
      const date = body.date;
      const serviceId = posInt(body.serviceId);
      if (!isIsoDate(date) || date < today || date > addDays(today, 13))
        return bad('Reminders go out for the next two weeks only.');
      const service = (await readServices(db)).find((s) => s.id === serviceId);
      if (!service || !meetsOn(service, date)) return bad('That service does not meet that day.');
      const r = deps.reminders?.() ?? null;
      if (!r) return bad('Reminders are off: no email is set up yet.', 409);
      const result = await sendReminders(
        { ...r, db, log: deps.log ?? r.log },
        date,
        at,
        service.id,
      );
      return json({ ok: true, ...result });
    }

    return bad('That is not something the rota can do.');
  } catch {
    return bad('The rota database did not answer.', 502);
  }
}

async function handleGet(
  db: D1Database,
  request: Request,
  deps: RotaDeps,
  user: { id: string; name?: string },
  nowDate: Date,
  today: string,
): Promise<Response> {
  const q = new URL(request.url).searchParams;
  if (q.get('declines')) {
    const declines = await rotaDeclines(db, today, 20);
    return json({
      ok: true,
      configured: true,
      declines: declines.map((d) => ({
        id: d.id,
        date: d.service_date,
        role: d.role_name,
        service: d.service_name,
        name: d.name || d.email || 'Someone',
        at: d.updated_at,
      })),
    });
  }

  if (q.get('copyFrom')) {
    const service = (await readServices(db)).find((s) => s.id === posInt(q.get('service')));
    const date = q.get('date');
    if (!service || !isIsoDate(date)) return bad('Which service and date?');
    const dates = previousDates(service, date, 8);
    if (!dates.length) return json({ ok: true, options: [] });
    const slots = await readSlots(db, dates[dates.length - 1], dates[0]);
    const options = dates
      .map((d) => ({
        date: d,
        people: slots.filter(
          (s) =>
            s.date === d &&
            s.serviceId === service.id &&
            s.contactId &&
            (s.status === 'asked' || s.status === 'accepted'),
        ).length,
      }))
      .filter((o) => o.people > 0);
    return json({ ok: true, options });
  }

  if (q.get('print')) {
    const month = q.get('month') ?? '';
    const services = await readServices(db);
    const service = services.find((s) => s.id === posInt(q.get('service')));
    if (!service || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) return bad('Which service and month?');
    const { from, to } = monthRange(month);
    const [roles, off, slots, people] = await Promise.all([
      readRoles(db),
      readOff(db),
      readSlots(db, from, to),
      listPeople(db),
    ]);
    const occs = occurrences([{ ...service, active: true, hidden: false }], from, to);
    const html = renderRotaPrint({
      siteName: deps.siteName ?? 'Our church',
      service,
      month,
      occurrences: occs,
      roles,
      off,
      slots,
      people,
    });
    return json({ ok: true, html });
  }

  const fromParam = q.get('from');
  const from = isIsoDate(fromParam) ? fromParam : today;
  const weeks = Math.min(MAX_WEEKS, Math.max(1, Number(q.get('weeks')) || DEFAULT_WEEKS));
  const to = addDays(from, weeks * 7 - 1);
  // Whole months either side, so the picker can count how often someone serves.
  const [services, roles, off, slots, people, settings] = await Promise.all([
    readServices(db),
    readRoles(db),
    readOff(db),
    readSlots(db, monthRange(monthOf(from)).from, monthRange(monthOf(to)).to),
    listPeople(db),
    readRotaSettings(db),
  ]);
  const mailer = deps.reminders?.() ?? null;
  return json({
    ok: true,
    configured: true,
    me: { id: user.id, name: cleanText(user.name, 120) || 'Me' },
    today,
    from,
    to,
    services,
    roles,
    off: [...off],
    slots,
    people,
    settings,
    mail: { on: Boolean(mailer) } satisfies MailState,
    now: nowDate.toISOString(),
  });
}

/** assign, status and unassign: one position, with the stale-write check. */
async function slotAction(
  db: D1Database,
  action: 'assign' | 'status' | 'unassign',
  body: Record<string, unknown>,
  at: string,
): Promise<Response> {
  const date = body.date;
  const serviceId = posInt(body.serviceId);
  const roleId = posInt(body.roleId);
  const position = intIn(body.position, 1, 50);
  if (!isIsoDate(date) || !serviceId || !roleId || !position)
    return bad('Which date, service, job and spot?');
  const [services, roles, off] = await Promise.all([readServices(db), readRoles(db), readOff(db)]);
  const service = services.find((s) => s.id === serviceId);
  const role = roles.find((r) => r.id === roleId);
  if (!service || !meetsOn(service, date))
    return bad('That service is paused, removed or does not meet that day.');
  if (!role || !role.active) return bad('That job is hidden. Show it again under Jobs first.');
  const existing = await slotAt(db, date, serviceId, roleId, position);
  const needed = roleOn(off, serviceId, roleId) ? role.needed : 0;
  if (action === 'assign' && position > needed)
    return bad(
      needed ? `This job needs ${needed} at this service.` : 'This service does not need that job.',
    );
  if (position > needed && !existing) return bad('That spot is not on the rota.');
  if (!('expect' in body)) return bad('Reload the rota, then try again.');
  const expect =
    body.expect === null ? null : typeof body.expect === 'string' ? body.expect : undefined;
  if (isStale(existing ? toSlot(existing) : null, expect)) {
    return json(
      {
        ok: false,
        conflict: true,
        error: 'Someone else changed this spot a moment ago. Here is what it says now.',
        slot: existing ? toSlot(existing) : null,
      },
      409,
    );
  }
  let change: StudioChange;
  if (action === 'assign') {
    const contactId = posInt(body.contactId);
    const found = contactId && (await contactRow(db, contactId));
    if (!contactId || !found) return bad('That person is not in Contacts any more.', 404);
    change = { kind: 'assign', contactId };
  } else if (action === 'status') {
    if (!isRotaStatus(body.status) || body.status === 'open')
      return bad('That status is not one of the three.');
    change = { kind: 'status', status: body.status };
  } else {
    change = { kind: 'unassign' };
  }
  const plan = planStudioChange(existing ? toSlot(existing) : null, change, makeNonce);
  if (!plan.ok) return bad(plan.error);
  if (plan.value)
    await writeSlot(db, { date, serviceId, roleId, position }, existing, plan.value, at);
  const slot = await slotAt(db, date, serviceId, roleId, position);
  return json({ ok: true, slot: slot ? toSlot(slot) : null });
}

async function copyAction(
  db: D1Database,
  body: Record<string, unknown>,
  at: string,
): Promise<Response> {
  const from = body.from;
  const to = body.to;
  const serviceId = posInt(body.serviceId);
  const [services, roles, off] = await Promise.all([readServices(db), readRoles(db), readOff(db)]);
  const service = services.find((s) => s.id === serviceId);
  if (!service || !isIsoDate(from) || !isIsoDate(to) || from === to || !meetsOn(service, to))
    return bad('Which two dates of this service?');
  const [fromSlots, toSlots] = await Promise.all([
    readSlots(db, from, from),
    readSlots(db, to, to),
  ]);
  const plan = copyPlan(
    fromSlots.filter((s) => s.serviceId === service.id),
    toSlots.filter((s) => s.serviceId === service.id),
    roles,
    (roleId) => roleOn(off, service.id, roleId),
  );
  for (const p of plan) {
    const where = { date: to, serviceId: service.id, roleId: p.roleId, position: p.position };
    const existing = await slotAt(db, to, service.id, p.roleId, p.position);
    await writeSlot(
      db,
      where,
      existing,
      { contactId: p.contactId, status: 'asked', nonce: makeNonce(), resetReminder: true },
      at,
    );
  }
  return json({ ok: true, copied: plan.length });
}

async function peopleAction(
  db: D1Database,
  action: string,
  body: Record<string, unknown>,
  at: string,
  today: string,
): Promise<Response> {
  if (action === 'away-remove') {
    const id = posInt(body.id);
    if (!id) return bad('Which dates?');
    await db.prepare('DELETE FROM rota_away WHERE id = ?').bind(id).run();
    return json({ ok: true });
  }

  if (action === 'volunteer-add') {
    const name = checkName(body.name, PERSON_NAME_MAX);
    if (!name.ok) return bad('Give their name.');
    const emailRaw = typeof body.email === 'string' ? body.email.trim() : '';
    const phone = cleanText(body.phone, PHONE_MAX);
    if (typeof body.phone === 'string' && body.phone.trim().length > PHONE_MAX)
      return bad(`That phone number is too long (${PHONE_MAX} characters at most).`);
    let id: number | null;
    if (emailRaw) {
      if (!normalizeEmail(emailRaw)) return bad('That email address does not look right.');
      id = await upsertContact(db, { email: emailRaw, name: name.value, phone }, at);
    } else {
      const r = await db
        .prepare(
          `INSERT INTO contacts (email, name, phone, stage, tags, created_at, updated_at) VALUES (?, ?, ?, 'new', '[]', ?, ?)`,
        )
        .bind(placeholderEmail(makeNonce()), name.value, phone || null, at, at)
        .run();
      id = r.meta?.last_row_id ?? null;
    }
    if (!id) return bad('That person could not be added. Try again.');
    await setVolunteerTag(db, id, true, at);
    const person = (await listPeople(db)).find((p) => p.id === id);
    return json({ ok: true, person });
  }

  const contactId = posInt(body.contactId);
  const row = await contactRow(db, contactId);
  if (!contactId || !row) return bad('That person is not in Contacts any more.', 404);

  if (action === 'volunteer-edit') {
    const name = checkName(body.name, PERSON_NAME_MAX);
    if (!name.ok) return bad('Give their name.');
    if (typeof body.phone === 'string' && body.phone.trim().length > PHONE_MAX)
      return bad(`That phone number is too long (${PHONE_MAX} characters at most).`);
    const emailRaw = typeof body.email === 'string' ? body.email.trim() : '';
    let email = row.email;
    if (emailRaw) {
      const e = normalizeEmail(emailRaw);
      if (!e) return bad('That email address does not look right.');
      if (e !== row.email) {
        const other = await db
          .prepare('SELECT id FROM contacts WHERE email = ?')
          .bind(e)
          .first<{ id: number }>();
        if (other) return bad('That email is already on another contact card.', 409);
      }
      email = e;
    } else if (realEmail(row.email)) {
      email = placeholderEmail(makeNonce());
    }
    await db
      .prepare('UPDATE contacts SET name = ?, email = ?, phone = ?, updated_at = ? WHERE id = ?')
      .bind(name.value, email, cleanText(body.phone, PHONE_MAX) || null, at, contactId)
      .run();
    return json({ ok: true });
  }

  if (action === 'volunteer-skills') {
    const roles = await readRoles(db);
    const ids = new Set(roles.map((r) => r.id));
    const list = Array.isArray(body.roleIds) ? body.roleIds.map(posInt) : null;
    if (!list || list.some((x) => !x || !ids.has(x))) return bad('Which jobs?');
    await db.prepare('DELETE FROM rota_skills WHERE contact_id = ?').bind(contactId).run();
    for (const roleId of new Set(list as number[])) {
      await db
        .prepare('INSERT INTO rota_skills (contact_id, role_id) VALUES (?, ?)')
        .bind(contactId, roleId)
        .run();
    }
    return json({ ok: true });
  }

  if (action === 'volunteer-pause') {
    await db
      .prepare(
        'INSERT INTO rota_people (contact_id, paused, updated_at) VALUES (?, ?, ?) ON CONFLICT(contact_id) DO UPDATE SET paused = excluded.paused, updated_at = excluded.updated_at',
      )
      .bind(contactId, body.paused === false ? 0 : 1, at)
      .run();
    return json({ ok: true });
  }

  if (action === 'volunteer-remove') {
    await setVolunteerTag(db, contactId, false, at);
    await db.prepare('DELETE FROM rota_people WHERE contact_id = ?').bind(contactId).run();
    // Their upcoming spots go back to open; past dates stay as history.
    const upcoming = await db
      .prepare(
        "SELECT id FROM rota_slots WHERE contact_id = ? AND service_date >= ? AND status != 'open'",
      )
      .bind(contactId, today)
      .all<{ id: number }>();
    for (const s of upcoming.results ?? []) await clearInboxState(db, s.id);
    const r = await db
      .prepare(
        "UPDATE rota_slots SET contact_id = NULL, status = 'open', token_nonce = NULL, reminded_at = NULL, updated_at = ? WHERE contact_id = ? AND service_date >= ?",
      )
      .bind(at, contactId, today)
      .run();
    return json({ ok: true, released: r.meta?.changes ?? 0 });
  }

  if (action === 'away-add') {
    const from = body.from;
    const to = body.to ?? body.from;
    if (!isIsoDate(from) || !isIsoDate(to)) return bad('Those dates are not real dates.');
    if (to < from) return bad('The last day comes before the first.');
    if (typeof body.note === 'string' && body.note.trim().length > AWAY_NOTE_MAX)
      return bad(`That note is too long (${AWAY_NOTE_MAX} characters at most).`);
    const count = await db
      .prepare('SELECT COUNT(*) AS n FROM rota_away WHERE contact_id = ?')
      .bind(contactId)
      .first<{ n: number }>();
    if ((count?.n ?? 0) >= 50)
      return bad('That is a lot of away dates. Remove some old ones first.');
    await db
      .prepare(
        'INSERT INTO rota_away (contact_id, from_date, to_date, note, created_at) VALUES (?, ?, ?, ?, ?)',
      )
      .bind(contactId, from, to, cleanText(body.note, AWAY_NOTE_MAX) || null, at)
      .run();
    return json({ ok: true });
  }

  return bad('That is not something the rota can do.');
}

async function serviceAction(
  db: D1Database,
  action: string,
  body: Record<string, unknown>,
  today: string,
): Promise<Response> {
  const services = await readServices(db);
  const all = () => readServices(db).then((s) => json({ ok: true, services: s }));

  if (action === 'service-add') {
    const s = checkService(body);
    if (!s.ok) return bad(s.error);
    if (services.filter((x) => !x.hidden).length >= MAX_SERVICES)
      return bad('That is a lot of services. Remove one first.');
    const sort = services.reduce((m, x) => Math.max(m, x.sort), 0) + 10;
    await db
      .prepare(
        'INSERT INTO rota_services (name, kind, weekday, date, time, active, hidden, sort) VALUES (?, ?, ?, ?, ?, 1, 0, ?)',
      )
      .bind(s.value.name, s.value.kind, s.value.weekday, s.value.date, s.value.time, sort)
      .run();
    return all();
  }

  if (action === 'service-role') {
    const service = services.find((x) => x.id === posInt(body.serviceId));
    const roleId = posInt(body.roleId);
    const roles = await readRoles(db);
    if (!service || !roleId || !roles.some((r) => r.id === roleId))
      return bad('Which service and job?');
    if (body.enabled === false) {
      await db
        .prepare(
          'INSERT INTO rota_service_roles (service_id, role_id, enabled) VALUES (?, ?, 0) ON CONFLICT(service_id, role_id) DO UPDATE SET enabled = 0',
        )
        .bind(service.id, roleId)
        .run();
    } else {
      await db
        .prepare('DELETE FROM rota_service_roles WHERE service_id = ? AND role_id = ?')
        .bind(service.id, roleId)
        .run();
    }
    return json({ ok: true, off: [...(await readOff(db))] });
  }

  const service = services.find((x) => x.id === posInt(body.id));
  if (!service || service.hidden) return bad('Which service?');

  if (action === 'service-edit') {
    const s = checkService({ ...body, kind: service.kind });
    if (!s.ok) return bad(s.error);
    if (service.kind === 'weekly' && s.value.weekday !== service.weekday) {
      const busy = await db
        .prepare(
          "SELECT COUNT(*) AS n FROM rota_slots WHERE service_id = ? AND service_date >= ? AND contact_id IS NOT NULL AND status != 'open'",
        )
        .bind(service.id, today)
        .first<{ n: number }>();
      if ((busy?.n ?? 0) > 0)
        return bad(
          'People are down for upcoming dates of this service. Take them off first, or add a new service for the new day.',
          409,
        );
    }
    await db
      .prepare('UPDATE rota_services SET name = ?, weekday = ?, date = ?, time = ? WHERE id = ?')
      .bind(s.value.name, s.value.weekday, s.value.date, s.value.time, service.id)
      .run();
    // A one-off that moves takes its people with it. New links, and a fresh reminder.
    if (service.kind === 'once' && s.value.date && s.value.date !== service.date) {
      await db
        .prepare(
          'UPDATE rota_slots SET service_date = ?, token_nonce = CASE WHEN contact_id IS NULL THEN NULL ELSE lower(hex(randomblob(8))) END, reminded_at = NULL WHERE service_id = ?',
        )
        .bind(s.value.date, service.id)
        .run();
    }
    return all();
  }

  if (action === 'service-active') {
    await db
      .prepare('UPDATE rota_services SET active = ? WHERE id = ?')
      .bind(body.active === false ? 0 : 1, service.id)
      .run();
    return all();
  }

  if (action === 'service-remove') {
    const used = await db
      .prepare('SELECT COUNT(*) AS n FROM rota_slots WHERE service_id = ?')
      .bind(service.id)
      .first<{ n: number }>();
    if ((used?.n ?? 0) > 0) {
      // History: hidden, never deleted, so who served is kept.
      await db
        .prepare('UPDATE rota_services SET hidden = 1, active = 0 WHERE id = ?')
        .bind(service.id)
        .run();
      const r = await readServices(db);
      return json({ ok: true, removed: 'hidden', services: r });
    }
    await db.prepare('DELETE FROM rota_service_roles WHERE service_id = ?').bind(service.id).run();
    await db.prepare('DELETE FROM rota_services WHERE id = ?').bind(service.id).run();
    const r = await readServices(db);
    return json({ ok: true, removed: 'deleted', services: r });
  }

  return bad('That is not something the rota can do.');
}

async function roleAction(
  db: D1Database,
  action: string,
  body: Record<string, unknown>,
): Promise<Response> {
  const roles = await readRoles(db);
  const done = async () => json({ ok: true, roles: await readRoles(db) });
  if (action === 'role-add') {
    const name = checkName(body.name, ROLE_NAME_MAX);
    if (!name.ok) return bad('Give the job a name.');
    if (roles.length >= MAX_ROLES) return bad('That is a lot of jobs. Hide one first.');
    const needed = body.needed === undefined ? 1 : intIn(body.needed, 1, MAX_NEEDED);
    if (needed === null) return bad(`People needed is a number from 1 to ${MAX_NEEDED}.`);
    const sort = (roles.reduce((m, r) => Math.max(m, r.sort), 0) || 0) + 10;
    await db
      .prepare('INSERT INTO rota_roles (name, sort, active, needed) VALUES (?, ?, 1, ?)')
      .bind(name.value, sort, needed)
      .run();
    return done();
  }
  const id = posInt(body.id);
  if (!id || !roles.some((r) => r.id === id)) return bad('Which job?');
  if (action === 'role-rename') {
    const name = checkName(body.name, ROLE_NAME_MAX);
    if (!name.ok) return bad(name.error.replace('it a', 'the job a'));
    await db.prepare('UPDATE rota_roles SET name = ? WHERE id = ?').bind(name.value, id).run();
    return done();
  }
  if (action === 'role-move') {
    const delta = body.delta === -1 ? -1 : body.delta === 1 ? 1 : null;
    if (!delta) return bad('Up or down?');
    for (const m of moveRole(sortRoles(roles), id, delta)) {
      await db.prepare('UPDATE rota_roles SET sort = ? WHERE id = ?').bind(m.sort, m.id).run();
    }
    return done();
  }
  if (action === 'role-active') {
    await db
      .prepare('UPDATE rota_roles SET active = ? WHERE id = ?')
      .bind(body.active === false ? 0 : 1, id)
      .run();
    return done();
  }
  if (action === 'role-needed') {
    // Lowering it never deletes a filled spot: the grid shows the extra as "more than needed".
    const needed = intIn(body.needed, 1, MAX_NEEDED);
    if (needed === null) return bad(`People needed is a number from 1 to ${MAX_NEEDED}.`);
    await db.prepare('UPDATE rota_roles SET needed = ? WHERE id = ?').bind(needed, id).run();
    return done();
  }
  return bad('That is not something the rota can do.');
}
