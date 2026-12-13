// The serving rota against real SQLite (node:sqlite through mail-sqlite.ts), with every
// migration applied in order: the route's guards, assigning, statuses, copy-week, new
// volunteers, roles, reminders (sent once, even run twice), the cron's Sunday, the public
// Accept / Can't make it page, the Inbox's Rota items, the contact card and the bell.
// Every name here is invented and every address is on example.com. No email is sent: the
// mailer is a fake that records what it was given.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { sqliteD1 } from './mail-sqlite.ts';
import type { Mailer, MailMessage } from './mail-send.ts';
import { cronSunday, handleRota, sendReminders } from './studio-rota.ts';
import { handleRotaRespond } from './rota-respond.ts';
import { readRotaToken, rotaToken } from './church-rota.ts';
import { handleInbox } from './studio-inbox.ts';
import { handleContacts } from './studio-contacts.ts';
import { buildNotifications } from './studio-notifications.ts';

const dir = new URL('../../migrations/', import.meta.url);
const ALL_MIGRATIONS = readdirSync(dir)
  .filter((f) => f.endsWith('.sql'))
  .sort()
  .map((f) => readFileSync(new URL(f, dir), 'utf8'))
  .join('\n');

const SECRET = 's'.repeat(40);
// Monday 14 December 2026, mid-morning in Ohio. The next Sunday is the 20th.
const NOW = new Date('2026-12-14T15:00:00Z');
const SUN = '2026-12-20';
const ME = { id: 'pMe', name: 'Pat Pastor' };

