// Foundation, edit with care
// =============================================================================
// studio-contacts - Contacts in D1, and the /api/studio/contacts/ handler
// (FBC Auburn, 2026-12-13)
// =============================================================================
// The database half of the Studio's Contacts. The rules (email key, what an
// upsert may change, the timeline, which rows may link) are pure and live in
// src/lib/church-contacts.ts; this file runs them against CONTACT_DB.
//
//   upsertContact(db, sighting)  a form or the linker saw someone: create or fill in.
//   linkUnlinked(db)             point every unlinked submission at its contact.
//                                The site's PORTABLE endpoints (/api/contact/,
//                                /api/rsvp/, the newsletter confirm) belong to the
//                                starter, so they do not call upsertContact; the
//                                Studio's Inbox and Contacts routes run this small,
//                                idempotent pass on every read instead, so a new
//                                message has its contact card by the time anyone
//                                looks. /api/form/ (Auburn's own) upserts at once.
//   (Removing a person also puts their serving-rota spots back to open and drops their rota skills, away dates and pause, 0008 and 0009.)
//   handleContacts(request)      the Studio route: same origin and a signed-in
//                                Studio member first, on every method.
//
// Removing a person deletes the contact and every row linked to it (messages,
// forms, RSVPs, the newsletter subscription, their Inbox notes). It logs counts
// only, never a name or an email.
// =============================================================================

import type { D1Database } from './mail-db.ts';
import {
  buildTimeline,
  cleanNotes,
  cleanTags,
  cleanText,
  isStage,
  LINK_TABLES,
  NAME_MAX,
  PHONE_MAX,
  planBackfill,
  toContact,
  upsertPlan,
  type ContactItem,
  type ContactRow,
  type LinkSource,
  type Person,
  type Sighting,
  type TimelineEntry,
  type UnlinkedRow,
} from './church-contacts.ts';

const COLS =
  'id, email, name, phone, stage, tags, notes, assignee_id, assignee_name, created_at, updated_at';

/** Is migration 0007 in? (contacts table present.) */
export async function hasContacts(db: D1Database): Promise<boolean> {
  const r = await db
    .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'contacts'")
    .all<{ name: string }>();
  return (r.results ?? []).length > 0;
}

/** Create or fill in the contact for this sender. Returns its id, or null when there is no email. */
export async function upsertContact(
  db: D1Database,
  s: Sighting,
  at: string = new Date().toISOString(),
): Promise<number | null> {
  const first = upsertPlan(s, null);
  if (first.action !== 'insert') return null;
  const existing = await db
    .prepare(`SELECT ${COLS} FROM contacts WHERE email = ?`)
    .bind(first.email)
    .first<ContactRow>();
  const plan = upsertPlan(s, existing);
  if (plan.action === 'insert') {
    await db
      .prepare(
        `INSERT OR IGNORE INTO contacts (email, name, phone, stage, tags, created_at, updated_at) VALUES (?, ?, ?, 'new', '[]', ?, ?)`,
      )
      .bind(plan.email, plan.name, plan.phone, at, at)
      .run();
    const row = await db
      .prepare('SELECT id FROM contacts WHERE email = ?')
      .bind(plan.email)
      .first<{ id: number }>();
    return row?.id ?? null;
  }
  if (plan.action === 'update') {
    await db
      .prepare(
        'UPDATE contacts SET name = COALESCE(?, name), phone = COALESCE(?, phone), updated_at = ? WHERE id = ?',
      )
      .bind(plan.name ?? null, plan.phone ?? null, at, plan.id)
      .run();
    return plan.id;
  }
  return plan.action === 'link' ? plan.id : null;
}

/** The unlinked rows the linker and the backfill script look at, per table. */
export const UNLINKED_SQL: Record<LinkSource, string> = {
  contact: 'SELECT id, email, name FROM contact_submissions WHERE contact_id IS NULL',
  form: "SELECT id, email, name, mode FROM form_submissions WHERE contact_id IS NULL AND email IS NOT NULL AND email != ''",
  rsvp: 'SELECT id, email, name FROM rsvps WHERE contact_id IS NULL',
  subscriber:
    "SELECT id, email, status FROM subscribers WHERE contact_id IS NULL AND status != 'pending'",
};

