// Foundation, edit with care
// =============================================================================
// studio-rota - the serving rota in D1, its Studio route and its reminders
// (FBC Auburn, 2026-12-13)
// =============================================================================
// The database half of the Rota tool. The rules (grid, copy-week, status changes,
// who gets a reminder, signed links) are pure and live in src/lib/church-rota.ts;
// this file runs them against CONTACT_DB (migrations/0008_rota.sql).
//
//   handleRota(request)     /api/studio/rota/: same origin and a signed-in Studio
//                           member first, on every method (the contacts pattern).
//   sendReminders(...)      one email per volunteer on a Sunday who has not had one.
//                           Each slot is CLAIMED (reminded_at set where it is still
//                           NULL) before its email goes, so a double run, or the
//                           cron and "Send reminders now" at once, send one email
//                           each. A failed send gives the claim back.
//   rotaDeclines(db)        "Can't make it" answers, for the Inbox and the bell.
//   (The contact card's timeline and "Remove this person" read and release rota
//   slots themselves, in src/lib/studio-contacts.ts.)
//
// Volunteers are contacts (0007). Adding a new one creates (or finds) the contact
// by email and tags it "volunteer". D1 only, never the Sanity dataset.
// Logs carry counts only, never a name or an email.
// =============================================================================

import type { D1Database } from './mail-db.ts';
import type { Mailer } from './mail-send.ts';
import { cleanText, parseTags } from './church-contacts.ts';
import { hasContacts, upsertContact } from './studio-contacts.ts';
import { renderRotaReminder } from './auburn-mail.ts';
import {
  cleanRoleName,
  copyWeekPlan,
  isIsoDate,
  isRotaStatus,
  isSunday,
  makeNonce,
  MAX_ROLES,
  MAX_WEEKS,
  moveRole,
  nextSunday,
  planStudioChange,
  reminderTargets,
  respondUrl,
  rotaToken,
  servicesLine,
  sundayLabel,
  sundays,
  toRole,
  toSlot,
  type RotaPerson,
  type RotaRole,
  type RotaRoleRow,
  type RotaSlot,
  type RotaSlotRow,
  type StudioChange,
} from './church-rota.ts';
import { addDays, churchNow } from './church-facts.ts';

const SLOT_COLS =
  'id, service_date, role_id, contact_id, status, token_nonce, reminded_at, updated_at';

/** Is migration 0008 in? (rota_slots present.) */
export async function hasRota(db: D1Database): Promise<boolean> {
  const r = await db
    .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'rota_slots'")
    .all<{ name: string }>();
  return (r.results ?? []).length > 0;
}

export async function readRoles(db: D1Database): Promise<RotaRole[]> {
  const r = await db
    .prepare('SELECT id, name, sort, active FROM rota_roles ORDER BY sort, id')
    .all<RotaRoleRow>();
  return (r.results ?? []).map(toRole);
}

export async function readSlots(db: D1Database, from: string, to: string): Promise<RotaSlot[]> {
  const r = await db
    .prepare(
      `SELECT ${SLOT_COLS} FROM rota_slots WHERE service_date >= ? AND service_date <= ? ORDER BY service_date`,
    )
    .bind(from, to)
    .all<RotaSlotRow>();
  return (r.results ?? []).map(toSlot);
}

async function slotAt(db: D1Database, date: string, roleId: number): Promise<RotaSlotRow | null> {
  return db
    .prepare(`SELECT ${SLOT_COLS} FROM rota_slots WHERE service_date = ? AND role_id = ?`)
    .bind(date, roleId)
    .first<RotaSlotRow>();
}

/** Everyone in Contacts, volunteers first, for the picker. Never more than 2000. */
export async function listPeople(db: D1Database): Promise<RotaPerson[]> {
  const r = await db
    .prepare('SELECT id, name, email, tags FROM contacts ORDER BY updated_at DESC LIMIT 2000')
    .all<{ id: number; name: string | null; email: string; tags: string }>();
  return (r.results ?? [])
    .map((c) => ({
      id: c.id,
      name: c.name || c.email,
      email: c.email,
      volunteer: parseTags(c.tags).includes('volunteer'),
    }))
    .sort(
      (a, b) => Number(b.volunteer) - Number(a.volunteer) || a.name.localeCompare(b.name, 'en-US'),
    );
}

