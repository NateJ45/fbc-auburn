// The serving rota against real SQLite (node:sqlite through mail-sqlite.ts), with every
// migration applied in order: the 0008 -> 0009 rebuild (with rows and empty), the route's
// guards, services, jobs that need two people, volunteers (skills, away dates, pause, take
// off), assigning with stale-write checks, copy-from, reminders (sent once, even run twice;
// paused and away people skipped and counted), the daily cron's date, the public Accept /
// Can't make it page, the Inbox's Rota items, the contact card, the bell and the printed
// month. Every name here is invented and every address is on example.com. No email is
// sent: the mailer is a fake that records what it was given.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { sqliteD1 } from './mail-sqlite.ts';
import type { Mailer, MailMessage } from './mail-send.ts';
import { cronDate, handleRota, sendReminders } from './studio-rota.ts';
import { handleRotaRespond } from './rota-respond.ts';
import { readRotaToken, rotaToken, DEFAULT_SETTINGS } from './church-rota.ts';
import { handleInbox } from './studio-inbox.ts';
import { handleContacts } from './studio-contacts.ts';
import { buildNotifications } from './studio-notifications.ts';

const dir = new URL('../../migrations/', import.meta.url);
const migrations = (pred: (f: string) => boolean) =>
  readdirSync(dir)
    .filter((f) => f.endsWith('.sql') && pred(f))
    .sort()
    .map((f) => readFileSync(new URL(f, dir), 'utf8'))
    .join('\n');
const ALL_MIGRATIONS = migrations(() => true);
const MIGRATION_0009 = migrations((f) => f.startsWith('0009'));

const SECRET = 's'.repeat(40);
// Monday 14 December 2026, mid-morning in Ohio. The next Sunday is the 20th.
const NOW = new Date('2026-12-14T15:00:00Z');
const SUN = '2026-12-20';
const WED = '2026-12-16';
const ME = { id: 'pMe', name: 'Pat Pastor' };

const CONTACTS = `
  INSERT INTO contacts (email, name, stage, tags, created_at, updated_at) VALUES
    ('ann@example.com', 'Ann Example', 'connected', '["volunteer"]', '2026-11-01T00:00:00Z', '2026-11-01T00:00:00Z'),
    ('bo@example.com', 'Bo Sample', 'new', '[]', '2026-11-02T00:00:00Z', '2026-11-02T00:00:00Z'),
    ('cy@example.com', 'Cy Placeholder', 'new', '["volunteer"]', '2026-11-03T00:00:00Z', '2026-11-03T00:00:00Z');`;

function seeded() {
  const db = sqliteD1(ALL_MIGRATIONS);
  db.raw.exec(CONTACTS);
  return db;
}
type Db = ReturnType<typeof seeded>;

function fakeMailer(fail = false): Mailer & { sent: MailMessage[] } {
  const sent: MailMessage[] = [];
  return {
    provider: 'resend',
    from: 'church@example.com',
    sent,
    send: async (m) => {
      if (fail) return { ok: false, error: 'nope' };
      sent.push(m);
      return { ok: true };
    },
    sendMany: async (ms) => ms.map(() => ({ ok: true })),
  };
}

const logs: string[] = [];
const reminderSettings = (mailer: Mailer) => ({
  mailer,
  secret: SECRET,
  origin: 'https://site.example.com',
  replyTo: 'office@example.com',
  siteName: 'Example Church',
  log: (l: string) => logs.push(l),
});
const deps = (db: Db | null, mailer: Mailer | null = null, user: typeof ME | null = ME) => ({
  db,
  sameOrigin: () => true,
  verify: async () => user,
  reminders: () => (mailer ? reminderSettings(mailer) : null),
  siteName: 'Example Church',
  now: () => NOW,
  log: (l: string) => logs.push(l),
});

const get = (path: string) => new Request(`https://site.example.com${path}`);
const post = (body: unknown) =>
  new Request('https://site.example.com/api/studio/rota/', {
    method: 'POST',
    body: JSON.stringify(body),
  });
const call = async (db: Db, body: unknown, mailer: Mailer | null = null) =>
  (await handleRota(post(body), deps(db, mailer))).json() as Promise<Record<string, unknown>>;
const slotRow = (db: Db, roleId: number, date = SUN, serviceId = 1, position = 1) =>
  db.raw
    .prepare(
      'SELECT * FROM rota_slots WHERE service_date = ? AND service_id = ? AND role_id = ? AND position = ?',
    )
    .get(date, serviceId, roleId, position) as Record<string, unknown> | undefined;
/** The updated_at the tool would send for a position (null when it has no row yet). */
const expectOf = (db: Db, roleId: number, date = SUN, serviceId = 1, position = 1) =>
  (slotRow(db, roleId, date, serviceId, position)?.updated_at as string | undefined) ?? null;