/**
 * Link every submission whose contact_id is empty (at most `limit` per table per
 * call), creating contacts as needed. Safe to run any number of times. Returns
 * how many rows were linked.
 */
export async function linkUnlinked(
  db: D1Database,
  at: string = new Date().toISOString(),
  limit = 100,
): Promise<number> {
  const rows: UnlinkedRow[] = [];
  for (const source of Object.keys(LINK_TABLES) as LinkSource[]) {
    const r = await db
      .prepare(`${UNLINKED_SQL[source]} ORDER BY id LIMIT ?`)
      .bind(limit)
      .all<Omit<UnlinkedRow, 'source'>>();
    for (const row of r.results ?? []) rows.push({ ...row, source });
  }
  if (!rows.length) return 0;
  const plan = planBackfill(rows, []);
  let linked = 0;
  const ids = new Map<string, number | null>();
  for (const l of plan.links) {
    if (!ids.has(l.email)) {
      const name = rows.find((r) => r.source === l.source && r.id === l.id)?.name ?? null;
      ids.set(l.email, await upsertContact(db, { email: l.email, name }, at));
    }
    const id = ids.get(l.email);
    if (!id) continue;
    await db
      .prepare(
        `UPDATE ${LINK_TABLES[l.source]} SET contact_id = ? WHERE id = ? AND contact_id IS NULL`,
      )
      .bind(id, l.id)
      .run();
    linked++;
  }
  return linked;
}

// ---------------------------------------------------------------------------
// Reading
// ---------------------------------------------------------------------------

export const LIST_LIMIT = 500;

interface ListRow extends ContactRow {
  items: number;
  last_seen: string | null;
  newsletter: string | null;
}

export async function listContacts(db: D1Database, limit = LIST_LIMIT): Promise<ContactItem[]> {
  const r = await db
    .prepare(
      `SELECT c.id, c.email, c.name, c.phone, c.stage, c.tags, c.notes, c.assignee_id, c.assignee_name, c.created_at, c.updated_at,
        (SELECT COUNT(*) FROM contact_submissions WHERE contact_id = c.id)
          + (SELECT COUNT(*) FROM form_submissions WHERE contact_id = c.id)
          + (SELECT COUNT(*) FROM rsvps WHERE contact_id = c.id) AS items,
        (SELECT MAX(at) FROM (
          SELECT MAX(received_at) AS at FROM contact_submissions WHERE contact_id = c.id
          UNION ALL SELECT MAX(received_at) FROM form_submissions WHERE contact_id = c.id
          UNION ALL SELECT MAX(received_at) FROM rsvps WHERE contact_id = c.id
        )) AS last_seen,
        (SELECT status FROM subscribers WHERE contact_id = c.id LIMIT 1) AS newsletter
       FROM contacts c ORDER BY c.updated_at DESC LIMIT ?`,
    )
    .bind(limit)
    .all<ListRow>();
  return (r.results ?? [])
    .map((row) =>
      toContact(row, { items: row.items, lastSeenAt: row.last_seen, newsletter: row.newsletter }),
    )
    .sort((a, b) => (a.lastSeenAt < b.lastSeenAt ? 1 : -1));
}

export interface ContactCard {
  contact: ContactItem;
  timeline: TimelineEntry[];
  counts: { messages: number; forms: number; rsvps: number; newsletter: boolean };
}