/** Write a planned change to one cell. */
async function writeSlot(
  db: D1Database,
  date: string,
  roleId: number,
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
        'INSERT INTO rota_slots (service_date, role_id, contact_id, status, token_nonce, reminded_at, updated_at) VALUES (?, ?, ?, ?, ?, NULL, ?)',
      )
      .bind(date, roleId, patch.contactId, patch.status, patch.nonce ?? null, at)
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
      `SELECT s.id, s.service_date, s.updated_at, r.name AS role_name, s.contact_id, c.name, c.email
       FROM rota_slots s JOIN rota_roles r ON r.id = s.role_id
       LEFT JOIN contacts c ON c.id = s.contact_id
       WHERE s.status = 'declined' AND s.service_date >= ?
       ORDER BY s.updated_at DESC LIMIT ?`,
    )
    .bind(today, limit)
    .all<RotaDeclineRow>();
  return r.results ?? [];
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
  /** The gatherings on that date, from Church facts. Empty or failing: the email leaves times out. */
  servicesFor?: (date: string) => Promise<readonly { label: string; timeLabel: string }[]>;
  siteName?: string;
  log?: (line: string) => void;
}

export interface ReminderResult {
  date: string;
  sent: number;
  /** Already reminded (or claimed by a run going on at the same moment). */
  already: number;
  failed: number;
}

/** Send every reminder still owed for one Sunday. Never sends one person two. */
export async function sendReminders(
  deps: ReminderDeps,
  date: string,
  at: string,
): Promise<ReminderResult> {
  const { db } = deps;
  const rows = await db
    .prepare(
      `SELECT s.id, s.service_date, s.role_id, s.contact_id, s.status, s.token_nonce, s.reminded_at, s.updated_at,
              r.name AS role_name, c.name AS person_name, c.email AS person_email
       FROM rota_slots s JOIN rota_roles r ON r.id = s.role_id
       LEFT JOIN contacts c ON c.id = s.contact_id
       WHERE s.service_date = ? AND s.contact_id IS NOT NULL`,
    )
    .bind(date)
    .all<
      RotaSlotRow & { role_name: string; person_name: string | null; person_email: string | null }
    >();
  const all = (rows.results ?? []).map((r) => ({ ...toSlot(r), row: r }));
  const due = reminderTargets(all, date);
  const result: ReminderResult = {
    date,
    sent: 0,
    already: all.filter((s) => s.remindedAt && s.status !== 'declined').length,
    failed: 0,
  };
  if (!due.length) return result;

  let services = '';
  try {
    services = servicesLine((await deps.servicesFor?.(date)) ?? []);
  } catch {
    services = '';
  }

  for (const slot of due) {
    const r = slot.row;
    if (!r.person_email) continue;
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
      dateLabel: sundayLabel(date),
      services,
      acceptUrl: respondUrl(deps.origin, token, 'accept'),
      declineUrl: respondUrl(deps.origin, token, 'decline'),
      replyTo: deps.replyTo,
      siteName: deps.siteName,
    });
    const sent = await deps.mailer
      .send({
        to: r.person_email,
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
    `[rota] reminders for ${date}: ${result.sent} sent, ${result.already} already, ${result.failed} failed`,
  );
  return result;
}

/** The cron's Sunday: the coming one, but only when it is within the next six days. */
export function cronSunday(now: Date): string | null {
  const today = churchNow(now).date;
  const sunday = nextSunday(now);
  return sunday > today && sunday <= addDays(today, 6) ? sunday : null;
}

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