const assign = (
  db: Db,
  roleId: number,
  contactId: number,
  date = SUN,
  serviceId = 1,
  position = 1,
) =>
  call(db, {
    action: 'assign',
    date,
    serviceId,
    roleId,
    position,
    contactId,
    expect: expectOf(db, roleId, date, serviceId, position),
  });
const setStatus = (
  db: Db,
  roleId: number,
  status: string,
  date = SUN,
  serviceId = 1,
  position = 1,
) =>
  call(db, {
    action: 'status',
    date,
    serviceId,
    roleId,
    position,
    status,
    expect: expectOf(db, roleId, date, serviceId, position),
  });

describe('migration 0009', () => {
  it('rebuilds rota_slots keeping every row and id, on Sunday worship, position 1, with indexes', () => {
    const db = sqliteD1(migrations((f) => f < '0009'));
    db.raw.exec(CONTACTS);
    db.raw.exec(`
      INSERT INTO rota_slots (id, service_date, role_id, contact_id, status, token_nonce, reminded_at, updated_at) VALUES
        (5, '2026-12-20', 1, 1, 'accepted', 'aaaa1111', '2026-12-17T14:00:00Z', '2026-12-10T00:00:00Z'),
        (9, '2026-12-20', 2, 2, 'declined', 'bbbb2222', NULL, '2026-12-11T00:00:00Z');
      INSERT INTO inbox_state (source, item_id, status, updated_at) VALUES ('rota', 9, 'in-progress', '2026-12-12T00:00:00Z');`);
    db.raw.exec(MIGRATION_0009);
    const rows = db.raw.prepare('SELECT * FROM rota_slots ORDER BY id').all() as Record<
      string,
      unknown
    >[];
    assert.equal(rows.length, 2);
    assert.deepEqual(
      rows.map((r) => [
        r.id,
        r.service_id,
        r.position,
        r.contact_id,
        r.status,
        r.token_nonce,
        r.reminded_at,
      ]),
      [
        [5, 1, 1, 1, 'accepted', 'aaaa1111', '2026-12-17T14:00:00Z'],
        [9, 1, 1, 2, 'declined', 'bbbb2222', null],
      ],
    );
    const idx = (
      db.raw
        .prepare("SELECT name FROM sqlite_master WHERE type = 'index' AND tbl_name = 'rota_slots'")
        .all() as { name: string }[]
    ).map((r) => r.name);
    for (const name of ['rota_slots_contact', 'rota_slots_status', 'rota_slots_service'])
      assert.ok(idx.includes(name), name);
    // New rows carry on after the kept ids, and the new UNIQUE allows a second greeter.
    db.raw.exec(
      `INSERT INTO rota_slots (service_date, service_id, role_id, position, updated_at) VALUES ('2026-12-20', 1, 1, 2, 'x')`,
    );
    assert.equal(
      (db.raw.prepare('SELECT MAX(id) AS m FROM rota_slots').get() as { m: number }).m,
      10,
    );
    assert.throws(() =>
      db.raw.exec(
        `INSERT INTO rota_slots (service_date, service_id, role_id, position, updated_at) VALUES ('2026-12-20', 1, 1, 2, 'x')`,
      ),
    );
    const svc = db.raw.prepare('SELECT * FROM rota_services').all() as Record<string, unknown>[];
    assert.deepEqual(
      svc.map((s) => [s.id, s.name, s.weekday, s.time]),
      [[1, 'Sunday worship', 0, '11:00']],
    );
    assert.equal(
      (db.raw.prepare('SELECT needed FROM rota_roles WHERE id = 1').get() as { needed: number })
        .needed,
      1,
    );
  });

  it('is safe on an empty table', () => {
    const db = sqliteD1(migrations((f) => f < '0009'));
    db.raw.exec(MIGRATION_0009);
    assert.equal(
      (db.raw.prepare('SELECT COUNT(*) AS n FROM rota_slots').get() as { n: number }).n,
      0,
    );
  });
});

describe('the Studio route', () => {
  it('checks origin and session before the database, and says when it is not set up', async () => {
    const db = seeded();
    assert.equal(
      (await handleRota(get('/api/studio/rota/'), { ...deps(db), sameOrigin: () => false })).status,
      403,
    );
    assert.equal((await handleRota(get('/api/studio/rota/'), deps(db, null, null))).status, 401);
    assert.equal((await handleRota(get('/api/studio/rota/'), deps(null))).status, 503);
    // 0008 without 0009 is "not set up yet" too.
    const only8 = sqliteD1(migrations((f) => f < '0009'));
    assert.equal((await handleRota(get('/api/studio/rota/'), deps(only8 as Db))).status, 503);
  });

  it('returns the services, jobs, people and settings for four weeks from today', async () => {
    const db = seeded();
    const r = (await (await handleRota(get('/api/studio/rota/?weeks=4'), deps(db))).json()) as {
      from: string;
      to: string;
      today: string;
      services: { name: string }[];
      roles: { name: string; needed: number }[];
      people: { name: string; volunteer: boolean }[];
      settings: typeof DEFAULT_SETTINGS;
      mail: { on: boolean };
    };
    assert.equal(r.from, '2026-12-14');
    assert.equal(r.to, '2027-01-10');
    assert.deepEqual(
      r.services.map((s) => s.name),
      ['Sunday worship'],
    );
    assert.deepEqual(
      r.roles.map((x) => x.name),
      ['Greeter', 'Sound', 'Slides', 'Nursery', 'Coffee', 'Reader'],
    );
    assert.ok(r.roles.every((x) => x.needed === 1));
    assert.deepEqual(
      r.people.map((p) => p.name),
      ['Ann Example', 'Cy Placeholder', 'Bo Sample'],
    );
    assert.deepEqual(r.settings, DEFAULT_SETTINGS);
    assert.equal(r.mail.on, false);
  });
});

