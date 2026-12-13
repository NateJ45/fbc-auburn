// The Studio's Contacts, pure half (src/lib/church-contacts.ts): the email key, the upsert
// decision, stages and tags, the timeline, filters, the backfill plan, and the migration
// matching the DDL. Every name here is invented and every address is on example.com.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  backfillSql,
  buildTimeline,
  cleanTags,
  CONTACTS_DDL,
  filterContacts,
  isForward,
  linkable,
  normalizeEmail,
  parseTags,
  planBackfill,
  removalWords,
  stageAfterReply,
  stageCounts,
  tagsInUse,
  toContact,
  upsertPlan,
  type ContactItem,
  type ContactRow,
} from './church-contacts.ts';

const row = (over: Partial<ContactRow> = {}): ContactRow => ({
  id: 1,
  email: 'ruth.example@example.com',
  name: 'Ruth Example',
  phone: null,
  stage: 'new',
  tags: '[]',
  notes: null,
  assignee_id: null,
  assignee_name: null,
  created_at: '2026-12-01T10:00:00.000Z',
  updated_at: '2026-12-01T10:00:00.000Z',
  ...over,
});

describe('migration', () => {
  it('0007 carries CONTACTS_DDL verbatim', () => {
    const sql = readFileSync(
      new URL('../../migrations/0007_contacts.sql', import.meta.url),
      'utf8',
    );
    assert.ok(sql.includes(CONTACTS_DDL));
  });
});

describe('normalizeEmail', () => {
  it('trims and lowercases', () => {
    assert.equal(normalizeEmail('  Ruth.Example@Example.COM '), 'ruth.example@example.com');
  });
  it('refuses what is not an email', () => {
    for (const bad of ['', 'nope', 'a@b', 'two words@example.com', null, 42, undefined]) {
      assert.equal(normalizeEmail(bad), null);
    }
  });
});

describe('upsertPlan', () => {
  it('inserts an unknown email at stage New', () => {
    assert.deepEqual(upsertPlan({ email: 'New@Example.com', name: ' Sam  Sample ' }, null), {
      action: 'insert',
      email: 'new@example.com',
      name: 'Sam Sample',
      phone: null,
    });
  });
  it('skips a submission with no usable email', () => {
    assert.deepEqual(upsertPlan({ email: '' }, null), { action: 'skip' });
  });
  it('fills a missing name or phone but never overwrites one', () => {
    assert.deepEqual(upsertPlan({ email: 'x@example.com', name: 'Other' }, row()), {
      action: 'link',
      id: 1,
    });
    assert.deepEqual(
      upsertPlan({ email: 'x@example.com', name: 'Ruth', phone: '555-0100' }, row({ name: null })),
      {
        action: 'update',
        id: 1,
        name: 'Ruth',
        phone: '555-0100',
      },
    );
  });
});

describe('stages and tags', () => {
  it('a reply moves New to Contacted and nothing backwards', () => {
    assert.equal(stageAfterReply('new'), 'contacted');
    assert.equal(stageAfterReply('visited'), 'visited');
    assert.ok(isForward('new', 'visited'));
    assert.ok(!isForward('connected', 'new'));
  });
  it('cleans tags: lowercase, unique, short, capped', () => {
    assert.deepEqual(cleanTags([' Visitor', 'visitor', 'Choir ', '', 7]), ['visitor', 'choir']);
    assert.equal(cleanTags(Array.from({ length: 30 }, (_, i) => `t${i}`)).length, 12);
    assert.deepEqual(parseTags('not json'), []);
    assert.deepEqual(parseTags('["member"]'), ['member']);
  });
});

