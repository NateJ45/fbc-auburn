// Foundation, edit with care
// =============================================================================
// church-contacts - the Studio's Contacts (a light church CRM), pure half
// (FBC Auburn, 2026-12-13, decided by Nathan the same day)
// =============================================================================
// One row per person who has reached the church through the website, keyed by
// their email address (lowercased). Every message, form, RSVP and newsletter
// subscription with the same email links to that row (contact_id), so the
// Studio can show one card with everything they sent, newest first.
//
// NOTHING HERE EVER GOES INTO SANITY. The dataset is public; contacts live in
// the Worker's D1 database (CONTACT_DB, migrations/0007_contacts.sql) and the
// Studio only holds them in memory.
//
// PRAYER REQUESTS NEVER LINK. A prayer (or private) form keeps its sender's
// name and email out of the Studio altogether (src/lib/studio-messages.ts), and
// an anonymous one has none, so linkable() refuses every prayer-mode row.
//
// This file is pure (no database, no fetch) so church-contacts.test.ts reaches
// every rule: email normalisation, the upsert decision, stages and tags, the
// timeline, the list filters and the backfill plan. The D1 half (the store and
// the Studio route) is src/lib/studio-contacts.ts.
// =============================================================================

/** The migration's table and columns. migrations/0007_contacts.sql must match (the test checks). */
export const CONTACTS_DDL = `CREATE TABLE IF NOT EXISTS contacts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  -- Lowercased and trimmed (normalizeEmail), so one person is one row.
  email TEXT NOT NULL UNIQUE,
  name TEXT,
  phone TEXT,
  stage TEXT NOT NULL DEFAULT 'new',
  -- A JSON array of short words: visitor, member, volunteer or anything typed.
  tags TEXT NOT NULL DEFAULT '[]',
  notes TEXT,
  -- The Sanity project user id and display name of the Studio person following up.
  assignee_id TEXT,
  assignee_name TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS contacts_updated_at ON contacts (updated_at DESC);

CREATE TABLE IF NOT EXISTS inbox_state (
  -- contact | form | rsvp | request, and that table's row id.
  source TEXT NOT NULL,
  item_id INTEGER NOT NULL,
  -- new | in-progress | done
  status TEXT NOT NULL,
  assignee_id TEXT,
  assignee_name TEXT,
  -- A private note for the team. Never shown on the website.
  note TEXT,
  updated_at TEXT NOT NULL,
  -- The Sanity user id of whoever changed it. Never a name or an email.
  updated_by TEXT,
  PRIMARY KEY (source, item_id)
);

ALTER TABLE contact_submissions ADD COLUMN contact_id INTEGER;
ALTER TABLE form_submissions ADD COLUMN contact_id INTEGER;
ALTER TABLE rsvps ADD COLUMN contact_id INTEGER;
ALTER TABLE subscribers ADD COLUMN contact_id INTEGER;
CREATE INDEX IF NOT EXISTS contact_submissions_contact ON contact_submissions (contact_id);
CREATE INDEX IF NOT EXISTS form_submissions_contact ON form_submissions (contact_id);
CREATE INDEX IF NOT EXISTS rsvps_contact ON rsvps (contact_id);
CREATE INDEX IF NOT EXISTS subscribers_contact ON subscribers (contact_id);`;

// ---------------------------------------------------------------------------
// Email, name and phone
// ---------------------------------------------------------------------------

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** The key a person is stored under: trimmed, lowercased, or null when it is not an email. */
export function normalizeEmail(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const e = raw.trim().toLowerCase();
  if (e.length < 6 || e.length > 254 || !EMAIL.test(e)) return null;
  return e;
}

/**
 * Contacts are one row per email, and the column is required, so a volunteer added to the
 * rota without an email (2026-12-13) gets a placeholder on the reserved .invalid domain
 * (RFC 2606: it can never receive mail). Everything that shows or sends to an address
 * checks this first and treats it as "no email".
 */
export const PLACEHOLDER_EMAIL_DOMAIN = 'no-email.invalid';
export const isPlaceholderEmail = (email: string | null | undefined): boolean =>
  typeof email === 'string' && email.toLowerCase().endsWith('.invalid');
export const placeholderEmail = (nonce: string) => `volunteer-${nonce}@${PLACEHOLDER_EMAIL_DOMAIN}`;

/** One line, trimmed, clipped. Empty becomes ''. */
export function cleanText(raw: unknown, max: number): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/\s+/g, ' ').trim().slice(0, max);
}

