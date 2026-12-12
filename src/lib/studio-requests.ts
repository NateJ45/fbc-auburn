// Foundation, edit with care
// =============================================================================
// studio-requests - the Studio's "Requests" tool, pure half (FBC Auburn, 2026-12-12)
// =============================================================================
// Our own small replacement for Sanity's paid Comments, Tasks and approval
// features (the project is on the Free plan). A request is one of two things:
//   - a to-do: "please fix the photo on this page", for one person or anyone;
//   - a publish request: a Helper asks an administrator to publish a draft.
// Both are rows in the Worker's D1 database (binding CONTACT_DB, table
// studio_requests, migrations/0006_requests.sql). NOTHING GOES INTO SANITY: the
// dataset is public, and names and notes are people's own words.
//
// On the Free plan the publish request is a guide rail in the Studio, not a
// permission: Sanity itself lets any administrator publish. docs/agent/studio-requests.md.
//
// Same guard as /api/studio/messages/: same origin, then a signed-in member,
// before the database is touched, on every method. The asker's id and name come
// from the verified session, never from the request body.
//
// The handler takes its store and checks as arguments, so
// src/lib/studio-requests.test.ts covers the rules with a fake store;
// d1Store() below is the real one.
// =============================================================================

export const REQUEST_KINDS = ['todo', 'publish'] as const;
export type RequestKind = (typeof REQUEST_KINDS)[number];
export const REQUEST_STATUSES = ['open', 'done', 'declined'] as const;
export type RequestStatus = (typeof REQUEST_STATUSES)[number];

/** The migration's table. migrations/0006_requests.sql must match (the test checks). */
export const REQUESTS_DDL = `CREATE TABLE IF NOT EXISTS studio_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL,
  doc_id TEXT NOT NULL,
  doc_type TEXT NOT NULL,
  doc_title TEXT NOT NULL,
  note TEXT NOT NULL,
  asked_by_id TEXT NOT NULL,
  asked_by_name TEXT NOT NULL,
  assigned_to_id TEXT,
  assigned_to_name TEXT,
  status TEXT NOT NULL DEFAULT 'open',
  created_at TEXT NOT NULL,
  done_at TEXT,
  done_by_name TEXT,
  closed_note TEXT
);
CREATE INDEX IF NOT EXISTS studio_requests_status ON studio_requests (status, created_at);`;

export const NOTE_MAX = 1000;
export const TITLE_MAX = 200;
/** Open requests listed, and how many recently closed ones come with them. */
export const OPEN_LIMIT = 200;
export const CLOSED_LIMIT = 50;

// ---------------------------------------------------------------------------
// Shapes
// ---------------------------------------------------------------------------

export interface RequestRow {
  id: number;
  kind: string;
  doc_id: string;
  doc_type: string;
  doc_title: string;
  note: string;
  asked_by_id: string;
  asked_by_name: string;
  assigned_to_id: string | null;
  assigned_to_name: string | null;
  status: string;
  created_at: string;
  done_at: string | null;
  done_by_name: string | null;
  closed_note: string | null;
}

export interface RequestItem {
  id: number;
  kind: RequestKind;
  docId: string;
  docType: string;
  docTitle: string;
  note: string;
  askedById: string;
  askedByName: string;
  assignedToId: string | null;
  assignedToName: string | null;
  status: RequestStatus;
  createdAt: string;
  doneAt: string | null;
  doneByName: string | null;
  closedNote: string | null;
}

/** A project member the to-do dialog can hand a request to. */
export interface Assignee {
  id: string;
  name: string;
}