describe('linkable and planBackfill', () => {
  it('never links a prayer or private form, a pending subscriber or a row with no email', () => {
    assert.ok(!linkable({ source: 'form', id: 1, email: 'a@example.com', mode: 'prayer' }));
    assert.ok(!linkable({ source: 'form', id: 1, email: 'a@example.com', mode: 'private' }));
    assert.ok(
      !linkable({ source: 'subscriber', id: 1, email: 'a@example.com', status: 'pending' }),
    );
    assert.ok(!linkable({ source: 'contact', id: 1, email: '' }));
    assert.ok(linkable({ source: 'form', id: 1, email: 'a@example.com', mode: 'standard' }));
  });

  it('creates one contact per email, links every row, and is SQL-safe', () => {
    const plan = planBackfill(
      [
        { source: 'contact', id: 1, email: 'Ann.O@example.com', name: "Ann O'Neil" },
        { source: 'rsvp', id: 4, email: 'ann.o@example.com', name: 'Ann' },
        { source: 'form', id: 2, email: 'pray@example.com', name: null, mode: 'prayer' },
        { source: 'subscriber', id: 9, email: 'ruth.example@example.com', status: 'subscribed' },
      ],
      [{ id: 1, email: 'ruth.example@example.com', name: null }],
    );
    assert.deepEqual(plan.creates, [{ email: 'ann.o@example.com', name: "Ann O'Neil" }]);
    assert.equal(plan.links.length, 3);
    assert.equal(plan.skipped, 1);
    const sql = backfillSql(plan, '2026-12-13T00:00:00.000Z');
    assert.ok(sql[0].includes("'Ann O''Neil'"));
    assert.ok(
      sql.every((s) => s.includes('contact_id IS NULL') || s.startsWith('INSERT OR IGNORE')),
    );
  });
});

describe('buildTimeline', () => {
  it('lists everything newest first, with the newsletter state', () => {
    const t = buildTimeline({
      messages: [
        { id: 3, received_at: '2026-12-05T00:00:00Z', subject: 'Hello', message: 'Can I visit?' },
      ],
      forms: [
        {
          id: 8,
          received_at: '2026-12-02T00:00:00Z',
          form_title: 'Volunteer',
          answers: '[{"label":"Team","value":"Coffee"}]',
        },
      ],
      rsvps: [
        {
          id: 2,
          received_at: '2026-12-07T00:00:00Z',
          event_name: 'Advent supper',
          party_size: 3,
          status: 'waitlist',
        },
      ],
      subscriber: {
        status: 'unsubscribed',
        created_at: '2026-11-01T00:00:00Z',
        confirmed_at: '2026-11-01T01:00:00Z',
        unsubscribed_at: '2026-12-08T00:00:00Z',
      },
    });
    assert.deepEqual(
      t.map((e) => e.key),
      ['newsletter-left', 'rsvp-2', 'contact-3', 'form-8', 'newsletter-joined'],
    );
    assert.equal(t[1].detail, '3 people, on the waiting list');
    assert.equal(t[3].detail, 'Team: Coffee');
  });
});

describe('list helpers', () => {
  const list: ContactItem[] = [
    toContact(row({ id: 1, tags: '["visitor"]', stage: 'new' })),
    toContact(
      row({
        id: 2,
        email: 'sam@example.com',
        name: 'Sam Sample',
        tags: '["member","choir"]',
        stage: 'connected',
      }),
    ),
  ];
  it('searches every word across name, email, phone and tags', () => {
    assert.deepEqual(
      filterContacts(list, { query: 'sam choir' }).map((c) => c.id),
      [2],
    );
    assert.deepEqual(
      filterContacts(list, { stage: 'new' }).map((c) => c.id),
      [1],
    );
    assert.deepEqual(
      filterContacts(list, { tag: 'member' }).map((c) => c.id),
      [2],
    );
  });
  it('orders tags suggested-first and counts stages', () => {
    assert.deepEqual(tagsInUse(list), ['visitor', 'member', 'choir']);
    assert.equal(stageCounts(list).connected, 1);
  });
  it('names what Remove deletes', () => {
    assert.equal(
      removalWords({ messages: 2, forms: 0, rsvps: 1, newsletter: true }),
      'their contact card, 2 messages, 1 RSVP and their newsletter subscription',
    );
    assert.equal(
      removalWords({ messages: 0, forms: 0, rsvps: 0, newsletter: false }),
      'their contact card',
    );
  });
});