/** Notes keep their line breaks. */
export function cleanNotes(raw: unknown, max = NOTES_MAX): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/\r\n?/g, '\n').trim().slice(0, max);
}

export const NAME_MAX = 120;
export const PHONE_MAX = 40;
export const NOTES_MAX = 4000;
export const TAG_MAX = 30;
export const TAGS_MAX = 12;

// ---------------------------------------------------------------------------
// Stages and tags
// ---------------------------------------------------------------------------

export const STAGES = ['new', 'contacted', 'visited', 'connected'] as const;
export type Stage = (typeof STAGES)[number];

export const STAGE_LABELS: Record<Stage, string> = {
  new: 'New',
  contacted: 'Contacted',
  visited: 'Visited',
  connected: 'Connected',
};

export const STAGE_HINTS: Record<Stage, string> = {
  new: 'Nobody has been in touch yet',
  contacted: 'Someone from the church has replied or called',
  visited: 'They have been to a service or an event',
  connected: 'They are part of church life',
};

export const isStage = (v: unknown): v is Stage =>
  typeof v === 'string' && (STAGES as readonly string[]).includes(v);

/**
 * The stage after the team replies to someone. Replying moves a New person to
 * Contacted; it never moves anyone backwards (a Visited person stays Visited).
 */
export function stageAfterReply(current: Stage): Stage {
  return current === 'new' ? 'contacted' : current;
}

/** True when moving from one stage to the other is a step forward. */
export const isForward = (from: Stage, to: Stage) => STAGES.indexOf(to) > STAGES.indexOf(from);

/** The three tags offered as one-tap chips; anything else is typed. */
export const SUGGESTED_TAGS = ['visitor', 'member', 'volunteer'] as const;

/** Lowercase, trimmed, de-duplicated, at most TAGS_MAX of at most TAG_MAX characters. */
export function cleanTags(raw: unknown): string[] {
  const list = Array.isArray(raw) ? raw : [];
  const out: string[] = [];
  for (const t of list) {
    const tag = cleanText(t, TAG_MAX).toLowerCase();
    if (tag && !out.includes(tag)) out.push(tag);
    if (out.length >= TAGS_MAX) break;
  }
  return out;
}

/** The stored JSON back into a list; bad JSON is an empty list, never an error. */
export function parseTags(json: string | null | undefined): string[] {
  if (!json) return [];
  try {
    return cleanTags(JSON.parse(json));
  } catch {
    return [];
  }
}

// ---------------------------------------------------------------------------
// The upsert decision
// ---------------------------------------------------------------------------

export interface ContactRow {
  id: number;
  email: string;
  name: string | null;
  phone: string | null;
  stage: string;
  tags: string;
  notes: string | null;
  assignee_id: string | null;
  assignee_name: string | null;
  created_at: string;
  updated_at: string;
}

/** What a submission knows about its sender. */
export interface Sighting {
  email: unknown;
  name?: unknown;
  phone?: unknown;
}

export type UpsertPlan =
  | { action: 'skip' }
  | { action: 'insert'; email: string; name: string | null; phone: string | null }
  | { action: 'update'; id: number; name?: string; phone?: string }
  | { action: 'link'; id: number };

/**
 * What to do with a submission's sender, given the contact already stored for
 * that email (or null). A new email inserts a contact at stage New. A known one
 * only fills a missing name or phone: what the team typed (stage, tags, notes,
 * a corrected name) is never overwritten by a form.
 */
export function upsertPlan(s: Sighting, existing: ContactRow | null): UpsertPlan {
  const email = normalizeEmail(s.email);
  if (!email) return { action: 'skip' };
  const name = cleanText(s.name, NAME_MAX) || null;
  const phone = cleanText(s.phone, PHONE_MAX) || null;
  if (!existing) return { action: 'insert', email, name, phone };
  const patch: { name?: string; phone?: string } = {};
  if (!existing.name && name) patch.name = name;
  if (!existing.phone && phone) patch.phone = phone;
  return Object.keys(patch).length
    ? { action: 'update', id: existing.id, ...patch }
    : { action: 'link', id: existing.id };
}

// ---------------------------------------------------------------------------
// Which submissions may link
// ---------------------------------------------------------------------------

export type LinkSource = 'contact' | 'form' | 'rsvp' | 'subscriber';

