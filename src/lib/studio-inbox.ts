// Foundation, edit with care
// =============================================================================
// studio-inbox - the Studio's one Inbox (FBC Auburn, 2026-12-13)
// =============================================================================
// Everything that needs a person, in one list: contact-form messages, form
// replies, prayer requests, RSVPs, the team's own requests (to-dos and "ask to
// publish") and, since the serving rota (2026-12-13), a volunteer's "Can't make it"
// (kind "rota", one item per declined slot in rota_slots, src/lib/studio-rota.ts). It replaces the separate Messages, RSVPs and Requests screens; their
// old addresses open the Inbox with the matching kind picked.
//
// Each item gets a status (New, In progress, Done), an assignee (a Studio person)
// and a private note, kept in D1's inbox_state table (migrations/0007_contacts.sql).
// A form message's status is mirrored into message_status too, so the Home card
// that counts new messages agrees; a team request's Done and assignee are written
// to studio_requests itself, so the "Ask to publish" flow agrees.
//
// PRAYER REQUESTS: the same rule as src/lib/studio-messages.ts. The Studio never
// sees a prayer request's name, email or words (the SQL reads NULL for them), so
// a prayer item says only that one arrived, when, and whether the email went out,
// and it never links to a contact.
//
// Never sends email from the server: "Reply by email" is a mailto: link the
// Studio builds (replyMailto) and the person's own mail app sends.
//
// Pure rules first (unit tested in studio-inbox.test.ts), then the D1 store and
// the /api/studio/inbox/ handler (same origin and a signed-in member first).
// =============================================================================

import type { D1Database } from './mail-db.ts';
import { answersLine, cleanNotes, cleanText, type Person } from './church-contacts.ts';
import { linkUnlinked, markContacted, resolveAssignee, hasContacts } from './studio-contacts.ts';
import { churchNow } from './church-facts.ts';

export const INBOX_KINDS = ['message', 'prayer', 'rsvp', 'form', 'task', 'rota'] as const;
export type InboxKind = (typeof INBOX_KINDS)[number];

export const KIND_LABELS: Record<InboxKind, string> = {
  message: 'Message',
  prayer: 'Prayer request',
  rsvp: 'RSVP',
  form: 'Form',
  task: 'Team request',
  rota: 'Rota',
};

export const KIND_PLURALS: Record<InboxKind, string> = {
  message: 'Messages',
  prayer: 'Prayer requests',
  rsvp: 'RSVPs',
  form: 'Forms',
  task: 'Team requests',
  rota: 'Rota',
};

export const isKind = (v: unknown): v is InboxKind =>
  typeof v === 'string' && (INBOX_KINDS as readonly string[]).includes(v);

export const INBOX_STATUSES = ['new', 'in-progress', 'done'] as const;
export type InboxStatus = (typeof INBOX_STATUSES)[number];

export const STATUS_WORDS: Record<InboxStatus, string> = {
  new: 'New',
  'in-progress': 'In progress',
  done: 'Done',
};

export const isInboxStatus = (v: unknown): v is InboxStatus =>
  typeof v === 'string' && (INBOX_STATUSES as readonly string[]).includes(v);

export const INBOX_VIEWS = ['new', 'mine', 'done', 'all'] as const;
export type InboxView = (typeof INBOX_VIEWS)[number];

export const VIEW_LABELS: Record<InboxView, string> = {
  new: 'New',
  mine: 'Mine',
  done: 'Done',
  all: 'All',
};

export type InboxSource = 'contact' | 'form' | 'rsvp' | 'request' | 'rota';

export interface InboxItem {
  key: string;
  source: InboxSource;
  id: number;
  kind: InboxKind;
  /** The subject, form, event or page. */
  title: string;
  /** Who it is from, in words. A prayer request says only what it is. */
  from: string;
  /** Only when the item may be replied to (never a prayer request). */
  email: string | null;
  /** One line for the list. */
  preview: string;
  /** The whole thing, for the detail pane. */
  body: string;
  receivedAt: string;
  status: InboxStatus;
  assignee: Person | null;
  note: string;
  contactId: number | null;
  /** False when the notification email never went out (worth a look first). */
  emailed: boolean;
  /** RSVP: the event key, for the spreadsheet link. Team request: the document. */
  eventKey?: string;
  docId?: string;
  docType?: string;
  /** Rota: the Sunday (YYYY-MM-DD), so "Open the rota" can land on that week. */
  rotaDate?: string;
}