export async function readContact(db: D1Database, id: number): Promise<ContactCard | null> {
  const row = await db
    .prepare(`SELECT ${COLS} FROM contacts WHERE id = ?`)
    .bind(id)
    .first<ContactRow>();
  if (!row) return null;
  const [messages, forms, rsvps, subscriber] = await Promise.all([
    db
      .prepare(
        'SELECT id, received_at, subject, message FROM contact_submissions WHERE contact_id = ? ORDER BY received_at DESC LIMIT 100',
      )
      .bind(id)
      .all<{ id: number; received_at: string; subject: string; message: string }>(),
    db
      .prepare(
        "SELECT id, received_at, form_title, answers FROM form_submissions WHERE contact_id = ? AND mode NOT IN ('prayer', 'private') ORDER BY received_at DESC LIMIT 100",
      )
      .bind(id)
      .all<{ id: number; received_at: string; form_title: string; answers: string | null }>(),
    db
      .prepare(
        'SELECT id, received_at, event_name, party_size, status FROM rsvps WHERE contact_id = ? ORDER BY received_at DESC LIMIT 100',
      )
      .bind(id)
      .all<{
        id: number;
        received_at: string;
        event_name: string;
        party_size: number;
        status: string;
      }>(),
    db
      .prepare(
        'SELECT status, created_at, confirmed_at, unsubscribed_at FROM subscribers WHERE contact_id = ? LIMIT 1',
      )
      .bind(id)
      .first<{
        status: string;
        created_at: string;
        confirmed_at: string | null;
        unsubscribed_at: string | null;
      }>(),
  ]);
  // The serving rota (0008, services 0009), when it is set up: the dates this person was put down for.
  const rota = await db
    .prepare(
      `SELECT s.id, s.service_date, s.status, s.updated_at, r.name AS role_name, v.name AS service_name
       FROM rota_slots s JOIN rota_roles r ON r.id = s.role_id
       JOIN rota_services v ON v.id = s.service_id
       WHERE s.contact_id = ? ORDER BY s.service_date DESC LIMIT 100`,
    )
    .bind(id)
    .all<{
      id: number;
      service_date: string;
      status: string;
      updated_at: string;
      role_name: string;
      service_name: string;
    }>()
    .then((r) => r.results ?? [])
    .catch(() => []);
  const input = {
    messages: messages.results ?? [],
    forms: forms.results ?? [],
    rsvps: rsvps.results ?? [],
    subscriber: subscriber ?? null,
    rota,
  };
  const timeline = buildTimeline(input);
  const lastSeen = timeline.find((t) => t.kind !== 'newsletter' && t.kind !== 'rota')?.at ?? null;
  return {
    contact: toContact(row, {
      items: input.messages.length + input.forms.length + input.rsvps.length,
      lastSeenAt: lastSeen,
      newsletter: subscriber?.status ?? null,
    }),
    timeline,
    counts: {
      messages: input.messages.length,
      forms: input.forms.length,
      rsvps: input.rsvps.length,
      newsletter: Boolean(subscriber),
    },
  };
}

// ---------------------------------------------------------------------------
// Changing and removing
// ---------------------------------------------------------------------------

export interface ContactPatch {
  id: number;
  name?: string;
  phone?: string;
  stage?: string;
  tags?: string[];
  notes?: string;
  /** A person id, or '' for no one. */
  assigneeId?: string;
}

export type Checked<T> = { ok: true; value: T } | { ok: false; error: string };

export function validatePatch(body: unknown): Checked<ContactPatch> {
  const b = (body ?? {}) as Record<string, unknown>;
  const id = Number(b.id);
  if (!Number.isInteger(id) || id <= 0) return { ok: false, error: 'Which person?' };
  const out: ContactPatch = { id };
  if (b.name !== undefined) out.name = cleanText(b.name, NAME_MAX);
  if (b.phone !== undefined) out.phone = cleanText(b.phone, PHONE_MAX);
  if (b.stage !== undefined) {
    if (!isStage(b.stage)) return { ok: false, error: 'That stage is not one of the four.' };
    out.stage = b.stage;
  }
  if (b.tags !== undefined) out.tags = cleanTags(b.tags);
  if (b.notes !== undefined) out.notes = cleanNotes(b.notes);
  if (b.assigneeId !== undefined) out.assigneeId = cleanText(b.assigneeId, 80);
  if (Object.keys(out).length === 1) return { ok: false, error: 'Nothing to change.' };
  return { ok: true, value: out };
}