/** The tables that carry contact_id, in the order the backfill walks them. */
export const LINK_TABLES: Record<LinkSource, string> = {
  contact: 'contact_submissions',
  form: 'form_submissions',
  rsvp: 'rsvps',
  subscriber: 'subscribers',
};

export const PRAYER_MODES = ['prayer', 'private'] as const;

/** A prayer or private form never links to anyone, named or not. */
export const isPrayerMode = (mode: unknown) =>
  typeof mode === 'string' && (PRAYER_MODES as readonly string[]).includes(mode);

export interface UnlinkedRow {
  source: LinkSource;
  id: number;
  email: string | null;
  name?: string | null;
  /** form_submissions only. */
  mode?: string | null;
  /** subscribers only: a pending (never confirmed) address is not a person yet. */
  status?: string | null;
}

/** Whether this row may be linked to a contact at all. */
export function linkable(row: UnlinkedRow): boolean {
  if (!normalizeEmail(row.email)) return false;
  if (row.source === 'form' && isPrayerMode(row.mode)) return false;
  if (row.source === 'subscriber' && row.status === 'pending') return false;
  return true;
}

export interface BackfillPlan {
  /** New contacts to create, one per email. */
  creates: { email: string; name: string | null }[];
  /** Existing contacts that gain a name they lacked. */
  names: { id: number; name: string }[];
  /** Rows to point at a contact, by email (the contact may be created above). */
  links: { source: LinkSource; id: number; email: string }[];
  /** Rows left alone (prayer requests, no email, pending subscribers). */
  skipped: number;
}

/**
 * The whole backfill as a plan, for the dry run and the write alike. Idempotent:
 * it only ever sees rows whose contact_id is still empty, and an email that
 * already has a contact is linked rather than created again.
 */
export function planBackfill(
  rows: readonly UnlinkedRow[],
  existing: readonly Pick<ContactRow, 'id' | 'email' | 'name'>[],
): BackfillPlan {
  const byEmail = new Map(existing.map((c) => [c.email, c]));
  const creates = new Map<string, { email: string; name: string | null }>();
  const names = new Map<number, string>();
  const links: BackfillPlan['links'] = [];
  let skipped = 0;
  for (const row of rows) {
    if (!linkable(row)) {
      skipped++;
      continue;
    }
    const email = normalizeEmail(row.email) as string;
    const name = cleanText(row.name, NAME_MAX) || null;
    const known = byEmail.get(email);
    if (known) {
      if (!known.name && name && !names.has(known.id)) names.set(known.id, name);
    } else {
      const pending = creates.get(email);
      if (!pending) creates.set(email, { email, name });
      else if (!pending.name && name) pending.name = name;
    }
    links.push({ source: row.source, id: row.id, email });
  }
  return {
    creates: [...creates.values()],
    names: [...names].map(([id, name]) => ({ id, name })),
    links,
    skipped,
  };
}

/** One SQL string literal (single quotes doubled). Only for the backfill script's file. */
export const sqlText = (v: string | null) => (v === null ? 'NULL' : `'${v.replace(/'/g, "''")}'`);

/**
 * The plan as SQL statements for `wrangler d1 execute --file`. Contacts are
 * created with INSERT OR IGNORE and links look the id up by email, so running
 * the file twice changes nothing the second time.
 */
export function backfillSql(plan: BackfillPlan, at: string): string[] {
  const out: string[] = [];
  for (const c of plan.creates) {
    out.push(
      `INSERT OR IGNORE INTO contacts (email, name, stage, tags, created_at, updated_at) VALUES (${sqlText(c.email)}, ${sqlText(c.name)}, 'new', '[]', ${sqlText(at)}, ${sqlText(at)});`,
    );
  }
  for (const n of plan.names) {
    out.push(
      `UPDATE contacts SET name = ${sqlText(n.name)}, updated_at = ${sqlText(at)} WHERE id = ${Number(n.id)} AND (name IS NULL OR name = '');`,
    );
  }
  for (const l of plan.links) {
    out.push(
      `UPDATE ${LINK_TABLES[l.source]} SET contact_id = (SELECT id FROM contacts WHERE email = ${sqlText(l.email)}) WHERE id = ${Number(l.id)} AND contact_id IS NULL;`,
    );
  }
  return out;
}

// ---------------------------------------------------------------------------
// What the Studio gets
// ---------------------------------------------------------------------------

export interface Person {
  id: string;
  name: string;
}