export function toItem(row: RequestRow): RequestItem {
  return {
    id: row.id,
    kind: row.kind === 'publish' ? 'publish' : 'todo',
    docId: row.doc_id,
    docType: row.doc_type,
    docTitle: row.doc_title,
    note: row.note,
    askedById: row.asked_by_id,
    askedByName: row.asked_by_name,
    assignedToId: row.assigned_to_id,
    assignedToName: row.assigned_to_name,
    status: (REQUEST_STATUSES as readonly string[]).includes(row.status)
      ? (row.status as RequestStatus)
      : 'open',
    createdAt: row.created_at,
    doneAt: row.done_at,
    doneByName: row.done_by_name,
    closedNote: row.closed_note,
  };
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

const clean = (v: unknown, max: number): string =>
  typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '';

/** Keep line breaks in a note, collapse the rest of the whitespace. */
const cleanNote = (v: unknown): string =>
  typeof v === 'string'
    ? v
        .replace(/\r\n?/g, '\n')
        .replace(/[^\S\n]+/g, ' ')
        .replace(/\n{3,}/g, '\n\n')
        .trim()
        .slice(0, NOTE_MAX)
    : '';

/** `drafts.abc` and `abc` are the same document; a request names the published id. */
export const publishedId = (id: string) =>
  id.replace(/^drafts\./, '').replace(/^versions\.[^.]+\./, '');

const DOC_ID = /^[A-Za-z0-9_.-]{1,200}$/;
const DOC_TYPE = /^[A-Za-z][A-Za-z0-9_-]{0,79}$/;
const USER_ID = /^[A-Za-z0-9_.-]{1,100}$/;

export interface NewRequest {
  kind: RequestKind;
  docId: string;
  docType: string;
  docTitle: string;
  note: string;
  assignedToId: string | null;
  assignedToName: string | null;
}

export type Validated<T> = { ok: true; value: T } | { ok: false; error: string };

export function validateNew(body: unknown): Validated<NewRequest> {
  const b = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>;
  const kind = b.kind;
  if (kind !== 'todo' && kind !== 'publish') return { ok: false, error: 'Pick a kind of request.' };
  const docId = publishedId(clean(b.docId, 220));
  if (!DOC_ID.test(docId)) return { ok: false, error: 'Say which page or item this is about.' };
  const docType = clean(b.docType, 80);
  if (!DOC_TYPE.test(docType)) return { ok: false, error: 'Say which kind of item this is about.' };
  const docTitle = clean(b.docTitle, TITLE_MAX) || 'Untitled';
  const note = cleanNote(b.note);
  if (kind === 'todo' && !note) return { ok: false, error: 'Write what needs doing.' };
  let assignedToId: string | null = null;
  if (
    kind === 'todo' &&
    b.assignedToId !== undefined &&
    b.assignedToId !== null &&
    b.assignedToId !== ''
  ) {
    const id = clean(b.assignedToId, 100);
    if (!USER_ID.test(id)) return { ok: false, error: 'That person was not recognized.' };
    assignedToId = id;
  }
  // The name only labels the row; the handler replaces it with the member list's
  // own spelling when it has one.
  const assignedToName = assignedToId ? clean(b.assignedToName, 120) || 'Someone' : null;
  return {
    ok: true,
    value: { kind, docId, docType, docTitle, note, assignedToId, assignedToName },
  };
}

export interface CloseRequest {
  id: number;
  status: 'done' | 'declined';
  note: string;
}

export function validateClose(body: unknown): Validated<CloseRequest> {
  const b = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>;
  const id = typeof b.id === 'number' ? b.id : Number(b.id);
  if (!Number.isInteger(id) || id < 1) return { ok: false, error: 'Say which request.' };
  if (b.status !== 'done' && b.status !== 'declined')
    return { ok: false, error: 'Mark it done or declined.' };
  return { ok: true, value: { id, status: b.status, note: cleanNote(b.note) } };
}

/** A POST with an `id` closes a request; one without creates it. */
export const isClose = (body: unknown): boolean =>
  Boolean(body && typeof body === 'object' && 'id' in (body as object));

// ---------------------------------------------------------------------------
// The store: what the handler needs from D1
// ---------------------------------------------------------------------------

export interface RequestStore {
  tables(): Promise<Set<string>>;
  open(limit: number): Promise<RequestRow[]>;
  closed(limit: number): Promise<RequestRow[]>;
  countOpen(): Promise<number>;
  insert(v: NewRequest, by: { id: string; name: string }, at: string): Promise<number>;
  /** Close an OPEN request; false when it was not open (already closed, or gone). */
  close(
    id: number,
    status: 'done' | 'declined',
    by: string,
    note: string,
    at: string,
  ): Promise<boolean>;
}

/** The minimum of the D1 binding this file uses. */
export interface D1Like {
  prepare(sql: string): {
    bind(...values: unknown[]): {
      all<T = unknown>(): Promise<{ results: T[] }>;
      first<T = unknown>(): Promise<T | null>;
      run(): Promise<unknown>;
    };
  };
}

const COLUMNS =
  'id, kind, doc_id, doc_type, doc_title, note, asked_by_id, asked_by_name, assigned_to_id, assigned_to_name, status, created_at, done_at, done_by_name, closed_note';

/** The real store over the CONTACT_DB binding. */
export function d1Store(db: D1Like): RequestStore {
  return {
    async tables() {
      const r = await db
        .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'studio_requests'")
        .bind()
        .all<{ name: string }>();
      return new Set(r.results.map((t) => t.name));
    },
    async open(limit) {
      const r = await db
        .prepare(
          `SELECT ${COLUMNS} FROM studio_requests WHERE status = 'open' ORDER BY created_at DESC LIMIT ?`,
        )
        .bind(limit)
        .all<RequestRow>();
      return r.results;
    },
    async closed(limit) {
      const r = await db
        .prepare(
          `SELECT ${COLUMNS} FROM studio_requests WHERE status <> 'open' ORDER BY done_at DESC LIMIT ?`,
        )
        .bind(limit)
        .all<RequestRow>();
      return r.results;
    },
    async countOpen() {
      const r = await db
        .prepare("SELECT COUNT(*) AS n FROM studio_requests WHERE status = 'open'")
        .bind()
        .first<{ n: number }>();
      return r?.n ?? 0;
    },
    async insert(v, by, at) {
      const r = await db
        .prepare(
          'INSERT INTO studio_requests (kind, doc_id, doc_type, doc_title, note, asked_by_id, asked_by_name, assigned_to_id, assigned_to_name, status, created_at) ' +
            "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'open', ?) RETURNING id",
        )
        .bind(
          v.kind,
          v.docId,
          v.docType,
          v.docTitle,
          v.note,
          by.id,
          by.name,
          v.assignedToId,
          v.assignedToName,
          at,
        )
        .first<{ id: number }>();
      return r?.id ?? 0;
    },
    async close(id, status, by, note, at) {
      const r = await db
        .prepare(
          "UPDATE studio_requests SET status = ?, done_at = ?, done_by_name = ?, closed_note = ? WHERE id = ? AND status = 'open' RETURNING id",
        )
        .bind(status, at, by, note || null, id)
        .first<{ id: number }>();
      return Boolean(r);
    },
  };
}

// ---------------------------------------------------------------------------
// The handler behind /api/studio/requests/
// ---------------------------------------------------------------------------

export interface RequestsDeps {
  store: RequestStore | null;
  /** Same origin AND a Sanity project member, or null (src/lib/studio-auth.ts). */
  verify: (request: Request) => Promise<{ id: string; name?: string } | null>;
  sameOrigin: (request: Request) => boolean;
  /** Project members for the "assign to" list; empty when the members key is not set. */
  people?: () => Promise<Assignee[]>;
  now?: () => Date;
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });

const nameOf = (user: { id: string; name?: string }) => clean(user.name, 120) || 'Someone';

/**
 * GET  /api/studio/requests/            -> { configured, me, people, open, closed }
 * GET  /api/studio/requests/?count=1    -> { configured, count }
 * POST /api/studio/requests/ {kind, docId, ...}   -> { ok, id }
 * POST /api/studio/requests/ {id, status, note?}  -> { ok }
 * Every method: same origin and a signed-in member first. A missing binding or
 * table is 503 { configured: false }, which the tool shows as "not set up yet".
 */
export async function handleRequests(request: Request, deps: RequestsDeps): Promise<Response> {
  if (!deps.sameOrigin(request)) return json({ ok: false, error: 'Not allowed.' }, 403);
  const user = await deps.verify(request);
  if (!user)
    return json({ ok: false, error: 'Sign in to the Studio again, then try once more.' }, 401);
  if (request.method !== 'GET' && request.method !== 'POST')
    return json({ ok: false, error: 'Not allowed.' }, 405);
  const notSetUp = () =>
    json({ ok: false, configured: false, error: 'Requests are not set up yet.' }, 503);
  if (!deps.store) return notSetUp();

  const store = deps.store;
  try {
    if (!(await store.tables()).has('studio_requests')) return notSetUp();

    if (request.method === 'GET') {
      if (new URL(request.url).searchParams.get('count')) {
        return json({ ok: true, configured: true, count: await store.countOpen() });
      }
      const [open, closed, people] = await Promise.all([
        store.open(OPEN_LIMIT),
        store.closed(CLOSED_LIMIT),
        deps.people ? deps.people().catch(() => []) : Promise.resolve([]),
      ]);
      return json({
        ok: true,
        configured: true,
        me: { id: user.id, name: nameOf(user) },
        people,
        open: open.map(toItem),
        closed: closed.map(toItem),
      });
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return json({ ok: false, error: 'That did not come through. Try again.' }, 400);
    }
    const at = (deps.now ?? (() => new Date()))().toISOString();

    if (isClose(body)) {
      const v = validateClose(body);
      if (!v.ok) return json({ ok: false, error: v.error }, 400);
      const closed = await store.close(v.value.id, v.value.status, nameOf(user), v.value.note, at);
      if (!closed) return json({ ok: false, error: 'That request is already closed.' }, 409);
      return json({ ok: true });
    }

    const v = validateNew(body);
    if (!v.ok) return json({ ok: false, error: v.error }, 400);
    const value = { ...v.value };
    if (value.assignedToId && deps.people) {
      const list = await deps.people().catch(() => [] as Assignee[]);
      const match = list.find((p) => p.id === value.assignedToId);
      if (list.length && !match)
        return json({ ok: false, error: 'That person was not recognized.' }, 400);
      if (match) value.assignedToName = match.name;
    }
    const id = await store.insert(value, { id: user.id, name: nameOf(user) }, at);
    return json({ ok: true, id }, 201);
  } catch {
    return json({ ok: false, error: 'The requests database did not answer.' }, 502);
  }
}

