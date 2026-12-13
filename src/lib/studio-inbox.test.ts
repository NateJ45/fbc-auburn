// The Studio's Inbox and Contacts against real SQLite (node:sqlite through mail-sqlite.ts),
// with every migration applied in order: guard order, linking by email, the prayer rule,
// status, assignee and notes, mailto replies, views and keys, and removing a person.
// Every name here is invented and every address is on example.com.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { sqliteD1 } from './mail-sqlite.ts';
import {
  afterRemoval,
  filterInbox,
  handleInbox,
  kindCounts,
  replyMailto,
  stepKey,
  validateChange,
  viewCounts,
  type InboxItem,
} from './studio-inbox.ts';
import { handleContacts, linkUnlinked, upsertContact } from './studio-contacts.ts';

const dir = new URL('../../migrations/', import.meta.url);
const ALL_MIGRATIONS = readdirSync(dir)
  .filter((f) => f.endsWith('.sql'))
  .sort()
  .map((f) => readFileSync(new URL(f, dir), 'utf8'))
  .join('\n');

const AT = '2026-12-13T12:00:00.000Z';
const ME = { id: 'pMe', name: 'Pat Pastor' };

function seeded() {
  const db = sqliteD1(ALL_MIGRATIONS);
  db.raw.exec(`
    INSERT INTO contact_submissions (received_at, name, email, subject, message, notified)
      VALUES ('2026-12-10T09:00:00Z', 'Ruth Example', 'Ruth.Example@Example.com', 'Visiting Sunday', 'Is there parking?' || char(10) || 'Thanks!', 1);
    INSERT INTO form_submissions (received_at, form_id, form_title, recipient, mode, name, email, answers, notified)
      VALUES ('2026-12-11T09:00:00Z', 'f1', 'Volunteer sign-up', 'office', 'standard', 'Ruth', 'ruth.example@example.com', '[{"label":"Team","value":"Coffee"}]', 1);
    INSERT INTO form_submissions (received_at, form_id, form_title, recipient, mode, name, email, answers, notified)
      VALUES ('2026-12-12T09:00:00Z', 'f2', 'Prayer requests', 'pastor', 'prayer', 'Secret Name', 'secret@example.com', '[{"label":"Request","value":"private words"}]', 1);
    INSERT INTO rsvps (event_key, event_name, received_at, name, email, party_size, status)
      VALUES ('advent', 'Advent supper', '2026-12-09T09:00:00Z', 'Sam Sample', 'sam@example.com', 2, 'going');
    INSERT INTO subscribers (email, status, created_at, confirmed_at) VALUES ('ruth.example@example.com', 'subscribed', '2026-11-01T00:00:00Z', '2026-11-01T00:10:00Z');
    INSERT INTO subscribers (email, status, created_at) VALUES ('pending@example.com', 'pending', '2026-11-01T00:00:00Z');
    INSERT INTO studio_requests (kind, doc_id, doc_type, doc_title, note, asked_by_id, asked_by_name, created_at)
      VALUES ('todo', 'page-1', 'page', 'Youth page', 'New photo please', 'pHelp', 'Helper Hal', '2026-12-08T09:00:00Z');
  `);
  return db;
}

const deps = (db: ReturnType<typeof seeded> | null, user: typeof ME | null = ME) => ({
  db,
  sameOrigin: () => true,
  verify: async () => user,
  people: async () => [ME, { id: 'pTwo', name: 'Deacon Dee' }],
  now: () => new Date(AT),
});

const get = (path: string) => new Request(`https://site.example.com${path}`);
const post = (path: string, body: unknown) =>
  new Request(`https://site.example.com${path}`, { method: 'POST', body: JSON.stringify(body) });