// ---------------------------------------------------------------------------
// Rows (what D1 returns)
// ---------------------------------------------------------------------------

export interface ContactSubmissionRow {
  id: number;
  received_at: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  notified: number;
  contact_id: number | null;
}
export interface FormSubmissionRow {
  id: number;
  received_at: string;
  form_title: string;
  mode: string;
  name: string | null;
  email: string | null;
  answers: string | null;
  notified: number;
  contact_id: number | null;
}
export interface RsvpRow {
  id: number;
  event_key: string;
  event_name: string;
  received_at: string;
  name: string;
  email: string;
  party_size: number;
  status: string;
  answers: string | null;
  contact_id: number | null;
}
export interface TeamRequestRow {
  id: number;
  kind: string;
  doc_id: string;
  doc_type: string;
  doc_title: string;
  note: string;
  asked_by_name: string;
  assigned_to_id: string | null;
  assigned_to_name: string | null;
  status: string;
  created_at: string;
}
export interface RotaDeclineInboxRow {
  id: number;
  service_date: string;
  updated_at: string;
  role_name: string;
  /** The service ("Sunday worship"), since 0009. */
  service_name?: string | null;
  contact_id: number | null;
  name: string | null;
  email: string | null;
}
export interface StateRow {
  source: string;
  item_id: number;
  status: string;
  assignee_id: string | null;
  assignee_name: string | null;
  note: string | null;
}

// ---------------------------------------------------------------------------
// Mapping
// ---------------------------------------------------------------------------

const oneLine = (s: string, max = 120) => {
  const t = s.replace(/\s+/g, ' ').trim();
  return t.length > max ? `${t.slice(0, max - 1).trimEnd()}...` : t;
};

const isPrayer = (mode: string) => mode === 'prayer' || mode === 'private';

/** The old Messages status (message_status) in the Inbox's three words. */
export function fromMessageStatus(stored: string | undefined): InboxStatus {
  if (stored === 'replied' || stored === 'spam') return 'done';
  if (stored === 'needs-person') return 'in-progress';
  return 'new';
}

/** And back, so the old status table (and Home's count) agrees with the Inbox. */
export function toMessageStatus(s: InboxStatus): 'new' | 'needs-person' | 'replied' {
  return s === 'done' ? 'replied' : s === 'in-progress' ? 'needs-person' : 'new';
}

interface Extras {
  state?: StateRow;
  legacy?: string;
}

const assigneeOf = (state?: StateRow): Person | null =>
  state?.assignee_id ? { id: state.assignee_id, name: state.assignee_name || 'Someone' } : null;

export function messageItem(row: ContactSubmissionRow, x: Extras = {}): InboxItem {
  return {
    key: `contact-${row.id}`,
    source: 'contact',
    id: row.id,
    kind: 'message',
    title: row.subject || 'A message from the website',
    from: row.name || row.email,
    email: row.email || null,
    preview: oneLine(row.message),
    body: row.message,
    receivedAt: row.received_at,
    status: isInboxStatus(x.state?.status) ? x.state.status : fromMessageStatus(x.legacy),
    assignee: assigneeOf(x.state),
    note: x.state?.note ?? '',
    contactId: row.contact_id ?? null,
    emailed: Boolean(row.notified),
  };
}