export async function patchContact(
  db: D1Database,
  p: ContactPatch,
  assignee: Person | null,
  at: string,
): Promise<boolean> {
  const sets: string[] = [];
  const vals: unknown[] = [];
  const set = (col: string, v: unknown) => {
    sets.push(`${col} = ?`);
    vals.push(v);
  };
  if (p.name !== undefined) set('name', p.name || null);
  if (p.phone !== undefined) set('phone', p.phone || null);
  if (p.stage !== undefined) set('stage', p.stage);
  if (p.tags !== undefined) set('tags', JSON.stringify(p.tags));
  if (p.notes !== undefined) set('notes', p.notes || null);
  if (p.assigneeId !== undefined) {
    set('assignee_id', assignee?.id ?? null);
    set('assignee_name', assignee?.name ?? null);
  }
  set('updated_at', at);
  const r = await db
    .prepare(`UPDATE contacts SET ${sets.join(', ')} WHERE id = ?`)
    .bind(...vals, p.id)
    .run();
  return (r.meta?.changes ?? 0) > 0;
}

/** Move a New contact to Contacted (after a reply); never backwards. */
export async function markContacted(db: D1Database, id: number, at: string): Promise<void> {
  await db
    .prepare(
      "UPDATE contacts SET stage = 'contacted', updated_at = ? WHERE id = ? AND stage = 'new'",
    )
    .bind(at, id)
    .run();
}

/**
 * Delete a person and everything linked to them. Inbox notes on those rows go
 * too. Returns the counts removed (for the log line), or null when not found.
 */
export async function removeContact(
  db: D1Database,
  id: number,
): Promise<Record<string, number> | null> {
  const found = await db
    .prepare('SELECT id FROM contacts WHERE id = ?')
    .bind(id)
    .first<{ id: number }>();
  if (!found) return null;
  const removed: Record<string, number> = {};
  const inboxSource: Record<LinkSource, string | null> = {
    contact: 'contact',
    form: 'form',
    rsvp: 'rsvp',
    subscriber: null,
  };
  for (const source of Object.keys(LINK_TABLES) as LinkSource[]) {
    const table = LINK_TABLES[source];
    const s = inboxSource[source];
    if (s) {
      await db
        .prepare(
          `DELETE FROM inbox_state WHERE source = ? AND item_id IN (SELECT id FROM ${table} WHERE contact_id = ?)`,
        )
        .bind(s, id)
        .run();
      if (s !== 'rsvp') {
        await db
          .prepare(
            `DELETE FROM message_status WHERE source = ? AND message_id IN (SELECT id FROM ${table} WHERE contact_id = ?)`,
          )
          .bind(s, id)
          .run()
          .catch(() => undefined);
      }
    }
    if (source === 'subscriber') {
      await db
        .prepare(
          'DELETE FROM newsletter_deliveries WHERE subscriber_id IN (SELECT id FROM subscribers WHERE contact_id = ?)',
        )
        .bind(id)
        .run()
        .catch(() => undefined);
    }
    const r = await db.prepare(`DELETE FROM ${table} WHERE contact_id = ?`).bind(id).run();
    removed[source] = r.meta?.changes ?? 0;
  }
  // Their Sundays on the serving rota go back to open (the slot stays, the person goes).
  const released = await db
    .prepare(
      // updated_at moves too, so a Rota tab open on that date refuses a stale write (409).
      "UPDATE rota_slots SET contact_id = NULL, status = 'open', token_nonce = NULL, reminded_at = NULL, updated_at = ? WHERE contact_id = ?",
    )
    .bind(new Date().toISOString(), id)
    .run()
    .catch(() => null);
  if (released) removed.rota = released.meta?.changes ?? 0;
  // Their rota details (0009) go with them: jobs they can do, away dates, a pause.
  for (const table of ['rota_skills', 'rota_away', 'rota_people']) {
    await db
      .prepare(`DELETE FROM ${table} WHERE contact_id = ?`)
      .bind(id)
      .run()
      .catch(() => undefined);
  }
  await db.prepare('DELETE FROM contacts WHERE id = ?').bind(id).run();
  return removed;
}

// ---------------------------------------------------------------------------
// The route
// ---------------------------------------------------------------------------