// ---------------------------------------------------------------------------
// Small helpers the Studio uses
// ---------------------------------------------------------------------------

/** Requests for me: assigned to my id. */
export const isMine = (item: RequestItem, myId: string | undefined) =>
  Boolean(myId) && item.assignedToId === myId;

/** "Needs a publish" copy and so on, in one place so the tool and the tests agree. */
export function kindLabel(kind: RequestKind): string {
  return kind === 'publish' ? 'Asked to publish' : 'To do';
}

/** "just now", "3 hours ago", "2 days ago", then a date: how long ago a request was made. */
export function agoWords(iso: string, now: Date = new Date()): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return '';
  const mins = Math.floor((now.getTime() - then) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} minute${mins === 1 ? '' : 's'} ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  const days = Math.floor(hours / 24);
  if (days < 14) return `${days} day${days === 1 ? '' : 's'} ago`;
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' }).format(new Date(then));
}

/**
 * Has a publish request been met? True when the document was published after the
 * request was made and no newer draft is waiting (the draft is gone, or the
 * published copy is at least as new). Checked by the Requests tool on load and refresh.
 */
export function publishedSince(
  requestedAt: string,
  draftUpdatedAt: string | null,
  publishedUpdatedAt: string | null,
): boolean {
  if (!publishedUpdatedAt || publishedUpdatedAt < requestedAt) return false;
  return !draftUpdatedAt || draftUpdatedAt <= publishedUpdatedAt;
}