describe('services', () => {
  it('adds a weekly and a one-off service, renames, retimes, pauses, removes', async () => {
    const db = seeded();
    const wed = (await call(db, {
      action: 'service-add',
      name: 'Wednesday Bible study',
      kind: 'weekly',
      weekday: 3,
      time: '18:00',
    })) as {
      services: { id: number; name: string }[];
    };
    assert.equal(wed.services.at(-1)?.name, 'Wednesday Bible study');
    await call(db, {
      action: 'service-add',
      name: 'Christmas Eve candlelight',
      kind: 'once',
      date: '2026-12-24',
      time: '19:00',
    });
    assert.equal(
      (
        await call(db, {
          action: 'service-add',
          name: 'Bad',
          kind: 'weekly',
          weekday: 3,
          time: '6pm',
        })
      ).ok,
      false,
    );
    assert.equal(
      (
        await call(db, {
          action: 'service-add',
          name: 'Bad',
          kind: 'once',
          date: '2026-02-30',
          time: '19:00',
        })
      ).ok,
      false,
    );

    const edited = (await call(db, {
      action: 'service-edit',
      id: 2,
      name: 'Bible study',
      weekday: 3,
      time: '18:30',
    })) as {
      services: { id: number; name: string; time: string }[];
    };
    assert.deepEqual(
      edited.services.find((s) => s.id === 2),
      { ...edited.services.find((s) => s.id === 2), name: 'Bible study', time: '18:30' },
    );

    // Pausing takes it off the grid; a paused service takes no new people.
    await call(db, { action: 'service-active', id: 2, active: false });
    assert.equal((await assign(db, 1, 1, WED, 2)).ok, false);
    await call(db, { action: 'service-active', id: 2, active: true });

    // With nobody ever down for it, a service is deleted; with history, hidden.
    const del = await call(db, { action: 'service-remove', id: 3 });
    assert.equal(del.removed, 'deleted');
    await assign(db, 1, 1, WED, 2);
    const hid = (await call(db, { action: 'service-remove', id: 2 })) as {
      removed: string;
      services: { id: number; hidden: boolean }[];
    };
    assert.equal(hid.removed, 'hidden');
    assert.equal(hid.services.find((s) => s.id === 2)?.hidden, true);
    assert.ok(slotRow(db, 1, WED, 2), 'the history stays');
  });

  it('refuses to move a weekly service to another day while people are down for it', async () => {
    const db = seeded();
    await call(db, {
      action: 'service-add',
      name: 'Bible study',
      kind: 'weekly',
      weekday: 3,
      time: '18:00',
    });
    await assign(db, 1, 1, WED, 2);
    const r = await handleRota(
      post({ action: 'service-edit', id: 2, name: 'Bible study', weekday: 4, time: '18:00' }),
      deps(db),
    );
    assert.equal(r.status, 409);
  });

  it('a one-off that changes date takes its people with it and re-arms their reminder', async () => {
    const db = seeded();
    await call(db, {
      action: 'service-add',
      name: 'Carols',
      kind: 'once',
      date: '2026-12-23',
      time: '19:00',
    });
    await assign(db, 1, 1, '2026-12-23', 2);
    const before = slotRow(db, 1, '2026-12-23', 2)!;
    db.raw.exec("UPDATE rota_slots SET reminded_at = 'x'");
    await call(db, {
      action: 'service-edit',
      id: 2,
      name: 'Carols',
      date: '2026-12-24',
      time: '19:00',
    });
    const after = slotRow(db, 1, '2026-12-24', 2)!;
    assert.equal(after.contact_id, 1);
    assert.equal(after.reminded_at, null);
    assert.notEqual(after.token_nonce, before.token_nonce);
  });

  it('switches a job off for one service', async () => {
    const db = seeded();
    await call(db, {
      action: 'service-add',
      name: 'Bible study',
      kind: 'weekly',
      weekday: 3,
      time: '18:00',
    });
    const r = (await call(db, {
      action: 'service-role',
      serviceId: 2,
      roleId: 4,
      enabled: false,
    })) as { off: string[] };
    assert.deepEqual(r.off, ['2:4']);
    assert.equal((await assign(db, 4, 1, WED, 2)).ok, false);
    assert.equal((await assign(db, 4, 1, SUN, 1)).ok, true);
    const on = (await call(db, {
      action: 'service-role',
      serviceId: 2,
      roleId: 4,
      enabled: true,
    })) as { off: string[] };
    assert.deepEqual(on.off, []);
  });
});