export function formItem(row: FormSubmissionRow, x: Extras = {}): InboxItem {
  const prayer = isPrayer(row.mode);
  const status = isInboxStatus(x.state?.status) ? x.state.status : fromMessageStatus(x.legacy);
  if (prayer) {
    const what = row.mode === 'prayer' ? 'A prayer request' : 'A private message';
    return {
      key: `form-${row.id}`,
      source: 'form',
      id: row.id,
      kind: 'prayer',
      title: row.form_title || what,
      from: what,
      email: null,
      preview: row.notified
        ? 'Sent to the person who prays over these.'
        : 'The email did not go out.',
      body: row.notified
        ? `${what} came in through "${row.form_title}". It went straight to the person who receives these by email; its words are not kept here, so nobody else can read them.`
        : `${what} came in through "${row.form_title}", but the email did not go out. Check where this form sends its messages (Site settings > Forms).`,
      receivedAt: row.received_at,
      status,
      assignee: assigneeOf(x.state),
      note: x.state?.note ?? '',
      contactId: null,
      emailed: Boolean(row.notified),
    };
  }
  const lines = answersLine(row.answers);
  return {
    key: `form-${row.id}`,
    source: 'form',
    id: row.id,
    kind: 'form',
    title: row.form_title || 'A form',
    from: row.name || row.email || 'Someone',
    email: row.email || null,
    preview: oneLine(lines),
    body: lines.split('; ').join('\n'),
    receivedAt: row.received_at,
    status,
    assignee: assigneeOf(x.state),
    note: x.state?.note ?? '',
    contactId: row.contact_id ?? null,
    emailed: Boolean(row.notified),
  };
}

export function rsvpItem(row: RsvpRow, x: Extras = {}): InboxItem {
  const party = row.party_size === 1 ? '1 person' : `${row.party_size} people`;
  const where = row.status === 'waitlist' ? ', on the waiting list' : ', coming';
  const answers = answersLine(row.answers);
  return {
    key: `rsvp-${row.id}`,
    source: 'rsvp',
    id: row.id,
    kind: 'rsvp',
    title: row.event_name,
    from: row.name || row.email,
    email: row.email || null,
    preview: `${party}${where}`,
    body: [`${party}${where}.`, ...answers.split('; ').filter(Boolean)].join('\n'),
    receivedAt: row.received_at,
    status: isInboxStatus(x.state?.status) ? x.state.status : 'new',
    assignee: assigneeOf(x.state),
    note: x.state?.note ?? '',
    contactId: row.contact_id ?? null,
    emailed: true,
    eventKey: row.event_key,
  };
}

export function taskItem(row: TeamRequestRow, x: Extras = {}): InboxItem {
  const closed = row.status !== 'open';
  const stateStatus = isInboxStatus(x.state?.status) ? x.state.status : 'new';
  const what = row.kind === 'publish' ? 'Asked to publish' : 'To-do';
  return {
    key: `request-${row.id}`,
    source: 'request',
    id: row.id,
    kind: 'task',
    title: row.doc_title || 'A page',
    from: row.asked_by_name || 'Someone',
    email: null,
    preview: oneLine(`${what}: ${row.note || row.doc_title}`),
    body: row.note ? `${what}.\n${row.note}` : `${what}.`,
    receivedAt: row.created_at,
    status: closed ? 'done' : stateStatus === 'done' ? 'new' : stateStatus,
    assignee: row.assigned_to_id
      ? { id: row.assigned_to_id, name: row.assigned_to_name || 'Someone' }
      : assigneeOf(x.state),
    note: x.state?.note ?? '',
    contactId: null,
    emailed: true,
    docId: row.doc_id,
    docType: row.doc_type,
  };
}

/** A volunteer said they cannot make a Sunday: someone needs to find a stand-in. */
export function rotaItem(row: RotaDeclineInboxRow, x: Extras = {}): InboxItem {
  // A placeholder address (a volunteer added with no email) is no email at all.
  const email = row.email && !row.email.toLowerCase().endsWith('.invalid') ? row.email : null;
  const who = row.name || email || 'A volunteer';
  const service = row.service_name ? `${row.service_name}, ` : '';
  const day = new Date(`${row.service_date}T12:00:00Z`).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
  return {
    key: `rota-${row.id}`,
    source: 'rota',
    id: row.id,
    kind: 'rota',
    title: `${row.role_name}, ${service}${day}`,
    from: who,
    email,
    preview: "Can't make it. Find someone else on the Rota.",
    body: `${who} can't make it as ${row.role_name}${row.service_name ? ` at ${row.service_name}` : ''} on ${day}. Open the Rota to ask someone else.`,
    receivedAt: row.updated_at,
    status: isInboxStatus(x.state?.status) ? x.state.status : 'new',
    assignee: assigneeOf(x.state),
    note: x.state?.note ?? '',
    contactId: row.contact_id ?? null,
    emailed: true,
    rotaDate: row.service_date,
  };
}

