// The Requests tool (src/lib/studio-requests.ts): endpoint guard order, validation,
// the asker coming from the session, closing once, and the migration matching the DDL.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import {
  handleRequests,
  agoWords,
  isMine,
  publishedSince,
  publishedId,
  REQUESTS_DDL,
  toItem,
  validateClose,
  validateNew,
  type NewRequest,
  type RequestRow,
  type RequestStore,
} from './studio-requests.ts';

function fakeStore(tables = ['studio_requests']) {
  const rows: RequestRow[] = [];
  let next = 1;
  const store: RequestStore = {
    tables: async () => new Set(tables),
    open: async () => rows.filter((r) => r.status === 'open'),
    closed: async () => rows.filter((r) => r.status !== 'open'),
    countOpen: async () => rows.filter((r) => r.status === 'open').length,
    insert: async (v: NewRequest, by, at) => {
      rows.push({
        id: next,
        kind: v.kind,
        doc_id: v.docId,
        doc_type: v.docType,
        doc_title: v.docTitle,
        note: v.note,
        asked_by_id: by.id,
        asked_by_name: by.name,
        assigned_to_id: v.assignedToId,
        assigned_to_name: v.assignedToName,
        status: 'open',
        created_at: at,
        done_at: null,
        done_by_name: null,
        closed_note: null,
      });
      return next++;
    },
    close: async (id, status, by, note, at) => {
      const r = rows.find((x) => x.id === id && x.status === 'open');
      if (!r) return false;
      Object.assign(r, { status, done_by_name: by, closed_note: note || null, done_at: at });
      return true;
    },
  };
  return { store, rows };
}

const post = (body: unknown) =>
  new Request('https://site.test/api/studio/requests/', {
    method: 'POST',
    headers: { Origin: 'https://site.test' },
    body: JSON.stringify(body),
  });
const get = (qs = '') =>
  new Request(`https://site.test/api/studio/requests/${qs}`, {
    headers: { Origin: 'https://site.test' },
  });

const deps = (
  store: RequestStore | null,
  over: Partial<Parameters<typeof handleRequests>[1]> = {},
) => ({
  store,
  sameOrigin: () => true,
  verify: async () => ({ id: 'pAsker', name: 'Jacob Smith' }),
  now: () => new Date('2026-12-12T10:00:00Z'),
  ...over,
});

const todo = {
  kind: 'todo',
  docId: 'drafts.abc123',
  docType: 'page',
  docTitle: 'About',
  note: 'Fix the photo',
};

describe('validation', () => {
  it('needs a note for a to-do but not for a publish request', () => {
    assert.equal(validateNew({ ...todo, note: '  ' }).ok, false);
    assert.equal(validateNew({ ...todo, kind: 'publish', note: '' }).ok, true);
  });
  it('names the published document', () => {
    const v = validateNew(todo);
    assert.ok(v.ok && v.value.docId === 'abc123');
    assert.equal(publishedId('drafts.x'), 'x');
  });
  it('rejects odd ids, kinds and types', () => {
    assert.equal(validateNew({ ...todo, docId: 'a b/c' }).ok, false);
    assert.equal(validateNew({ ...todo, kind: 'comment' }).ok, false);
    assert.equal(validateNew({ ...todo, docType: '1; DROP' }).ok, false);
    assert.equal(validateNew(null).ok, false);
  });
  it('caps the note and keeps only a to-do assignee', () => {
    const v = validateNew({
      ...todo,
      note: 'x'.repeat(5000),
      assignedToId: 'p1',
      assignedToName: 'Sam',
    });
    assert.ok(v.ok && v.value.note.length === 1000 && v.value.assignedToId === 'p1');
    const p = validateNew({ ...todo, kind: 'publish', assignedToId: 'p1' });
    assert.ok(p.ok && p.value.assignedToId === null);
  });
  it('close needs a numeric id and done or declined', () => {
    assert.equal(validateClose({ id: 'x', status: 'done' }).ok, false);
    assert.equal(validateClose({ id: 3, status: 'open' }).ok, false);
    assert.deepEqual(validateClose({ id: '3', status: 'declined', note: ' no ' }), {
      ok: true,
      value: { id: 3, status: 'declined', note: 'no' },
    });
  });
});