describe('jobs', () => {
  it('two greeters; lowering needed keeps the filled second spot', async () => {
    const db = seeded();
    const r = (await call(db, { action: 'role-needed', id: 1, needed: 2 })) as {
      roles: { id: number; needed: number }[];
    };
    assert.equal(r.roles.find((x) => x.id === 1)?.needed, 2);
    assert.equal((await assign(db, 1, 1)).ok, true);
    assert.equal((await assign(db, 1, 2, SUN, 1, 2)).ok, true);
    assert.equal((await assign(db, 1, 3, SUN, 1, 3)).ok, false, 'no third spot');
    await call(db, { action: 'role-needed', id: 1, needed: 1 });
    assert.equal(slotRow(db, 1, SUN, 1, 2)!.contact_id, 2, 'never deleted');
    // The extra spot can still change answer or come off.
    assert.equal((await setStatus(db, 1, 'accepted', SUN, 1, 2)).ok, true);
    assert.equal((await call(db, { action: 'role-needed', id: 1, needed: 11 })).ok, false);
    assert.equal((await call(db, { action: 'role-needed', id: 1, needed: 0 })).ok, false);
  });

  it('adds, renames, moves and hides jobs; a hidden job takes nobody new', async () => {
    const db = seeded();
    const add = (await call(db, { action: 'role-add', name: '  Ushers ', needed: 3 })) as {
      roles: { name: string; needed: number }[];
    };
    assert.deepEqual([add.roles.at(-1)?.name, add.roles.at(-1)?.needed], ['Ushers', 3]);
    assert.equal((await call(db, { action: 'role-add', name: 'x'.repeat(41) })).ok, false);
    await call(db, { action: 'role-rename', id: 1, name: 'Welcome team' });
    await call(db, { action: 'role-move', id: 2, delta: -1 });
    const hid = (await call(db, { action: 'role-active', id: 6, active: false })) as {
      roles: { id: number; name: string; active: boolean }[];
    };
    assert.deepEqual(
      hid.roles.slice(0, 2).map((r) => r.name),
      ['Sound', 'Welcome team'],
    );
    assert.equal((await assign(db, 6, 1)).ok, false);
  });
});

describe('assigning', () => {
  it('assigns, changes status and takes someone off, each with the updated_at it saw', async () => {
    const db = seeded();
    assert.equal((await assign(db, 1, 1)).ok, true);
    const first = slotRow(db, 1)!;
    assert.equal(first.status, 'asked');
    assert.match(String(first.token_nonce), /^[0-9a-f]{16}$/);
    await setStatus(db, 1, 'accepted');
    assert.equal(slotRow(db, 1)!.token_nonce, first.token_nonce);
    await assign(db, 1, 2);
    assert.notEqual(slotRow(db, 1)!.token_nonce, first.token_nonce);
    await call(db, {
      action: 'unassign',
      date: SUN,
      serviceId: 1,
      roleId: 1,
      position: 1,
      expect: expectOf(db, 1),
    });
    assert.equal(slotRow(db, 1)!.status, 'open');
    assert.equal(slotRow(db, 1)!.contact_id, null);
  });

  it('a stale write gets 409 with the position as it is now', async () => {
    const db = seeded();
    // Two tabs both see an empty position; the first wins.
    assert.equal(
      (
        await call(db, {
          action: 'assign',
          date: SUN,
          serviceId: 1,
          roleId: 1,
          position: 1,
          contactId: 1,
          expect: null,
        })
      ).ok,
      true,
    );
    const res = await handleRota(
      post({
        action: 'assign',
        date: SUN,
        serviceId: 1,
        roleId: 1,
        position: 1,
        contactId: 2,
        expect: null,
      }),
      deps(db),
    );
    assert.equal(res.status, 409);
    const body = (await res.json()) as { conflict: boolean; slot: { contactId: number } };
    assert.equal(body.conflict, true);
    assert.equal(body.slot.contactId, 1);
    assert.equal(slotRow(db, 1)!.contact_id, 1);
    // An old updated_at is stale too; no expect at all is refused.
    const old = await handleRota(
      post({
        action: 'status',
        date: SUN,
        serviceId: 1,
        roleId: 1,
        position: 1,
        status: 'accepted',
        expect: '2000-01-01T00:00:00Z',
      }),
      deps(db),
    );
    assert.equal(old.status, 409);
    assert.equal(
      (
        await call(db, {
          action: 'status',
          date: SUN,
          serviceId: 1,
          roleId: 1,
          position: 1,
          status: 'accepted',
        })
      ).ok,
      false,
    );
  });

  it('checks the date, service, job, spot and person', async () => {
    const db = seeded();
    assert.equal(
      (await assign(db, 1, 1, '2026-12-21')).ok,
      false,
      'Sunday worship is not on a Monday',
    );
    assert.equal((await assign(db, 1, 1, '2026-02-30')).ok, false);
    assert.equal((await assign(db, 99, 1)).ok, false);
    assert.equal((await assign(db, 1, 404)).ok, false);
    assert.equal((await assign(db, 1, 1, SUN, 9)).ok, false);
    assert.equal((await setStatus(db, 2, 'accepted')).ok, false);
  });
});