// ---------------------------------------------------------------------------
// Views, filters and moving around
// ---------------------------------------------------------------------------

export interface InboxFilter {
  view: InboxView;
  kind: InboxKind | 'all';
  meId?: string;
}

export function inView(item: InboxItem, view: InboxView, meId?: string): boolean {
  if (view === 'new') return item.status === 'new';
  if (view === 'done') return item.status === 'done';
  if (view === 'mine') return Boolean(meId) && item.assignee?.id === meId && item.status !== 'done';
  return true;
}

/** The list for one view and kind, newest first. */
export function filterInbox(items: readonly InboxItem[], f: InboxFilter): InboxItem[] {
  return items
    .filter((i) => (f.kind === 'all' || i.kind === f.kind) && inView(i, f.view, f.meId))
    .sort((a, b) => (a.receivedAt < b.receivedAt ? 1 : a.receivedAt > b.receivedAt ? -1 : 0));
}

/** How many items each view holds (for the current kind). */
export function viewCounts(
  items: readonly InboxItem[],
  kind: InboxKind | 'all',
  meId?: string,
): Record<InboxView, number> {
  const pool = items.filter((i) => kind === 'all' || i.kind === kind);
  return {
    new: pool.filter((i) => inView(i, 'new')).length,
    mine: pool.filter((i) => inView(i, 'mine', meId)).length,
    done: pool.filter((i) => inView(i, 'done')).length,
    all: pool.length,
  };
}

/** How many New items of each kind (for the kind filter). */
export function kindCounts(items: readonly InboxItem[]): Record<InboxKind, number> {
  const out = { message: 0, prayer: 0, rsvp: 0, form: 0, task: 0, rota: 0 } as Record<
    InboxKind,
    number
  >;
  for (const i of items) if (i.status === 'new') out[i.kind]++;
  return out;
}

/** j/k: the key `delta` rows away, staying at the ends. Null for an empty list. */
export function stepKey(
  list: readonly InboxItem[],
  current: string | null,
  delta: number,
): string | null {
  if (!list.length) return null;
  const at = current ? list.findIndex((i) => i.key === current) : -1;
  if (at < 0) return list[delta < 0 ? list.length - 1 : 0].key;
  return list[Math.min(list.length - 1, Math.max(0, at + delta))].key;
}

/** Where the selection goes once an item leaves the list (marked done): the next one, else the one before. */
export function afterRemoval(list: readonly InboxItem[], removed: string): string | null {
  const at = list.findIndex((i) => i.key === removed);
  if (at < 0) return list[0]?.key ?? null;
  return list[at + 1]?.key ?? list[at - 1]?.key ?? null;
}

/** Parse "contact-12" style keys. */
export function parseInboxKey(key: unknown): { source: InboxSource; id: number } | null {
  if (typeof key !== 'string') return null;
  const m = /^(contact|form|rsvp|request|rota)-(\d+)$/.exec(key);
  return m ? { source: m[1] as InboxSource, id: Number(m[2]) } : null;
}

// ---------------------------------------------------------------------------
// Reply by email
// ---------------------------------------------------------------------------

const MAILTO_QUOTE_MAX = 1200;

/**
 * A mailto: link with the subject and their words quoted, for the person's own
 * mail app. Null when the item has no address (a prayer request, a team request).
 */