export interface ContactsDeps {
  db: D1Database | null;
  sameOrigin: (request: Request) => boolean;
  verify: (request: Request) => Promise<{ id: string; name?: string } | null>;
  /** Studio people for "Assigned to"; empty when the members key is not set. */
  people?: () => Promise<Person[]>;
  now?: () => Date;
  log?: (line: string) => void;
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });

/** Resolve "assign to" against the people list. Undefined: not recognised. */
export async function resolveAssignee(
  id: string,
  people: (() => Promise<Person[]>) | undefined,
  me: { id: string; name?: string },
): Promise<Person | null | undefined> {
  if (!id) return null;
  if (id === me.id) return { id, name: cleanText(me.name, 120) || 'Me' };
  const list = people ? await people().catch(() => [] as Person[]) : [];
  return list.find((p) => p.id === id);
}

/**
 * GET  /api/studio/contacts/          -> { configured, me, people, contacts }
 * GET  /api/studio/contacts/?id=N     -> { configured, contact, timeline, counts }
 * POST /api/studio/contacts/ { id, stage?, tags?, notes?, name?, phone?, assigneeId? } -> { ok }
 * POST /api/studio/contacts/ { id, remove: true } -> { ok, removed }
 */
export async function handleContacts(request: Request, deps: ContactsDeps): Promise<Response> {
  if (!deps.sameOrigin(request)) return json({ ok: false, error: 'Not allowed.' }, 403);
  const user = await deps.verify(request);
  if (!user)
    return json({ ok: false, error: 'Sign in to the Studio again, then try once more.' }, 401);
  if (request.method !== 'GET' && request.method !== 'POST')
    return json({ ok: false, error: 'Not allowed.' }, 405);
  const notSetUp = () =>
    json({ ok: false, configured: false, error: 'Contacts are not set up yet.' }, 503);
  const db = deps.db;
  if (!db) return notSetUp();
  const at = (deps.now ?? (() => new Date()))().toISOString();
  try {
    if (!(await hasContacts(db))) return notSetUp();
    if (request.method === 'GET') {
      await linkUnlinked(db, at).catch(() => 0);
      const idParam = new URL(request.url).searchParams.get('id');
      if (idParam) {
        const card = await readContact(db, Number(idParam));
        if (!card)
          return json({ ok: false, error: 'That person is not in Contacts any more.' }, 404);
        return json({ ok: true, configured: true, ...card });
      }
      const [contacts, people] = await Promise.all([
        listContacts(db),
        deps.people ? deps.people().catch(() => []) : Promise.resolve([]),
      ]);
      return json({
        ok: true,
        configured: true,
        me: { id: user.id, name: cleanText(user.name, 120) || 'Me' },
        people,
        contacts,
      });
    }

    let body: Record<string, unknown>;
    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      return json({ ok: false, error: 'That did not come through. Try again.' }, 400);
    }
    if (body.remove === true) {
      const id = Number(body.id);
      if (!Number.isInteger(id) || id <= 0) return json({ ok: false, error: 'Which person?' }, 400);
      const removed = await removeContact(db, id);
      if (!removed)
        return json({ ok: false, error: 'That person is not in Contacts any more.' }, 404);
      // Counts only: never a name, an email or what they wrote.
      (deps.log ?? console.log)(`[contacts] removed one contact and ${JSON.stringify(removed)}`);
      return json({ ok: true, removed });
    }
    const v = validatePatch(body);
    if (!v.ok) return json({ ok: false, error: v.error }, 400);
    let assignee: Person | null = null;
    if (v.value.assigneeId !== undefined) {
      const a = await resolveAssignee(v.value.assigneeId, deps.people, user);
      if (a === undefined)
        return json({ ok: false, error: 'That person was not recognized.' }, 400);
      assignee = a;
    }
    const changed = await patchContact(db, v.value, assignee, at);
    if (!changed)
      return json({ ok: false, error: 'That person is not in Contacts any more.' }, 404);
    return json({ ok: true });
  } catch {
    return json({ ok: false, error: 'The contacts database did not answer.' }, 502);
  }
}