describe('volunteers', () => {
  it('adds a person with or without an email, edits them, and keeps one card per email', async () => {
    const db = seeded();
    const none = (await call(db, {
      action: 'volunteer-add',
      name: 'Dee New',
      phone: '555-0100',
    })) as {
      person: { id: number; email: string; phone: string; volunteer: boolean };
    };
    assert.equal(none.person.email, '');
    assert.equal(none.person.phone, '555-0100');
    assert.ok(none.person.volunteer);
    const stored = db.raw
      .prepare('SELECT email FROM contacts WHERE id = ?')
      .get(none.person.id) as { email: string };
    assert.match(stored.email, /@no-email\.invalid$/);
    assert.equal(
      (await call(db, { action: 'volunteer-add', email: 'x@example.com' })).ok,
      false,
      'name required',
    );
    assert.equal(
      (await call(db, { action: 'volunteer-add', name: 'X', email: 'not an email' })).ok,
      false,
    );

    const bo = (await call(db, {
      action: 'volunteer-add',
      name: 'Bo',
      email: 'BO@example.com',
    })) as { person: { id: number } };
    assert.equal(bo.person.id, 2, 'the existing contact, now tagged');
    const tags = db.raw.prepare('SELECT tags FROM contacts WHERE id = 2').get() as { tags: string };
    assert.deepEqual(JSON.parse(tags.tags), ['volunteer']);

    assert.equal(
      (
        await call(db, {
          action: 'volunteer-edit',
          contactId: none.person.id,
          name: 'Dee New',
          email: 'dee@example.com',
          phone: '',
        })
      ).ok,
      true,
    );
    assert.equal(
      (
        db.raw.prepare('SELECT email FROM contacts WHERE id = ?').get(none.person.id) as {
          email: string;
        }
      ).email,
      'dee@example.com',
    );
    const clash = await handleRota(
      post({
        action: 'volunteer-edit',
        contactId: none.person.id,
        name: 'Dee',
        email: 'ann@example.com',
      }),
      deps(db),
    );
    assert.equal(clash.status, 409);
  });

  it('skills, away dates and pause show on the person', async () => {
    const db = seeded();
    await call(db, { action: 'volunteer-skills', contactId: 1, roleIds: [1, 4] });
    assert.equal(
      (await call(db, { action: 'volunteer-skills', contactId: 1, roleIds: [99] })).ok,
      false,
    );
    await call(db, {
      action: 'away-add',
      contactId: 1,
      from: '2026-12-19',
      to: '2026-12-21',
      note: 'Visiting family',
    });
    assert.equal(
      (await call(db, { action: 'away-add', contactId: 1, from: '2026-12-21', to: '2026-12-19' }))
        .ok,
      false,
    );
    assert.equal(
      (await call(db, { action: 'away-add', contactId: 1, from: '2026-13-01', to: '2026-13-02' }))
        .ok,
      false,
    );
    await call(db, { action: 'volunteer-pause', contactId: 3, paused: true });
    const r = (await (await handleRota(get('/api/studio/rota/'), deps(db))).json()) as {
      people: {
        id: number;
        skills: number[];
        away: { id: number; from: string; note: string }[];
        paused: boolean;
      }[];
    };
    const ann = r.people.find((p) => p.id === 1)!;
    assert.deepEqual(ann.skills.sort(), [1, 4]);
    assert.deepEqual([ann.away[0].from, ann.away[0].note], ['2026-12-19', 'Visiting family']);
    assert.equal(r.people.find((p) => p.id === 3)?.paused, true);
    await call(db, { action: 'away-remove', id: ann.away[0].id });
    assert.equal(
      (db.raw.prepare('SELECT COUNT(*) AS n FROM rota_away').get() as { n: number }).n,
      0,
    );
  });

  it('taking someone off the rota drops the tag and opens upcoming spots; the card and history stay', async () => {
    const db = seeded();
    await assign(db, 1, 1, '2026-12-13'); // last Sunday: history
    await assign(db, 1, 1, SUN);
    await assign(db, 2, 1, '2026-12-27');
    await setStatus(db, 2, 'accepted', '2026-12-27');
    const r = await call(db, { action: 'volunteer-remove', contactId: 1 });
    assert.equal(r.released, 2);
    assert.equal(slotRow(db, 1, '2026-12-13')!.contact_id, 1);
    assert.equal(slotRow(db, 1, SUN)!.status, 'open');
    assert.equal(slotRow(db, 2, '2026-12-27')!.contact_id, null);
    const row = db.raw.prepare('SELECT tags FROM contacts WHERE id = 1').get() as { tags: string };
    assert.deepEqual(JSON.parse(row.tags), []);
  });
});