describe('guards', () => {
  it('checks origin, then the session, before the database', async () => {
    const db = seeded();
    assert.equal(
      (await handleInbox(get('/api/studio/inbox/'), { ...deps(db), sameOrigin: () => false }))
        .status,
      403,
    );
    assert.equal((await handleInbox(get('/api/studio/inbox/'), deps(db, null))).status, 401);
    assert.equal((await handleContacts(get('/api/studio/contacts/'), deps(db, null))).status, 401);
  });
  it('says "not set up" with no database or before migration 0007', async () => {
    assert.equal((await handleInbox(get('/api/studio/inbox/'), deps(null))).status, 503);
    const old = sqliteD1('CREATE TABLE contact_submissions (id INTEGER);');
    const r = await handleContacts(get('/api/studio/contacts/'), {
      ...deps(null),
      db: old as never,
    });
    assert.equal(r.status, 503);
  });
});

describe('the Inbox', () => {
  it('lists every kind, links by email, and never shows a prayer request', async () => {
    const db = seeded();
    const body = (await (await handleInbox(get('/api/studio/inbox/'), deps(db))).json()) as {
      items: InboxItem[];
      events: { key: string; going: number }[];
    };
    const kinds = body.items.map((i) => i.kind).sort();
    assert.deepEqual(kinds, ['form', 'message', 'prayer', 'rsvp', 'task']);
    const prayer = body.items.find((i) => i.kind === 'prayer')!;
    const text = JSON.stringify(prayer);
    assert.ok(
      !text.includes('Secret') && !text.includes('secret@') && !text.includes('private words'),
    );
    assert.equal(prayer.contactId, null);
    const msg = body.items.find((i) => i.kind === 'message')!;
    const form = body.items.find((i) => i.kind === 'form')!;
    assert.ok(msg.contactId && msg.contactId === form.contactId, 'same person, one contact');
    assert.equal(body.events[0].going, 2);
    // The prayer row stays unlinked in the database itself.
    const p = db.raw
      .prepare("SELECT contact_id FROM form_submissions WHERE mode = 'prayer'")
      .get() as { contact_id: number | null };
    assert.equal(p.contact_id, null);
    const pending = db.raw
      .prepare("SELECT contact_id FROM subscribers WHERE status = 'pending'")
      .get() as { contact_id: number | null };
    assert.equal(pending.contact_id, null);
  });

  it('counts New items', async () => {
    const r = (await (
      await handleInbox(get('/api/studio/inbox/?count=1'), deps(seeded()))
    ).json()) as { count: number };
    assert.equal(r.count, 5);
  });

  it('sets status, assignee and a note, mirrored where it must be', async () => {
    const db = seeded();
    let r = await handleInbox(
      post('/api/studio/inbox/', { key: 'contact-1', status: 'done', note: 'Called back' }),
      deps(db),
    );
    assert.equal(r.status, 200);
    const legacy = db.raw
      .prepare("SELECT status FROM message_status WHERE source = 'contact' AND message_id = 1")
      .get() as { status: string };
    assert.equal(legacy.status, 'replied');
    r = await handleInbox(
      post('/api/studio/inbox/', { key: 'request-1', status: 'done', assigneeId: 'pTwo' }),
      deps(db),
    );
    assert.equal(r.status, 200);
    const req = db.raw
      .prepare('SELECT status, assigned_to_name, done_by_name FROM studio_requests WHERE id = 1')
      .get() as Record<string, string>;
    assert.deepEqual(
      { ...req },
      { status: 'done', assigned_to_name: 'Deacon Dee', done_by_name: 'Pat Pastor' },
    );
    const list = (await (await handleInbox(get('/api/studio/inbox/'), deps(db))).json()) as {
      items: InboxItem[];
    };
    const msg = list.items.find((i) => i.key === 'contact-1')!;
    assert.equal(msg.status, 'done');
    assert.equal(msg.note, 'Called back');
    assert.equal(
      (
        await handleInbox(
          post('/api/studio/inbox/', { key: 'rsvp-1', assigneeId: 'stranger' }),
          deps(db),
        )
      ).status,
      400,
    );
    assert.equal(
      (await handleInbox(post('/api/studio/inbox/', { key: 'rsvp-99', status: 'done' }), deps(db)))
        .status,
      404,
    );
  });

  it('a reply moves the item to In progress and a New contact to Contacted', async () => {
    const db = seeded();
    await handleInbox(get('/api/studio/inbox/'), deps(db));
    const r = (await (
      await handleInbox(post('/api/studio/inbox/', { key: 'rsvp-1', replied: true }), deps(db))
    ).json()) as { item: InboxItem };
    assert.equal(r.item.status, 'in-progress');
    const c = db.raw
      .prepare("SELECT stage FROM contacts WHERE email = 'sam@example.com'")
      .get() as { stage: string };
    assert.equal(c.stage, 'contacted');
  });

  it('validates a change', () => {
    assert.equal(validateChange({ key: 'bogus-1', status: 'done' }).ok, false);
    assert.equal(validateChange({ key: 'form-1', status: 'archived' }).ok, false);
    assert.equal(validateChange({ key: 'form-1' }).ok, false);
  });
});