export function replyMailto(
  item: Pick<InboxItem, 'email' | 'title' | 'from' | 'body' | 'receivedAt' | 'kind'>,
): string | null {
  if (!item.email || item.kind === 'prayer' || item.kind === 'task') return null;
  const base =
    item.kind === 'rsvp'
      ? `Your RSVP: ${item.title}`
      : item.kind === 'rota'
        ? `Serving: ${item.title}`
        : item.title;
  const subject = /^re:/i.test(base) ? base : `Re: ${base}`;
  const day = new Date(item.receivedAt);
  const when = Number.isNaN(day.getTime())
    ? ''
    : `On ${day.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'America/New_York' })}, `;
  const words =
    item.body.length > MAILTO_QUOTE_MAX ? `${item.body.slice(0, MAILTO_QUOTE_MAX)}...` : item.body;
  const quoted = words
    .split('\n')
    .map((l) => `> ${l}`)
    .join('\n');
  const body = `\n\n${when}${item.from} wrote:\n${quoted}\n`;
  return `mailto:${encodeURIComponent(item.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

// ---------------------------------------------------------------------------
// The D1 store
// ---------------------------------------------------------------------------

export const PER_SOURCE = 200;

async function tableSet(db: D1Database): Promise<Set<string>> {
  const r = await db
    .prepare("SELECT name FROM sqlite_master WHERE type = 'table'")
    .all<{ name: string }>();
  return new Set((r.results ?? []).map((t) => t.name));
}

export interface RsvpEvent {
  key: string;
  name: string;
  going: number;
  waiting: number;
  replies: number;
}

export interface InboxData {
  items: InboxItem[];
  events: RsvpEvent[];
}

export async function readInbox(db: D1Database, today?: string): Promise<InboxData> {
  const tables = await tableSet(db);
  const rows = async <T>(table: string, sql: string): Promise<T[]> =>
    tables.has(table) ? ((await db.prepare(sql).bind(PER_SOURCE).all<T>()).results ?? []) : [];
  const [contacts, forms, rsvps, tasks, states, legacy, events, declines] = await Promise.all([
    rows<ContactSubmissionRow>(
      'contact_submissions',
      'SELECT id, received_at, name, email, subject, message, notified, contact_id FROM contact_submissions ORDER BY received_at DESC LIMIT ?',
    ),
    rows<FormSubmissionRow>(
      'form_submissions',
      "SELECT id, received_at, form_title, mode, CASE WHEN mode IN ('prayer', 'private') THEN NULL ELSE name END AS name, CASE WHEN mode IN ('prayer', 'private') THEN NULL ELSE email END AS email, CASE WHEN mode IN ('prayer', 'private') THEN NULL ELSE answers END AS answers, notified, CASE WHEN mode IN ('prayer', 'private') THEN NULL ELSE contact_id END AS contact_id FROM form_submissions ORDER BY received_at DESC LIMIT ?",
    ),
    rows<RsvpRow>(
      'rsvps',
      'SELECT id, event_key, event_name, received_at, name, email, party_size, status, answers, contact_id FROM rsvps ORDER BY received_at DESC LIMIT ?',
    ),
    rows<TeamRequestRow>(
      'studio_requests',
      'SELECT id, kind, doc_id, doc_type, doc_title, note, asked_by_name, assigned_to_id, assigned_to_name, status, created_at FROM studio_requests ORDER BY created_at DESC LIMIT ?',
    ),
    tables.has('inbox_state')
      ? db
          .prepare(
            'SELECT source, item_id, status, assignee_id, assignee_name, note FROM inbox_state',
          )
          .all<StateRow>()
          .then((r) => r.results ?? [])
      : Promise.resolve([] as StateRow[]),
    tables.has('message_status')
      ? db
          .prepare('SELECT source, message_id, status FROM message_status')
          .all<{ source: string; message_id: number; status: string }>()
          .then((r) => r.results ?? [])
      : Promise.resolve([]),
    tables.has('rsvps')
      ? db
          .prepare(
            `SELECT event_key AS key, MAX(event_name) AS name,
               COALESCE(SUM(CASE WHEN status = 'going' THEN party_size END), 0) AS going,
               COALESCE(SUM(CASE WHEN status = 'waitlist' THEN party_size END), 0) AS waiting,
               COUNT(*) AS replies
             FROM rsvps GROUP BY event_key ORDER BY MAX(received_at) DESC LIMIT 50`,
          )
          .all<RsvpEvent>()
          .then((r) => r.results ?? [])
      : Promise.resolve([] as RsvpEvent[]),
    // The rota's "Can't make it" answers for dates still to come (0008, services 0009).
    tables.has('rota_slots') && tables.has('rota_services') && tables.has('contacts')
      ? db
          .prepare(
            `SELECT s.id, s.service_date, s.updated_at, r.name AS role_name, v.name AS service_name, s.contact_id, c.name, c.email
             FROM rota_slots s JOIN rota_roles r ON r.id = s.role_id
             JOIN rota_services v ON v.id = s.service_id
             LEFT JOIN contacts c ON c.id = s.contact_id
             WHERE s.status = 'declined' AND s.service_date >= ?
             ORDER BY s.updated_at DESC LIMIT ?`,
          )
          .bind(today ?? '0000-00-00', PER_SOURCE)
          .all<RotaDeclineInboxRow>()
          .then((r) => r.results ?? [])
      : Promise.resolve([] as RotaDeclineInboxRow[]),
  ]);
  const state = new Map(states.map((s) => [`${s.source}-${s.item_id}`, s]));
  const old = new Map(legacy.map((s) => [`${s.source}-${s.message_id}`, s.status]));
  const x = (key: string): Extras => ({ state: state.get(key), legacy: old.get(key) });
  const items = [
    ...contacts.map((r) => messageItem(r, x(`contact-${r.id}`))),
    ...forms.map((r) => formItem(r, x(`form-${r.id}`))),
    ...rsvps.map((r) => rsvpItem(r, x(`rsvp-${r.id}`))),
    ...tasks.map((r) => taskItem(r, x(`request-${r.id}`))),
    ...declines.map((r) => rotaItem(r, x(`rota-${r.id}`))),
  ].sort((a, b) => (a.receivedAt < b.receivedAt ? 1 : -1));
  return { items, events };
}

export interface InboxChange {
  key: string;
  status?: InboxStatus;
  /** A person id, or '' for no one. */
  assigneeId?: string;
  note?: string;
  /** "Reply by email" was pressed: New becomes In progress, a New contact becomes Contacted. */
  replied?: boolean;
}

export type Checked<T> = { ok: true; value: T } | { ok: false; error: string };

export function validateChange(body: unknown): Checked<InboxChange> {
  const b = (body ?? {}) as Record<string, unknown>;
  if (!parseInboxKey(b.key)) return { ok: false, error: 'Which item?' };
  const out: InboxChange = { key: b.key as string };
  if (b.status !== undefined) {
    if (!isInboxStatus(b.status))
      return { ok: false, error: 'That status is not one of the three.' };
    out.status = b.status;
  }
  if (b.assigneeId !== undefined) out.assigneeId = cleanText(b.assigneeId, 80);
  if (b.note !== undefined) out.note = cleanNotes(b.note, 2000);
  if (b.replied === true) out.replied = true;
  if (Object.keys(out).length === 1) return { ok: false, error: 'Nothing to change.' };
  return { ok: true, value: out };
}

/** Write one change. The item is the current one (from readInbox). */
export async function applyChange(
  db: D1Database,
  item: InboxItem,
  change: InboxChange,
  assignee: Person | null | undefined,
  by: { id: string; name?: string },
  at: string,
): Promise<InboxItem> {
  let status = change.status ?? item.status;
  if (change.replied && status === 'new') status = 'in-progress';
  const next: InboxItem = {
    ...item,
    status,
    assignee: change.assigneeId !== undefined ? (assignee ?? null) : item.assignee,
    note: change.note ?? item.note,
  };
  await db
    .prepare(
      `INSERT INTO inbox_state (source, item_id, status, assignee_id, assignee_name, note, updated_at, updated_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT (source, item_id) DO UPDATE SET status = excluded.status,
         assignee_id = excluded.assignee_id, assignee_name = excluded.assignee_name,
         note = excluded.note, updated_at = excluded.updated_at, updated_by = excluded.updated_by`,
    )
    .bind(
      item.source,
      item.id,
      next.status,
      next.assignee?.id ?? null,
      next.assignee?.name ?? null,
      next.note || null,
      at,
      by.id,
    )
    .run();

  if ((item.source === 'contact' || item.source === 'form') && next.status !== item.status) {
    await db
      .prepare(
        `INSERT INTO message_status (source, message_id, status, updated_at, updated_by) VALUES (?, ?, ?, ?, ?)
         ON CONFLICT (source, message_id) DO UPDATE SET status = excluded.status, updated_at = excluded.updated_at, updated_by = excluded.updated_by`,
      )
      .bind(item.source, item.id, toMessageStatus(next.status), at, by.id)
      .run()
      .catch(() => undefined);
  }

  if (item.source === 'request') {
    if (next.status === 'done' && item.status !== 'done') {
      await db
        .prepare(
          "UPDATE studio_requests SET status = 'done', done_at = ?, done_by_name = ? WHERE id = ? AND status = 'open'",
        )
        .bind(at, cleanText(by.name, 120) || 'Someone', item.id)
        .run();
    } else if (next.status !== 'done' && item.status === 'done') {
      await db
        .prepare(
          "UPDATE studio_requests SET status = 'open', done_at = NULL, done_by_name = NULL, closed_note = NULL WHERE id = ?",
        )
        .bind(item.id)
        .run();
    }
    if (change.assigneeId !== undefined) {
      await db
        .prepare('UPDATE studio_requests SET assigned_to_id = ?, assigned_to_name = ? WHERE id = ?')
        .bind(next.assignee?.id ?? null, next.assignee?.name ?? null, item.id)
        .run();
    }
  }

  if (change.replied && item.contactId) await markContacted(db, item.contactId, at);
  return next;
}

// ---------------------------------------------------------------------------
// The route
// ---------------------------------------------------------------------------

export interface InboxDeps {
  db: D1Database | null;
  sameOrigin: (request: Request) => boolean;
  verify: (request: Request) => Promise<{ id: string; name?: string } | null>;
  people?: () => Promise<Person[]>;
  now?: () => Date;
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });

/**
 * GET  /api/studio/inbox/           -> { configured, me, people, items, events }
 * GET  /api/studio/inbox/?count=1   -> { configured, count } (items still New)
 * POST /api/studio/inbox/ { key, status?, assigneeId?, note?, replied? } -> { ok, item }
 */
export async function handleInbox(request: Request, deps: InboxDeps): Promise<Response> {
  if (!deps.sameOrigin(request)) return json({ ok: false, error: 'Not allowed.' }, 403);
  const user = await deps.verify(request);
  if (!user)
    return json({ ok: false, error: 'Sign in to the Studio again, then try once more.' }, 401);
  if (request.method !== 'GET' && request.method !== 'POST')
    return json({ ok: false, error: 'Not allowed.' }, 405);
  const notSetUp = () =>
    json({ ok: false, configured: false, error: 'The Inbox is not set up yet.' }, 503);
  const db = deps.db;
  if (!db) return notSetUp();
  const at = (deps.now ?? (() => new Date()))().toISOString();
  try {
    if (!(await hasContacts(db))) return notSetUp();
    if (request.method === 'GET') {
      await linkUnlinked(db, at).catch(() => 0);
      const data = await readInbox(db, churchNow(new Date(at)).date);
      if (new URL(request.url).searchParams.get('count')) {
        return json({
          ok: true,
          configured: true,
          count: data.items.filter((i) => i.status === 'new').length,
        });
      }
      const people = deps.people ? await deps.people().catch(() => []) : [];
      return json({
        ok: true,
        configured: true,
        me: { id: user.id, name: cleanText(user.name, 120) || 'Me' },
        people,
        ...data,
      });
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return json({ ok: false, error: 'That did not come through. Try again.' }, 400);
    }
    const v = validateChange(body);
    if (!v.ok) return json({ ok: false, error: v.error }, 400);
    const { items } = await readInbox(db, churchNow(new Date(at)).date);
    const item = items.find((i) => i.key === v.value.key);
    if (!item) return json({ ok: false, error: 'That item is not in the Inbox any more.' }, 404);
    let assignee: Person | null | undefined;
    if (v.value.assigneeId !== undefined) {
      assignee = await resolveAssignee(v.value.assigneeId, deps.people, user);
      if (assignee === undefined)
        return json({ ok: false, error: 'That person was not recognized.' }, 400);
    }
    const next = await applyChange(db, item, v.value, assignee, user, at);
    return json({ ok: true, item: next });
  } catch {
    return json({ ok: false, error: 'The Inbox database did not answer.' }, 502);
  }
}