describe('the endpoint', () => {
  it('checks origin, then the session, before touching the store', async () => {
    let touched = false;
    const { store } = fakeStore();
    const spy = { ...store, tables: async () => ((touched = true), new Set(['studio_requests'])) };
    assert.equal((await handleRequests(get(), deps(spy, { sameOrigin: () => false }))).status, 403);
    assert.equal(
      (await handleRequests(get(), deps(spy, { verify: async () => null }))).status,
      401,
    );
    assert.equal(touched, false);
  });
  it('answers 503 configured:false without a binding or table', async () => {
    for (const store of [null, fakeStore([]).store]) {
      const res = await handleRequests(get(), deps(store));
      assert.equal(res.status, 503);
      assert.equal(((await res.json()) as { configured: boolean }).configured, false);
    }
  });
  it('takes the asker from the session, not the body', async () => {
    const { store, rows } = fakeStore();
    const res = await handleRequests(
      post({ ...todo, askedById: 'evil', askedByName: 'Mallory' }),
      deps(store),
    );
    assert.equal(res.status, 201);
    assert.equal(rows[0].asked_by_id, 'pAsker');
    assert.equal(rows[0].asked_by_name, 'Jacob Smith');
    assert.equal(rows[0].created_at, '2026-12-12T10:00:00.000Z');
  });
  it('uses the member list for the assignee name and refuses strangers', async () => {
    const { store, rows } = fakeStore();
    const people = async () => [{ id: 'p2', name: 'Sam Rivera' }];
    const ok = await handleRequests(
      post({ ...todo, assignedToId: 'p2', assignedToName: 'x' }),
      deps(store, { people }),
    );
    assert.equal(ok.status, 201);
    assert.equal(rows[0].assigned_to_name, 'Sam Rivera');
    const bad = await handleRequests(
      post({ ...todo, assignedToId: 'p9' }),
      deps(store, { people }),
    );
    assert.equal(bad.status, 400);
  });
  it('lists open and closed, and counts', async () => {
    const { store } = fakeStore();
    await handleRequests(post(todo), deps(store));
    await handleRequests(post({ ...todo, kind: 'publish' }), deps(store));
    await handleRequests(post({ id: 1, status: 'done' }), deps(store));
    const list = (await (await handleRequests(get(), deps(store))).json()) as {
      open: unknown[];
      closed: Array<{ status: string; doneByName: string }>;
      me: { id: string };
    };
    assert.equal(list.open.length, 1);
    assert.equal(list.closed[0].status, 'done');
    assert.equal(list.closed[0].doneByName, 'Jacob Smith');
    assert.equal(list.me.id, 'pAsker');
    const count = (await (await handleRequests(get('?count=1'), deps(store))).json()) as {
      count: number;
    };
    assert.equal(count.count, 1);
  });
  it('closes a request only once', async () => {
    const { store } = fakeStore();
    await handleRequests(post(todo), deps(store));
    assert.equal(
      (await handleRequests(post({ id: 1, status: 'declined', note: 'later' }), deps(store)))
        .status,
      200,
    );
    assert.equal((await handleRequests(post({ id: 1, status: 'done' }), deps(store))).status, 409);
  });
  it('rejects other methods', async () => {
    const res = await handleRequests(
      new Request('https://site.test/api/studio/requests/', {
        method: 'DELETE',
        headers: { Origin: 'https://site.test' },
      }),
      deps(fakeStore().store),
    );
    assert.equal(res.status, 405);
  });
});

describe('helpers', () => {
  it('maps a row and finds mine', () => {
    const item = toItem({
      id: 1,
      kind: 'publish',
      doc_id: 'a',
      doc_type: 'page',
      doc_title: 'T',
      note: '',
      asked_by_id: 'p1',
      asked_by_name: 'A',
      assigned_to_id: 'p2',
      assigned_to_name: 'B',
      status: 'weird',
      created_at: 'x',
      done_at: null,
      done_by_name: null,
      closed_note: null,
    });
    assert.equal(item.kind, 'publish');
    assert.equal(item.status, 'open');
    assert.equal(isMine(item, 'p2'), true);
    assert.equal(isMine(item, undefined), false);
  });
});

describe('agoWords', () => {
  it('speaks in plain units', () => {
    const now = new Date('2026-12-12T12:00:00Z');
    assert.equal(agoWords('2026-12-12T11:59:40Z', now), 'just now');
    assert.equal(agoWords('2026-12-12T11:59:00Z', now), '1 minute ago');
    assert.equal(agoWords('2026-12-12T09:00:00Z', now), '3 hours ago');
    assert.equal(agoWords('2026-12-10T12:00:00Z', now), '2 days ago');
    assert.equal(agoWords('nope', now), '');
  });
});

describe('publishedSince', () => {
  const asked = '2026-12-12T10:00:00Z';
  it('is met once published after the request with no newer draft', () => {
    assert.equal(publishedSince(asked, null, '2026-12-12T11:00:00Z'), true);
    assert.equal(publishedSince(asked, '2026-12-12T11:00:00Z', '2026-12-12T11:00:00Z'), true);
  });
  it('is not met while a draft is newer, or nothing was published since', () => {
    assert.equal(publishedSince(asked, '2026-12-12T12:00:00Z', '2026-12-12T11:00:00Z'), false);
    assert.equal(publishedSince(asked, '2026-12-12T09:00:00Z', '2026-12-12T09:30:00Z'), false);
    assert.equal(publishedSince(asked, '2026-12-12T09:00:00Z', null), false);
  });
});

describe('the migration matches the DDL', () => {
  it('migrations/*_requests.sql carries REQUESTS_DDL', () => {
    const file = readdirSync('migrations').find((f) => f.endsWith('_requests.sql'));
    assert.ok(file, 'a *_requests.sql migration exists');
    const sql = readFileSync(`migrations/${file}`, 'utf8').replace(/\r\n/g, '\n');
    assert.ok(sql.includes(REQUESTS_DDL), `${file} must contain REQUESTS_DDL verbatim`);
  });
});