describe('views, keys and replies', () => {
  const item = (key: string, over: Partial<InboxItem>): InboxItem => ({
    key,
    source: 'contact',
    id: 1,
    kind: 'message',
    title: 'Hello',
    from: 'Ruth Example',
    email: 'ruth.example@example.com',
    preview: '',
    body: 'Line one\nLine two',
    receivedAt: '2026-12-10T09:00:00Z',
    status: 'new',
    assignee: null,
    note: '',
    contactId: 1,
    emailed: true,
    ...over,
  });
  const items = [
    item('contact-1', {}),
    item('contact-2', { receivedAt: '2026-12-12T00:00:00Z', assignee: ME, status: 'in-progress' }),
    item('rsvp-3', { kind: 'rsvp', status: 'done', receivedAt: '2026-12-11T00:00:00Z' }),
  ];
  it('filters by view and kind, newest first', () => {
    assert.deepEqual(
      filterInbox(items, { view: 'all', kind: 'all' }).map((i) => i.key),
      ['contact-2', 'rsvp-3', 'contact-1'],
    );
    assert.deepEqual(
      filterInbox(items, { view: 'mine', kind: 'all', meId: 'pMe' }).map((i) => i.key),
      ['contact-2'],
    );
    assert.deepEqual(
      filterInbox(items, { view: 'done', kind: 'rsvp' }).map((i) => i.key),
      ['rsvp-3'],
    );
    assert.deepEqual(viewCounts(items, 'all', 'pMe'), { new: 1, mine: 1, done: 1, all: 3 });
    assert.equal(kindCounts(items).message, 1);
  });
  it('j/k stay at the ends; done picks the next row', () => {
    const list = filterInbox(items, { view: 'all', kind: 'all' });
    assert.equal(stepKey(list, null, 1), 'contact-2');
    assert.equal(stepKey(list, 'contact-1', 1), 'contact-1');
    assert.equal(stepKey(list, 'contact-2', -1), 'contact-2');
    assert.equal(afterRemoval(list, 'rsvp-3'), 'contact-1');
    assert.equal(afterRemoval(list, 'contact-1'), 'rsvp-3');
    assert.equal(stepKey([], null, 1), null);
  });
  it('builds a mailto with the subject and their words quoted, never for a prayer request', () => {
    const url = replyMailto(items[0])!;
    assert.ok(url.startsWith('mailto:ruth.example%40example.com?subject=Re%3A%20Hello'));
    assert.ok(decodeURIComponent(url).includes('> Line one\n> Line two'));
    assert.equal(replyMailto(item('form-9', { kind: 'prayer' })), null);
    assert.equal(replyMailto(item('contact-9', { email: null })), null);
  });
});