describe('copy from', () => {
  it('offers earlier dates of the same service with people, and fills only empty spots', async () => {
    const db = seeded();
    await call(db, { action: 'role-needed', id: 1, needed: 2 });
    await assign(db, 1, 1, '2026-12-13');
    await assign(db, 1, 2, '2026-12-13', 1, 2);
    await assign(db, 3, 3, '2026-12-13');
    await setStatus(db, 3, 'declined', '2026-12-13');
    await assign(db, 1, 2, SUN); // Bo already greets on the 20th
    const opts = (await (
      await handleRota(get(`/api/studio/rota/?copyFrom=1&service=1&date=${SUN}`), deps(db))
    ).json()) as {
      options: { date: string; people: number }[];
    };
    assert.deepEqual(opts.options, [{ date: '2026-12-13', people: 2 }]);
    const r = await call(db, { action: 'copy', serviceId: 1, from: '2026-12-13', to: SUN });
    assert.equal(r.copied, 1);
    assert.equal(slotRow(db, 1, SUN, 1, 2)!.contact_id, 1);
    assert.equal(slotRow(db, 1, SUN, 1, 2)!.status, 'asked');
    assert.equal(slotRow(db, 3, SUN), undefined, 'a decline is never copied');
  });
});

describe('reminders', () => {
  it('sends one email per person, never twice, naming the service, with signed links', async () => {
    const db = seeded();
    await assign(db, 1, 1);
    await assign(db, 2, 2);
    await setStatus(db, 2, 'accepted');
    await assign(db, 3, 3);
    await setStatus(db, 3, 'declined');
    const mailer = fakeMailer();
    const r = await call(db, { action: 'remind', date: SUN, serviceId: 1 }, mailer);
    assert.equal(r.sent, 2);
    assert.deepEqual(mailer.sent.map((m) => m.to).sort(), ['ann@example.com', 'bo@example.com']);
    const mail = mailer.sent.find((m) => m.to === 'ann@example.com')!;
    assert.match(mail.subject, /Greeter/);
    assert.match(mail.text, /Sunday worship at 11:00 am on Sunday, December 20/);
    assert.equal(mail.replyTo, 'office@example.com');
    assert.ok(!mail.html?.includes('bo@example.com'), 'never names another volunteer');
    const link = /\/api\/rota\/respond\/\?t=([^&\s]+)&a=accept/.exec(mail.text)?.[1];
    assert.ok(link);
    assert.equal((await readRotaToken(SECRET, decodeURIComponent(link), NOW.getTime()))?.date, SUN);

    const again = await call(db, { action: 'remind', date: SUN, serviceId: 1 }, mailer);
    assert.equal(again.sent, 0);
    assert.equal(again.already, 2);
    assert.equal(mailer.sent.length, 2, 'double run sends once');
    assert.ok(!mailer.sent.some((m) => m.to === 'cy@example.com'), 'declined never reminded');
  });

  it('two runs at the same moment still send once each', async () => {
    const db = seeded();
    await assign(db, 1, 1);
    const mailer = fakeMailer();
    const d = reminderSettings(mailer);
    const [a, b] = await Promise.all([
      sendReminders({ ...d, db }, SUN, NOW.toISOString()),
      sendReminders({ ...d, db }, SUN, NOW.toISOString()),
    ]);
    assert.equal(a.sent + b.sent, 1);
    assert.equal(mailer.sent.length, 1);
  });

  it('a failed send gives the claim back; a change of hands re-arms with a new link', async () => {
    const db = seeded();
    await assign(db, 1, 1);
    assert.equal(
      (await call(db, { action: 'remind', date: SUN, serviceId: 1 }, fakeMailer(true))).failed,
      1,
    );
    assert.equal(slotRow(db, 1)!.reminded_at, null);
    await call(db, { action: 'remind', date: SUN, serviceId: 1 }, fakeMailer());
    const reminded = slotRow(db, 1)!;
    assert.ok(reminded.reminded_at);
    await assign(db, 1, 2);
    assert.equal(slotRow(db, 1)!.reminded_at, null);
    assert.notEqual(slotRow(db, 1)!.token_nonce, reminded.token_nonce);
    const mailer = fakeMailer();
    await call(db, { action: 'remind', date: SUN, serviceId: 1 }, mailer);
    assert.deepEqual(
      mailer.sent.map((m) => m.to),
      ['bo@example.com'],
    );
  });

  it('skips paused and away people, and people with no email, with counts only in the log', async () => {
    const db = seeded();
    const dee = (await call(db, { action: 'volunteer-add', name: 'Dee Noemail' })) as {
      person: { id: number };
    };
    await assign(db, 1, 1);
    await assign(db, 2, 3);
    await assign(db, 3, dee.person.id);
    await assign(db, 4, 2);
    await call(db, { action: 'volunteer-pause', contactId: 1, paused: true });
    await call(db, { action: 'away-add', contactId: 3, from: SUN, to: SUN });
    logs.length = 0;
    const mailer = fakeMailer();
    const r = await sendReminders({ ...reminderSettings(mailer), db }, SUN, NOW.toISOString());
    assert.deepEqual([r.sent, r.paused, r.away, r.noEmail], [1, 1, 1, 1]);
    assert.deepEqual(
      mailer.sent.map((m) => m.to),
      ['bo@example.com'],
    );
    const line = logs.join('\n');
    assert.match(line, /1 sent, 0 already, 0 failed, 1 paused, 1 away, 1 no email/);
    assert.ok(!/example\.com|Ann|Bo |Cy|Dee/.test(line), 'no personal data in the log');
    assert.equal(slotRow(db, 1)!.reminded_at, null, 'a paused person is not marked reminded');
  });

  it('the daily cron reminds a midweek and a one-off service exactly three days ahead', async () => {
    const db = seeded();
    await call(db, {
      action: 'service-add',
      name: 'Bible study',
      kind: 'weekly',
      weekday: 3,
      time: '18:00',
    });
    await call(db, {
      action: 'service-add',
      name: 'Christmas Eve candlelight',
      kind: 'once',
      date: '2026-12-24',
      time: '19:00',
    });
    await assign(db, 1, 1, WED, 2);
    await assign(db, 2, 2, '2026-12-24', 3);
    await assign(db, 3, 3, SUN, 1);
    // Sunday 13th, 14:00 UTC: three days ahead is Wednesday the 16th.
    const sun13 = new Date('2026-12-13T14:00:00Z');
    assert.equal(cronDate(sun13, DEFAULT_SETTINGS), WED);
    const mailer = fakeMailer();
    await sendReminders(
      { ...reminderSettings(mailer), db },
      cronDate(sun13, DEFAULT_SETTINGS),
      sun13.toISOString(),
    );
    assert.deepEqual(
      mailer.sent.map((m) => m.to),
      ['ann@example.com'],
    );
    assert.match(mailer.sent[0].text, /Bible study at 6:00 pm/);
    // Monday 21st: three days ahead is Christmas Eve.
    const mon21 = new Date('2026-12-21T14:00:00Z');
    await sendReminders(
      { ...reminderSettings(mailer), db },
      cronDate(mon21, DEFAULT_SETTINGS),
      mon21.toISOString(),
    );
    assert.deepEqual(
      mailer.sent.map((m) => m.to),
      ['ann@example.com', 'bo@example.com'],
    );
    // A paused service sends nothing.
    await call(db, { action: 'service-active', id: 1, active: false });
    const quiet = await sendReminders({ ...reminderSettings(mailer), db }, SUN, NOW.toISOString());
    assert.equal(quiet.sent, 0);
  });

  it('"Send reminders now" picks one occurrence, within two weeks, only with email on', async () => {
    const db = seeded();
    assert.equal(
      (await handleRota(post({ action: 'remind', date: SUN, serviceId: 1 }), deps(db))).status,
      409,
    );
    assert.equal(
      (
        await handleRota(
          post({ action: 'remind', date: '2027-01-03', serviceId: 1 }),
          deps(db, fakeMailer()),
        )
      ).status,
      400,
    );
    assert.equal(
      (
        await handleRota(
          post({ action: 'remind', date: WED, serviceId: 1 }),
          deps(db, fakeMailer()),
        )
      ).status,
      400,
    );
  });

  it('settings change the monthly limit and the days ahead, within bounds', async () => {
    const db = seeded();
    const r = (await call(db, { action: 'settings', monthlyLimit: 3, remindDays: 2 })) as {
      settings: typeof DEFAULT_SETTINGS;
    };
    assert.deepEqual(r.settings, { monthlyLimit: 3, remindDays: 2 });
    assert.equal((await call(db, { action: 'settings', remindDays: 0 })).ok, false);
  });
});