export interface ContactItem {
  id: number;
  email: string;
  name: string;
  phone: string;
  stage: Stage;
  tags: string[];
  notes: string;
  assignee: Person | null;
  createdAt: string;
  updatedAt: string;
  /** When they last sent anything (or were added), for sorting. */
  lastSeenAt: string;
  /** How many messages, forms and RSVPs are linked. */
  items: number;
  /** subscribed | pending | unsubscribed, or null when never on the list. */
  newsletter: string | null;
}

export function toContact(
  row: ContactRow,
  extra: { items?: number; lastSeenAt?: string | null; newsletter?: string | null } = {},
): ContactItem {
  return {
    id: row.id,
    email: row.email,
    name: row.name ?? '',
    phone: row.phone ?? '',
    stage: isStage(row.stage) ? row.stage : 'new',
    tags: parseTags(row.tags),
    notes: row.notes ?? '',
    assignee: row.assignee_id
      ? { id: row.assignee_id, name: row.assignee_name || 'Someone' }
      : null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    lastSeenAt:
      extra.lastSeenAt && extra.lastSeenAt > row.created_at ? extra.lastSeenAt : row.created_at,
    items: extra.items ?? 0,
    newsletter: extra.newsletter ?? null,
  };
}

/** The name a card shows: their own, else the part of the email before the @. */
export const displayName = (c: Pick<ContactItem, 'name' | 'email'>) =>
  c.name || c.email.split('@')[0] || 'Someone';

// ---------------------------------------------------------------------------
// The timeline
// ---------------------------------------------------------------------------

export type TimelineKind = 'message' | 'form' | 'rsvp' | 'newsletter' | 'rota';

export interface TimelineEntry {
  key: string;
  kind: TimelineKind;
  at: string;
  title: string;
  detail: string;
  /** The inbox item this opens, when there is one (message, form, RSVP). */
  inboxKey: string | null;
  /** Rota rows: the Sunday, so a click can open the Rota on that week. */
  rotaDate?: string;
}

export interface TimelineInput {
  messages: { id: number; received_at: string; subject: string; message: string }[];
  forms: { id: number; received_at: string; form_title: string; answers: string | null }[];
  rsvps: {
    id: number;
    received_at: string;
    event_name: string;
    party_size: number;
    status: string;
  }[];
  subscriber: {
    status: string;
    created_at: string;
    confirmed_at: string | null;
    unsubscribed_at: string | null;
  } | null;
  /** Dates on the serving rota (0008, services 0009), when the rota is set up. */
  rota?: {
    id: number;
    service_date: string;
    status: string;
    updated_at: string;
    role_name: string;
    /** The service (0009), e.g. "Sunday worship". */
    service_name?: string | null;
  }[];
}

const preview = (s: string, max = 140) => {
  const t = s.replace(/\s+/g, ' ').trim();
  return t.length > max ? `${t.slice(0, max - 1).trimEnd()}...` : t;
};

/** A form's answers as one readable line ("Label: value; Label: value"). */
export function answersLine(json: string | null): string {
  if (!json) return '';
  try {
    const list = JSON.parse(json) as { label?: unknown; value?: unknown }[];
    if (!Array.isArray(list)) return '';
    return list
      .filter((a) => a && typeof a.label === 'string' && a.value !== undefined && a.value !== '')
      .map((a) => `${a.label}: ${String(a.value)}`)
      .join('; ');
  } catch {
    return '';
  }
}

/** The rota's status words (church-rota.ts ROTA_STATUS_WORDS; kept here so this file imports nothing). */
const ROTA_WORDS: Record<string, string> = {
  open: 'Needs someone',
  asked: 'Asked',
  accepted: 'Confirmed',
  declined: "Can't make it",
};

/** "Sunday, December 20" for a YYYY-MM-DD. */
const sundayWords = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });

/** Everything linked to one person, newest first. */
export function buildTimeline(input: TimelineInput): TimelineEntry[] {
  const out: TimelineEntry[] = [];
  for (const m of input.messages) {
    out.push({
      key: `contact-${m.id}`,
      kind: 'message',
      at: m.received_at,
      title: m.subject ? `Message: ${preview(m.subject, 60)}` : 'Message',
      detail: preview(m.message),
      inboxKey: `contact-${m.id}`,
    });
  }
  for (const f of input.forms) {
    out.push({
      key: `form-${f.id}`,
      kind: 'form',
      at: f.received_at,
      title: `Form: ${preview(f.form_title, 60)}`,
      detail: preview(answersLine(f.answers)),
      inboxKey: `form-${f.id}`,
    });
  }
  for (const r of input.rsvps) {
    const party = r.party_size === 1 ? '1 person' : `${r.party_size} people`;
    out.push({
      key: `rsvp-${r.id}`,
      kind: 'rsvp',
      at: r.received_at,
      title: `RSVP: ${preview(r.event_name, 60)}`,
      detail: r.status === 'waitlist' ? `${party}, on the waiting list` : party,
      inboxKey: `rsvp-${r.id}`,
    });
  }
  const s = input.subscriber;
  if (s) {
    out.push({
      key: 'newsletter-joined',
      kind: 'newsletter',
      at: s.confirmed_at ?? s.created_at,
      title: s.confirmed_at ? 'Joined the newsletter' : 'Asked to join the newsletter',
      detail: s.confirmed_at ? '' : 'They have not pressed the confirm link yet.',
      inboxKey: null,
    });
    if (s.status === 'unsubscribed' && s.unsubscribed_at) {
      out.push({
        key: 'newsletter-left',
        kind: 'newsletter',
        at: s.unsubscribed_at,
        title: 'Left the newsletter',
        detail: '',
        inboxKey: null,
      });
    }
  }
  for (const r of input.rota ?? []) {
    const status = ROTA_WORDS[r.status] ?? 'Asked';
    out.push({
      key: `rota-${r.id}`,
      kind: 'rota',
      // The service date itself, so upcoming ones sit at the top of the timeline.
      at: `${r.service_date}T12:00:00.000Z`,
      title: `Rota: ${preview(r.role_name, 40)}, ${r.service_name ? `${preview(r.service_name, 60)}, ` : ''}${sundayWords(r.service_date)}`,
      detail: status,
      inboxKey: r.status === 'declined' ? `rota-${r.id}` : null,
      rotaDate: r.service_date,
    });
  }
  return out.sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : a.key.localeCompare(b.key)));
}

/** "2 messages, 1 RSVP and their newsletter subscription" for the remove dialog. */
export function removalWords(counts: {
  messages: number;
  forms: number;
  rsvps: number;
  newsletter: boolean;
}): string {
  const parts: string[] = [];
  const n = (k: number, one: string, many: string) => `${k} ${k === 1 ? one : many}`;
  if (counts.messages) parts.push(n(counts.messages, 'message', 'messages'));
  if (counts.forms) parts.push(n(counts.forms, 'form', 'forms'));
  if (counts.rsvps) parts.push(n(counts.rsvps, 'RSVP', 'RSVPs'));
  if (counts.newsletter) parts.push('their newsletter subscription');
  if (!parts.length) return 'their contact card';
  const list =
    parts.length === 1
      ? parts[0]
      : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;
  return `their contact card, ${list}`;
}

// ---------------------------------------------------------------------------
// The list's search and filters
// ---------------------------------------------------------------------------

export interface ContactFilter {
  query?: string;
  stage?: Stage | 'all';
  tag?: string | 'all';
}

/** Every typed word must appear in the name, email, phone or a tag. */
export function filterContacts(list: readonly ContactItem[], f: ContactFilter): ContactItem[] {
  const words = (f.query ?? '').toLowerCase().split(/\s+/).filter(Boolean);
  return list.filter((c) => {
    if (f.stage && f.stage !== 'all' && c.stage !== f.stage) return false;
    if (f.tag && f.tag !== 'all' && !c.tags.includes(f.tag)) return false;
    if (!words.length) return true;
    const hay = `${c.name} ${c.email} ${c.phone} ${c.tags.join(' ')}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  });
}

/** Every tag in use, suggested ones first, then the rest A to Z. */
export function tagsInUse(list: readonly ContactItem[]): string[] {
  const all = new Set(list.flatMap((c) => c.tags));
  const first = SUGGESTED_TAGS.filter((t) => all.has(t));
  const rest = [...all].filter((t) => !(SUGGESTED_TAGS as readonly string[]).includes(t)).sort();
  return [...first, ...rest];
}

/** Count per stage, for the filter chips. */
export function stageCounts(list: readonly ContactItem[]): Record<Stage, number> {
  const out = { new: 0, contacted: 0, visited: 0, connected: 0 } as Record<Stage, number>;
  for (const c of list) out[c.stage]++;
  return out;
}