function seeded() {
  const db = sqliteD1(ALL_MIGRATIONS);
  db.raw.exec(`
    INSERT INTO contacts (email, name, stage, tags, created_at, updated_at) VALUES
      ('ann@example.com', 'Ann Example', 'connected', '["volunteer"]', '2026-11-01T00:00:00Z', '2026-11-01T00:00:00Z'),
      ('bo@example.com', 'Bo Sample', 'new', '[]', '2026-11-02T00:00:00Z', '2026-11-02T00:00:00Z'),
      ('cy@example.com', 'Cy Placeholder', 'new', '["volunteer"]', '2026-11-03T00:00:00Z', '2026-11-03T00:00:00Z');
  `);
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

const deps = (db: Db | null, mailer: Mailer | null = null, user: typeof ME | null = ME) => ({
  db,
  sameOrigin: () => true,
  verify: async () => user,
  reminders: () =>
    mailer
      ? {
          mailer,
          secret: SECRET,
          origin: 'https://site.example.com',
          replyTo: 'office@example.com',
          servicesFor: async () => [{ label: 'Worship', timeLabel: '11:00 am' }],
          siteName: 'Example Church',
          log: () => undefined,
        }
      : null,
  now: () => NOW,
  log: () => undefined,
});

const get = (path: string) => new Request(`https://site.example.com${path}`);
const post = (body: unknown) =>
  new Request('https://site.example.com/api/studio/rota/', {
    method: 'POST',
    body: JSON.stringify(body),
  });
const call = async (db: Db, body: unknown, mailer: Mailer | null = null) =>
  (await handleRota(post(body), deps(db, mailer))).json() as Promise<Record<string, unknown>>;
const slotRow = (db: Db, roleId: number, date = SUN) =>
  db.raw
    .prepare('SELECT * FROM rota_slots WHERE service_date = ? AND role_id = ?')
    .get(date, roleId) as Record<string, unknown> | undefined;

describe('the Studio route', () => {
  it('checks origin and session before the database, and says when it is not set up', async () => {
    const db = seeded();
    assert.equal(
      (await handleRota(get('/api/studio/rota/'), { ...deps(db), sameOrigin: () => false })).status,
      403,
    );
    assert.equal((await handleRota(get('/api/studio/rota/'), deps(db, null, null))).status, 401);
    assert.equal((await handleRota(get('/api/studio/rota/'), deps(null))).status, 503);
    const bare = sqliteD1(
      readdirSync(dir)
        .filter((f) => f.endsWith('.sql') && f < '0008')
        .sort()
        .map((f) => readFileSync(new URL(f, dir), 'utf8'))
        .join('\n'),
    );
    assert.equal((await handleRota(get('/api/studio/rota/'), deps(bare as Db))).status, 503);
  });

  it('lists four Sundays, the seeded roles, volunteers first, and whether reminders are on', async () => {
    const db = seeded();
    const r = (await (await handleRota(get('/api/studio/rota/?weeks=4'), deps(db))).json()) as {
      dates: string[];
      nextSunday: string;
      roles: { name: string }[];
      people: { name: string; volunteer: boolean }[];
      mail: { on: boolean };
    };
    assert.deepEqual(r.dates, ['2026-12-20', '2026-12-27', '2027-01-03', '2027-01-10']);
    assert.equal(r.nextSunday, SUN);
    assert.deepEqual(
      r.roles.map((x) => x.name),
      ['Greeter', 'Sound', 'Slides', 'Nursery', 'Coffee', 'Reader'],
    );
    assert.deepEqual(
      r.people.map((p) => p.name),
      ['Ann Example', 'Cy Placeholder', 'Bo Sample'],
    );
    assert.equal(r.mail.on, false);
    const on = (await (
      await handleRota(get('/api/studio/rota/'), deps(db, fakeMailer()))
    ).json()) as { mail: { on: boolean } };
    assert.equal(on.mail.on, true);
  });

  it('assigns, changes status and takes someone off', async () => {
    const db = seeded();
    const a = await call(db, { action: 'assign', date: SUN, roleId: 1, contactId: 1 });
    assert.equal(a.ok, true);
    const first = slotRow(db, 1)!;
    assert.equal(first.status, 'asked');
    assert.match(String(first.token_nonce), /^[0-9a-f]{16}$/);

    assert.equal(
      (await call(db, { action: 'status', date: SUN, roleId: 1, status: 'accepted' })).ok,
      true,
    );
    assert.equal(slotRow(db, 1)!.status, 'accepted');
    assert.equal(slotRow(db, 1)!.token_nonce, first.token_nonce);

    // Someone else: a new link, so the first person's stops working.
    await call(db, { action: 'assign', date: SUN, roleId: 1, contactId: 2 });
    assert.notEqual(slotRow(db, 1)!.token_nonce, first.token_nonce);
    assert.equal(slotRow(db, 1)!.status, 'asked');

    await call(db, { action: 'unassign', date: SUN, roleId: 1 });
    assert.equal(slotRow(db, 1)!.status, 'open');
    assert.equal(slotRow(db, 1)!.contact_id, null);

    // Not a Sunday, an unknown role, a status with nobody on it, an unknown person.
    assert.equal(
      (await call(db, { action: 'assign', date: '2026-12-21', roleId: 1, contactId: 1 })).ok,
      false,
    );
    assert.equal(
      (await call(db, { action: 'assign', date: SUN, roleId: 99, contactId: 1 })).ok,
      false,
    );
    assert.equal(
      (await call(db, { action: 'status', date: SUN, roleId: 2, status: 'accepted' })).ok,
      false,
    );
    assert.equal(
      (await call(db, { action: 'assign', date: SUN, roleId: 2, contactId: 404 })).ok,
      false,
    );
  });

  it('copies last week into the open cells, each one Asked', async () => {
    const db = seeded();
    await call(db, { action: 'assign', date: '2026-12-13', roleId: 1, contactId: 1 });
    await call(db, { action: 'assign', date: '2026-12-13', roleId: 2, contactId: 2 });
    await call(db, { action: 'status', date: '2026-12-13', roleId: 2, status: 'declined' });
    await call(db, { action: 'assign', date: SUN, roleId: 3, contactId: 3 });
    await call(db, { action: 'assign', date: '2026-12-13', roleId: 3, contactId: 1 });
    const r = await call(db, { action: 'copy', from: '2026-12-13', to: SUN });
    assert.equal(r.copied, 1);
    assert.equal(slotRow(db, 1)!.contact_id, 1);
    assert.equal(slotRow(db, 2), undefined);
    assert.equal(slotRow(db, 3)!.contact_id, 3);
  });

  it('adds a new volunteer as a contact tagged volunteer, or tags an existing one', async () => {
    const db = seeded();
    const r = (await call(db, {
      action: 'volunteer',
      name: 'Dee New',
      email: 'Dee@Example.com',
    })) as {
      person: { id: number; email: string };
    };
    assert.equal(r.person.email, 'dee@example.com');
    const row = db.raw.prepare('SELECT tags FROM contacts WHERE id = ?').get(r.person.id) as {
      tags: string;
    };
    assert.deepEqual(JSON.parse(row.tags), ['volunteer']);
    const again = (await call(db, {
      action: 'volunteer',
      name: 'Bo',
      email: 'bo@example.com',
    })) as {
      person: { id: number };
    };
    assert.equal(again.person.id, 2);
    assert.equal((await call(db, { action: 'volunteer', email: 'not an email' })).ok, false);
  });

  it('adds, renames, moves and hides roles', async () => {
    const db = seeded();
    const add = (await call(db, { action: 'role-add', name: '  Ushers ' })) as {
      roles: { id: number; name: string }[];
    };
    assert.equal(add.roles.at(-1)?.name, 'Ushers');
    await call(db, { action: 'role-rename', id: 1, name: 'Welcome team' });
    await call(db, { action: 'role-move', id: 2, delta: -1 });
    const hid = (await call(db, { action: 'role-active', id: 6, active: false })) as {
      roles: { id: number; name: string; active: boolean }[];
    };
    assert.deepEqual(
      hid.roles.slice(0, 2).map((r) => r.name),
      ['Sound', 'Welcome team'],
    );
    assert.equal(hid.roles.find((r) => r.id === 6)?.active, false);
  });
});

describe('reminders', () => {
  it('sends one email per person, never twice, with the role, date, times and signed links', async () => {
    const db = seeded();
    await call(db, { action: 'assign', date: SUN, roleId: 1, contactId: 1 });
    await call(db, { action: 'assign', date: SUN, roleId: 2, contactId: 2 });
    await call(db, { action: 'status', date: SUN, roleId: 2, status: 'accepted' });
    await call(db, { action: 'assign', date: SUN, roleId: 3, contactId: 3 });
    await call(db, { action: 'status', date: SUN, roleId: 3, status: 'declined' });
    const mailer = fakeMailer();
    const r = await call(db, { action: 'remind', date: SUN }, mailer);
    assert.equal(r.sent, 2);
    assert.deepEqual(mailer.sent.map((m) => m.to).sort(), ['ann@example.com', 'bo@example.com']);
    const mail = mailer.sent.find((m) => m.to === 'ann@example.com')!;
    assert.match(mail.subject, /Greeter/);
    assert.match(mail.text, /Sunday, December 20/);
    assert.match(mail.text, /Worship at 11:00 am/);
    assert.equal(mail.replyTo, 'office@example.com');
    assert.ok(!mail.html?.includes('bo@example.com'), 'never names another volunteer');
    const link = /\/api\/rota\/respond\/\?t=([^&\s]+)&a=accept/.exec(mail.text)?.[1];
    assert.ok(link);
    assert.ok(await readRotaToken(SECRET, decodeURIComponent(link), NOW.getTime()));

    // A second run (the cron after "Send reminders now") sends nothing.
    const again = await call(db, { action: 'remind', date: SUN }, mailer);
    assert.equal(again.sent, 0);
    assert.equal(again.already, 2);
    assert.equal(mailer.sent.length, 2);
  });

  it('two runs at the same moment still send once each', async () => {
    const db = seeded();
    await call(db, { action: 'assign', date: SUN, roleId: 1, contactId: 1 });
    const mailer = fakeMailer();
    const d = deps(db, mailer).reminders()!;
    const [a, b] = await Promise.all([
      sendReminders({ ...d, db }, SUN, NOW.toISOString()),
      sendReminders({ ...d, db }, SUN, NOW.toISOString()),
    ]);
    assert.equal(a.sent + b.sent, 1);
    assert.equal(mailer.sent.length, 1);
  });

  it('a failed send gives the claim back; a new person on the slot gets their own', async () => {
    const db = seeded();
    await call(db, { action: 'assign', date: SUN, roleId: 1, contactId: 1 });
    const r = await call(db, { action: 'remind', date: SUN }, fakeMailer(true));
    assert.equal(r.failed, 1);
    assert.equal(slotRow(db, 1)!.reminded_at, null);
    await call(db, { action: 'remind', date: SUN }, fakeMailer());
    assert.ok(slotRow(db, 1)!.reminded_at);
    await call(db, { action: 'assign', date: SUN, roleId: 1, contactId: 2 });
    assert.equal(slotRow(db, 1)!.reminded_at, null);
  });

  it('is off without a mailer, and only for the next two Sundays', async () => {
    const db = seeded();
    assert.equal((await handleRota(post({ action: 'remind', date: SUN }), deps(db))).status, 409);
    assert.equal(
      (await handleRota(post({ action: 'remind', date: '2027-01-03' }), deps(db, fakeMailer())))
        .status,
      400,
    );
  });

  it("the cron's Sunday is the coming one", () => {
    assert.equal(cronSunday(new Date('2026-12-17T14:00:00Z')), SUN);
    // On a Sunday itself it is too late to remind anyone for today: nothing.
    assert.equal(cronSunday(new Date('2026-12-20T14:00:00Z')), null);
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
    await call(db, { action: 'assign', date: SUN, roleId: 1, contactId: 1 });
    await call(db, { action: 'assign', date: SUN, roleId: 2, contactId: 2 });
    const row = slotRow(db, 1)!;
    const t = await rotaToken(SECRET, Number(row.id), String(row.token_nonce), SUN);
    return { db, t };
  }

  it('GET shows the role and date and changes nothing; it never names anyone else', async () => {
    const { db, t } = await withLink();
    const res = await respond(db, get(`/api/rota/respond/?t=${encodeURIComponent(t)}&a=decline`));
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.match(html, /Greeter/);
    assert.match(html, /Sunday, December 20/);
    assert.match(html, /Thanks, Ann/);
    assert.ok(!html.includes('Bo Sample') && !html.includes('example.com'));
    assert.equal(slotRow(db, 1)!.status, 'asked');
  });

  it("POST Can't make it puts the slot in the Inbox as New and in the bell; Accept takes it back", async () => {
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
    ).json()) as { items: { key: string; kind: string; status: string; title: string }[] };
    const item = inbox.items.find((i) => i.kind === 'rota');
    assert.ok(item);
    assert.equal(item.status, 'new');
    assert.match(item.title, /Greeter, Sunday, December 20/);

    const declines = (await (
      await handleRota(get('/api/studio/rota/?declines=1'), deps(db))
    ).json()) as {
      declines: { id: number; date: string; role: string; name: string; at: string }[];
    };
    assert.equal(declines.declines.length, 1);
    const notes = buildNotifications({ now: NOW.getTime(), rota: declines.declines });
    assert.equal(notes[0].kind, 'rota');
    assert.equal(notes[0].inboxKind, 'rota');
    assert.match(notes[0].title, /Ann Example can't make it \(Greeter\)/);

    assert.match(await (await respond(db, form(t, 'accept'))).text(), /See you Sunday/);
    assert.equal(slotRow(db, 1)!.status, 'accepted');
  });

  it('refuses an expired link, a link for a slot given to someone else, and a forged one', async () => {
    const { db, t } = await withLink();
    const late = new Date('2026-12-21T06:00:00Z');
    assert.equal((await respond(db, form(t, 'accept'), late)).status, 410);
    await call(db, { action: 'assign', date: SUN, roleId: 1, contactId: 3 });
    assert.equal((await respond(db, form(t, 'accept'))).status, 410);
    assert.equal((await respond(db, form('nope.nope', 'accept'))).status, 410);
    const off = await handleRotaRespond(form(t, 'accept'), {
      db,
      secret: null,
      siteName: 'Example Church',
    });
    assert.equal(off.status, 503);
  });
});

describe('the contact card', () => {
  it("shows a person's Sundays, and removing them opens their slots", async () => {
    const db = seeded();
    await call(db, { action: 'assign', date: SUN, roleId: 1, contactId: 1 });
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
    assert.equal(row.title, 'Rota: Greeter, Sunday, December 20');
    assert.equal(row.detail, 'Asked');
    assert.equal(row.rotaDate, SUN);

    const removed = new Request('https://site.example.com/api/studio/contacts/', {
      method: 'POST',
      body: JSON.stringify({ id: 1, remove: true }),
    });
    assert.equal((await handleContacts(removed, cdeps)).status, 200);
    assert.equal(slotRow(db, 1)!.status, 'open');
    assert.equal(slotRow(db, 1)!.contact_id, null);
  });
});