describe('the public answer page', () => {
  const respond = (db: Db, req: Request, at = NOW) =>
    handleRotaRespond(req, { db, secret: SECRET, siteName: 'Example Church', now: () => at });
  const form = (t: string, a: string) => {
    const body = new FormData();
    body.set('t', t);
    body.set('a', a);
    return new Request('https://site.example.com/api/rota/respond/', { method: 'POST', body });
  };

  async function withLink() {
    const db = seeded();
    await assign(db, 1, 1);
    await assign(db, 2, 2);
    const row = slotRow(db, 1)!;
    const t = await rotaToken(SECRET, Number(row.id), String(row.token_nonce), SUN);
    return { db, t };
  }

  it('GET shows the job, date and service and changes nothing; it never names anyone else', async () => {
    const { db, t } = await withLink();
    const res = await respond(db, get(`/api/rota/respond/?t=${encodeURIComponent(t)}&a=decline`));
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.match(html, /Greeter/);
    assert.match(html, /Sunday, December 20/);
    assert.match(html, /Sunday worship at 11:00 am/);
    assert.match(html, /Thanks, Ann/);
    assert.ok(!html.includes('Bo Sample') && !html.includes('example.com'));
    assert.equal(slotRow(db, 1)!.status, 'asked');
  });

  it("POST Can't make it lands in the Inbox (with the service) and the bell; Accept takes it back", async () => {
    const { db, t } = await withLink();
    const res = await respond(db, form(t, 'decline'));
    assert.equal(res.status, 200);
    assert.match(await res.text(), /find someone else/);
    assert.equal(slotRow(db, 1)!.status, 'declined');

    const inbox = (await (
      await handleInbox(get('/api/studio/inbox/'), {
        db,
        sameOrigin: () => true,
        verify: async () => ME,
        now: () => NOW,
      })
    ).json()) as { items: { kind: string; status: string; title: string }[] };
    const item = inbox.items.find((i) => i.kind === 'rota');
    assert.ok(item);
    assert.equal(item.status, 'new');
    assert.match(item.title, /Greeter, Sunday worship, Sunday, December 20/);

    const declines = (await (
      await handleRota(get('/api/studio/rota/?declines=1'), deps(db))
    ).json()) as {
      declines: {
        id: number;
        date: string;
        role: string;
        service: string;
        name: string;
        at: string;
      }[];
    };
    assert.equal(declines.declines.length, 1);
    const notes = buildNotifications({ now: NOW.getTime(), rota: declines.declines });
    assert.equal(notes[0].inboxKind, 'rota');
    assert.match(notes[0].title, /Ann Example can't make it \(Greeter, Sunday worship\)/);

    assert.match(await (await respond(db, form(t, 'accept'))).text(), /See you there/);
    assert.equal(slotRow(db, 1)!.status, 'accepted');
  });

  it('a spot given to someone else says so kindly; expired and forged links are refused', async () => {
    const { db, t } = await withLink();
    assert.equal(
      (await respond(db, form(t, 'accept'), new Date('2026-12-21T06:00:00Z'))).status,
      410,
    );
    await assign(db, 1, 3);
    const moved = await respond(db, form(t, 'accept'));
    assert.equal(moved.status, 410);
    assert.match(await moved.text(), /This spot has been covered/);
    assert.equal((await respond(db, form('nope.nope', 'accept'))).status, 410);
    const off = await handleRotaRespond(form(t, 'accept'), {
      db,
      secret: null,
      siteName: 'Example Church',
    });
    assert.equal(off.status, 503);
  });
});

describe('the contact card and the printed month', () => {
  it("shows a person's dates with the service, and removing them opens their slots and drops their rota details", async () => {
    const db = seeded();
    await assign(db, 1, 1);
    await call(db, { action: 'volunteer-skills', contactId: 1, roleIds: [1] });
    const cdeps = {
      db,
      sameOrigin: () => true,
      verify: async () => ME,
      now: () => NOW,
      log: () => undefined,
    };
    const card = (await (
      await handleContacts(get('/api/studio/contacts/?id=1'), cdeps)
    ).json()) as {
      timeline: { kind: string; title: string; detail: string; rotaDate?: string }[];
    };
    const row = card.timeline.find((t) => t.kind === 'rota');
    assert.ok(row);
    assert.equal(row.title, 'Rota: Greeter, Sunday worship, Sunday, December 20');
    assert.equal(row.detail, 'Asked');
    const removed = new Request('https://site.example.com/api/studio/contacts/', {
      method: 'POST',
      body: JSON.stringify({ id: 1, remove: true }),
    });
    assert.equal((await handleContacts(removed, cdeps)).status, 200);
    assert.equal(slotRow(db, 1)!.status, 'open');
    assert.equal(
      (db.raw.prepare('SELECT COUNT(*) AS n FROM rota_skills').get() as { n: number }).n,
      0,
    );
  });

  it('prints one service month with names and jobs only', async () => {
    const db = seeded();
    db.raw.exec("UPDATE contacts SET phone = '555-0199' WHERE id = 1");
    await assign(db, 1, 1);
    const r = (await (
      await handleRota(get('/api/studio/rota/?print=1&service=1&month=2026-12'), deps(db))
    ).json()) as { html: string };
    assert.match(r.html, /Sunday worship: December 2026/);
    assert.match(r.html, /Ann Example/);
    assert.ok(!r.html.includes('ann@example.com') && !r.html.includes('555-0199'));
    assert.equal(
      (await handleRota(get('/api/studio/rota/?print=1&service=1&month=2026-13'), deps(db))).status,
      400,
    );
  });
});