/**
 * GET  /api/studio/rota/?from=YYYY-MM-DD&weeks=N   -> { configured, roles, slots, people, dates, nextSunday, mail }
 * GET  /api/studio/rota/?declines=1                -> { configured, declines }
 * POST /api/studio/rota/ { action, ... }:
 *   assign   { date, roleId, contactId }             someone on a cell (Asked)
 *   status   { date, roleId, status }                asked | accepted | declined
 *   unassign { date, roleId }                        back to open
 *   copy     { from, to }                            "Copy last week"
 *   volunteer { name, email, phone? }                a new contact tagged volunteer
 *   role-add { name } | role-rename { id, name } | role-move { id, delta } | role-active { id, active }
 *   remind   { date }                                "Send reminders now"
 */
export async function handleRota(request: Request, deps: RotaDeps): Promise<Response> {
  if (!deps.sameOrigin(request)) return json({ ok: false, error: 'Not allowed.' }, 403);
  const user = await deps.verify(request);
  if (!user)
    return json({ ok: false, error: 'Sign in to the Studio again, then try once more.' }, 401);
  if (request.method !== 'GET' && request.method !== 'POST')
    return json({ ok: false, error: 'Not allowed.' }, 405);
  const notSetUp = () =>
    json({ ok: false, configured: false, error: 'The rota is not set up yet.' }, 503);
  const db = deps.db;
  if (!db) return notSetUp();
  const nowDate = (deps.now ?? (() => new Date()))();
  const at = nowDate.toISOString();
  const today = churchNow(nowDate).date;
  try {
    if (!(await hasContacts(db)) || !(await hasRota(db))) return notSetUp();
    if (request.method === 'GET') {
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
            name: d.name || d.email || 'Someone',
            at: d.updated_at,
          })),
        });
      }
      const fromParam = q.get('from');
      const from = isIsoDate(fromParam) ? fromParam : today;
      const weeks = Math.min(MAX_WEEKS, Math.max(1, Number(q.get('weeks')) || 4));
      const dates = sundays(from, weeks);
      // One week before the first column too, so "Copy last week" can be offered.
      const [roles, slots, people] = await Promise.all([
        readRoles(db),
        readSlots(db, addDays(dates[0], -7), dates[dates.length - 1]),
        listPeople(db),
      ]);
      const mailer = deps.reminders?.() ?? null;
      return json({
        ok: true,
        configured: true,
        me: { id: user.id, name: cleanText(user.name, 120) || 'Me' },
        dates,
        nextSunday: nextSunday(nowDate),
        roles,
        slots,
        people,
        mail: { on: Boolean(mailer) } satisfies MailState,
      });
    }

    let body: Record<string, unknown>;
    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      return json({ ok: false, error: 'That did not come through. Try again.' }, 400);
    }
    const action = body.action;
    const roles = await readRoles(db);
    const roleById = new Map(roles.map((r) => [r.id, r]));

    if (action === 'assign' || action === 'status' || action === 'unassign') {
      const date = body.date;
      const roleId = posInt(body.roleId);
      if (!isSunday(date as string) || !roleId || !roleById.has(roleId))
        return json({ ok: false, error: 'Which Sunday and role?' }, 400);
      let change: StudioChange;
      if (action === 'assign') {
        const contactId = posInt(body.contactId);
        const found =
          contactId &&
          (await db.prepare('SELECT id FROM contacts WHERE id = ?').bind(contactId).first());
        if (!contactId || !found)
          return json({ ok: false, error: 'That person is not in Contacts any more.' }, 404);
        change = { kind: 'assign', contactId };
      } else if (action === 'status') {
        if (!isRotaStatus(body.status) || body.status === 'open')
          return json({ ok: false, error: 'That status is not one of the three.' }, 400);
        change = { kind: 'status', status: body.status };
      } else {
        change = { kind: 'unassign' };
      }
      const existing = await slotAt(db, date as string, roleId);
      const plan = planStudioChange(existing ? toSlot(existing) : null, change, makeNonce);
      if (!plan.ok) return json({ ok: false, error: plan.error }, 400);
      if (plan.value) await writeSlot(db, date as string, roleId, existing, plan.value, at);
      const slot = await slotAt(db, date as string, roleId);
      return json({ ok: true, slot: slot ? toSlot(slot) : null });
    }

    if (action === 'copy') {
      const from = body.from as string;
      const to = body.to as string;
      if (!isSunday(from) || !isSunday(to) || from === to)
        return json({ ok: false, error: 'Which two Sundays?' }, 400);
      const [fromSlots, toSlots] = await Promise.all([
        readSlots(db, from, from),
        readSlots(db, to, to),
      ]);
      const active = new Set(roles.filter((r) => r.active).map((r) => r.id));
      const plan = copyWeekPlan(fromSlots, toSlots, active);
      for (const p of plan) {
        const existing = await slotAt(db, to, p.roleId);
        await writeSlot(
          db,
          to,
          p.roleId,
          existing,
          { contactId: p.contactId, status: 'asked', nonce: makeNonce(), resetReminder: true },
          at,
        );
      }
      return json({ ok: true, copied: plan.length });
    }

    if (action === 'volunteer') {
      const id = await upsertContact(
        db,
        { email: body.email, name: body.name, phone: body.phone },
        at,
      );
      if (!id) return json({ ok: false, error: 'That email address does not look right.' }, 400);
      const row = await db
        .prepare('SELECT id, name, email, tags FROM contacts WHERE id = ?')
        .bind(id)
        .first<{ id: number; name: string | null; email: string; tags: string }>();
      const tags = parseTags(row?.tags);
      if (!tags.includes('volunteer')) {
        await db
          .prepare('UPDATE contacts SET tags = ?, updated_at = ? WHERE id = ?')
          .bind(JSON.stringify([...tags, 'volunteer']), at, id)
          .run();
      }
      const person: RotaPerson = {
        id,
        name: row?.name || row?.email || '',
        email: row?.email ?? '',
        volunteer: true,
      };
      return json({ ok: true, person });
    }

    if (action === 'role-add') {
      const name = cleanRoleName(body.name);
      if (!name) return json({ ok: false, error: 'Give the role a name.' }, 400);
      if (roles.length >= MAX_ROLES)
        return json({ ok: false, error: 'That is a lot of roles. Hide one first.' }, 400);
      const sort = (roles.reduce((m, r) => Math.max(m, r.sort), 0) || 0) + 10;
      await db
        .prepare('INSERT INTO rota_roles (name, sort, active) VALUES (?, ?, 1)')
        .bind(name, sort)
        .run();
      return json({ ok: true, roles: await readRoles(db) });
    }
    if (action === 'role-rename' || action === 'role-move' || action === 'role-active') {
      const id = posInt(body.id);
      if (!id || !roleById.has(id)) return json({ ok: false, error: 'Which role?' }, 400);
      if (action === 'role-rename') {
        const name = cleanRoleName(body.name);
        if (!name) return json({ ok: false, error: 'Give the role a name.' }, 400);
        await db.prepare('UPDATE rota_roles SET name = ? WHERE id = ?').bind(name, id).run();
      } else if (action === 'role-move') {
        const delta = body.delta === -1 ? -1 : body.delta === 1 ? 1 : null;
        if (!delta) return json({ ok: false, error: 'Up or down?' }, 400);
        for (const m of moveRole(roles, id, delta)) {
          await db.prepare('UPDATE rota_roles SET sort = ? WHERE id = ?').bind(m.sort, m.id).run();
        }
      } else {
        await db
          .prepare('UPDATE rota_roles SET active = ? WHERE id = ?')
          .bind(body.active === false ? 0 : 1, id)
          .run();
      }
      return json({ ok: true, roles: await readRoles(db) });
    }

    if (action === 'remind') {
      const date = body.date as string;
      if (!isSunday(date) || date < today || date > addDays(today, 13))
        return json({ ok: false, error: 'Reminders go out for the next two Sundays only.' }, 400);
      const r = deps.reminders?.() ?? null;
      if (!r) return json({ ok: false, error: 'Reminders are off: no email is set up yet.' }, 409);
      const result = await sendReminders({ ...r, db, log: deps.log ?? r.log }, date, at);
      return json({ ok: true, ...result });
    }

    return json({ ok: false, error: 'That is not something the rota can do.' }, 400);
  } catch {
    return json({ ok: false, error: 'The rota database did not answer.' }, 502);
  }
}