describe('Contacts', () => {
  it('upserts by email without overwriting what the team typed', async () => {
    const db = seeded();
    const id = await upsertContact(db, { email: 'NEW@example.com', name: 'Nora New' }, AT);
    db.raw.exec(`UPDATE contacts SET name = 'Nora N.', stage = 'visited' WHERE id = ${id}`);
    assert.equal(
      await upsertContact(db, { email: 'new@example.com', name: 'Someone Else' }, AT),
      id,
    );
    const c = db.raw.prepare('SELECT name, stage FROM contacts WHERE id = ?').get(id!) as Record<
      string,
      string
    >;
    assert.deepEqual({ ...c }, { name: 'Nora N.', stage: 'visited' });
    assert.equal(await upsertContact(db, { email: 'nope' }, AT), null);
  });

  it('linking is idempotent', async () => {
    const db = seeded();
    const first = await linkUnlinked(db, AT);
    assert.equal(first, 4);
    assert.equal(await linkUnlinked(db, AT), 0);
    const n = db.raw.prepare('SELECT COUNT(*) AS n FROM contacts').get() as { n: number };
    assert.equal(n.n, 2);
  });

  it('lists, opens a card with its timeline, and saves stage, tags, notes and assignee', async () => {
    const db = seeded();
    const list = (await (await handleContacts(get('/api/studio/contacts/'), deps(db))).json()) as {
      contacts: { id: number; email: string; items: number; newsletter: string | null }[];
    };
    const ruth = list.contacts.find((c) => c.email === 'ruth.example@example.com')!;
    assert.equal(ruth.items, 2);
    assert.equal(ruth.newsletter, 'subscribed');
    const ok = await handleContacts(
      post('/api/studio/contacts/', {
        id: ruth.id,
        stage: 'visited',
        tags: ['Visitor', 'choir'],
        notes: 'Met at the door',
        assigneeId: 'pTwo',
      }),
      deps(db),
    );
    assert.equal(ok.status, 200);
    const card = (await (
      await handleContacts(get(`/api/studio/contacts/?id=${ruth.id}`), deps(db))
    ).json()) as {
      contact: { stage: string; tags: string[]; notes: string; assignee: { name: string } };
      timeline: { kind: string }[];
      counts: { messages: number; forms: number; newsletter: boolean };
    };
    assert.equal(card.contact.stage, 'visited');
    assert.deepEqual(card.contact.tags, ['visitor', 'choir']);
    assert.equal(card.contact.assignee.name, 'Deacon Dee');
    assert.deepEqual(
      card.timeline.map((t) => t.kind),
      ['form', 'message', 'newsletter'],
    );
    assert.deepEqual(card.counts, { messages: 1, forms: 1, rsvps: 0, newsletter: true });
    assert.equal(
      (await handleContacts(post('/api/studio/contacts/', { id: ruth.id, stage: 'vip' }), deps(db)))
        .status,
      400,
    );
  });

  it('Remove deletes the card and its linked rows, and logs no personal data', async () => {
    const db = seeded();
    await linkUnlinked(db, AT);
    await handleInbox(
      post('/api/studio/inbox/', { key: 'contact-1', note: 'Private note' }),
      deps(db),
    );
    const id = (
      db.raw.prepare("SELECT id FROM contacts WHERE email = 'ruth.example@example.com'").get() as {
        id: number;
      }
    ).id;
    const lines: string[] = [];
    const r = await handleContacts(post('/api/studio/contacts/', { id, remove: true }), {
      ...deps(db),
      log: (l: string) => lines.push(l),
    });
    assert.equal(r.status, 200);
    const left = (sql: string) => (db.raw.prepare(sql).get() as { n: number }).n;
    assert.equal(left('SELECT COUNT(*) AS n FROM contact_submissions'), 0);
    assert.equal(left("SELECT COUNT(*) AS n FROM form_submissions WHERE mode = 'standard'"), 0);
    assert.equal(
      left("SELECT COUNT(*) AS n FROM form_submissions WHERE mode = 'prayer'"),
      1,
      'prayer request untouched',
    );
    assert.equal(
      left("SELECT COUNT(*) AS n FROM subscribers WHERE email = 'ruth.example@example.com'"),
      0,
    );
    assert.equal(left('SELECT COUNT(*) AS n FROM inbox_state'), 0);
    assert.equal(left('SELECT COUNT(*) AS n FROM contacts'), 1);
    assert.ok(lines.length === 1 && !/ruth|example\.com/i.test(lines[0]));
    assert.equal(
      (await handleContacts(post('/api/studio/contacts/', { id, remove: true }), deps(db))).status,
      404,
    );
  });
});
