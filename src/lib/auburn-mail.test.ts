import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  DARK,
  kindOf,
  oneLine,
  renderAuburnDocument,
  renderNotice,
  renderRecipientConfirm,
  renderRotaReminder,
} from './auburn-mail.ts';
import { buildFormNotification, type CleanFormSubmission } from './church-form.ts';
import { buildNotification } from './contact-submission.ts';
import { rsvpConfirmationEmail, whenWords } from './mail-rsvp.ts';
import { confirmationEmail as signupEmail } from './mail-subscribe.ts';
import { pickRsvpEvent, rsvpIcs } from './rsvp-calendar.ts';
import { brandFromConfig } from './mail-template.ts';

/** The previews that lead with one of the church's own pictures. */
const HERO_IDS = ['signup', 'issue', 'rsvp-going', 'rsvp-waitlist'];
const BAD = `<script>alert(1)</script><img src=x onerror=alert(1)>"'&`;
const SITE = 'First Baptist Church of Auburn';

/** The hidden inbox-preview line, without its padding. */
const preheader = (html: string) =>
  /<div style="display:none[^>]*>([\s\S]*?)(?:&#847;|<\/div>)/.exec(html)?.[1] ?? '';

/** Every picture in the email. */
const images = (html: string) => html.match(/<img [^>]*>/g) ?? [];

/** The header lockup, with the church's name as its alt text, and no other picture. */
const onlyTheLockup = (html: string) => {
  const found = images(html);
  assert.equal(found.length, 1, 'the lockup and nothing else');
  assert.match(found[0], /\/email\/email-lockup\.png/);
  assert.match(found[0], /alt="First Baptist Church of Auburn"/);
};

const noRawHtml = (html: string) => {
  assert.doesNotMatch(html, /<script/i);
  assert.doesNotMatch(html, /<img src=x/i);
};

const submission = (over: Partial<CleanFormSubmission> = {}): CleanFormSubmission => ({
  formId: 'f',
  name: 'Ruth Example',
  email: 'ruth@example.org',
  anonymous: false,
  answers: [{ label: 'How can we pray for you?', value: 'Surgery on Thursday' }],
  turnstileToken: null,
  ...over,
});

describe('the contact form notice', () => {
  const clean = {
    name: `Ada ${BAD}`,
    email: 'ada@example.com',
    subject: BAD,
    message: `First line\n${BAD}`,
    turnstileToken: null,
  };

  it('escapes everything the visitor typed', () => {
    const n = buildNotification(clean, SITE);
    noRawHtml(n.html);
    assert.match(n.html, /First line<br>&lt;script&gt;/);
    onlyTheLockup(n.html);
  });

  it('keeps the message out of the subject and the preview line', () => {
    const n = buildNotification(
      { ...clean, name: 'Ada', subject: 'A visit', message: 'private words' },
      SITE,
    );
    assert.equal(n.subject, 'Contact form: Ada (A visit)');
    assert.doesNotMatch(preheader(n.html), /private words/);
    assert.match(n.text, /private words/);
  });

  it('gives a reply button and a plain-text twin', () => {
    const n = buildNotification({ ...clean, name: 'Ada Byron', subject: 'A visit' }, SITE);
    assert.match(n.html, /href="mailto:ada@example\.com\?subject=Re%3A%20A%20visit"/);
    assert.match(n.html, />Reply to Ada</);
    assert.match(n.text, /From: Ada Byron\nEmail: ada@example\.com/);
  });

  it('never puts a line break in the subject', () => {
    const n = buildNotification({ ...clean, name: 'Ada\r\nBcc: x@example.com' }, SITE);
    assert.doesNotMatch(n.subject, /[\r\n]/);
  });

  it('encodes an address that tries to add mail headers to the reply link', () => {
    const n = buildNotification({ ...clean, email: 'a@example.com?bcc=b.co' }, SITE);
    assert.doesNotMatch(n.html, /href="mailto:[^"]*\?bcc=/);
  });
});

describe('the form builder notice', () => {
  it('keeps a prayer request out of the subject and the preview line', () => {
    const n = buildFormNotification(
      { title: 'Send a prayer request', mode: 'prayer' },
      submission(),
      SITE,
    );
    assert.equal(n.subject, 'Prayer request: from Ruth Example');
    assert.doesNotMatch(preheader(n.html), /Surgery|pray for you/);
    assert.match(n.html, /Surgery on Thursday/);
    assert.match(n.html, /as private as the person would expect/);
    assert.equal(n.replyTo, 'ruth@example.org');
  });

  it('keeps answers out of the preview line on any other form too', () => {
    const n = buildFormNotification(
      { title: 'Plan a visit', mode: 'standard' },
      submission(),
      SITE,
    );
    assert.doesNotMatch(preheader(n.html), /Surgery/);
    assert.match(preheader(n.html), /Plan a visit/);
  });

  it('has no reply address or button when sent without a name', () => {
    const n = buildFormNotification(
      { title: 'Prayer', mode: 'prayer' },
      submission({ anonymous: true, name: '', email: '' }),
      SITE,
    );
    assert.equal(n.replyTo, null);
    assert.doesNotMatch(n.html, /mailto:|>Reply/);
    assert.match(n.html, /Sent without a name/);
    assert.match(n.html, /no way to write back/);
  });

  it('turns a phone answer into a call link', () => {
    const n = buildFormNotification(
      { title: 'Prayer', mode: 'prayer' },
      submission({
        anonymous: true,
        name: '',
        email: '',
        answers: [{ label: 'Your phone number', value: '(513) 555-0100' }],
      }),
      SITE,
    );
    assert.match(n.html, /href="tel:5135550100"/);
    assert.match(n.html, />Call them</);
  });

  it('escapes labels, answers, ticked choices and the form title', () => {
    const n = buildFormNotification(
      { title: BAD, mode: 'standard' },
      submission({
        name: BAD,
        answers: [
          { label: BAD, value: BAD },
          { label: 'Tick', value: BAD, kind: 'multi', values: [BAD] },
        ],
      }),
      BAD,
    );
    noRawHtml(n.html);
  });
});

describe('block emails', () => {
  const doc = {
    brand: brandFromConfig({}, SITE, 'https://example.org'),
    preheader: 'One line',
    title: BAD,
    blocks: [
      { kind: 'paragraph' as const, text: BAD },
      { kind: 'note' as const, heading: BAD, text: BAD },
      { kind: 'button' as const, label: BAD, url: 'javascript:alert(1)' },
      {
        kind: 'items' as const,
        heading: BAD,
        items: [{ title: BAD, meta: BAD, text: BAD, url: 'javascript:alert(1)' }],
      },
    ],
    footer: {
      address: `1 Main St\nTown, OH`,
      reason: BAD,
      unsubscribeUrl: 'https://example.org/u?t=a&b=1',
    },
  };

  it('escapes every block and drops unsafe links', () => {
    const { html } = renderAuburnDocument(doc);
    noRawHtml(html);
    assert.doesNotMatch(html, /javascript:/);
    assert.match(html, /href="https:\/\/example\.org\/u\?t=a&amp;b=1"/);
    assert.match(html, /1 Main St<br>Town, OH/);
    // It has an unsubscribe link, so it is a newsletter: the lockup, then the sanctuary.
    assert.equal(images(html).length, 2);
    assert.match(images(html)[0] ?? '', /email-lockup\.png/);
  });

  it('has a text twin with the address on its own lines', () => {
    const { text } = renderAuburnDocument(doc);
    assert.match(text, /1 Main St\nTown, OH/);
    assert.match(text, /Unsubscribe: https:\/\/example\.org\/u/);
  });

  it('declares both color schemes and is built from tables', () => {
    const { html } = renderAuburnDocument(doc);
    assert.match(html, /name="color-scheme" content="light dark"/);
    assert.match(html, /role="presentation"/);
    assert.doesNotMatch(html, /box-shadow|display:\s*(flex|grid)/);
  });
});

describe('small things', () => {
  it('escapes the confirm-this-address email', () => {
    const n = renderRecipientConfirm({
      siteName: BAD,
      keyName: BAD,
      link: 'https://example.org/api/form-recipient/confirm/?t=abc',
      days: 7,
    });
    noRawHtml(n.html);
    assert.match(n.text, /confirm\/\?t=abc/);
    assert.doesNotMatch(n.subject, /[\r\n]/);
  });

  it('uses no em dash in its own words', () => {
    const n = renderNotice({
      label: 'Contact form',
      name: '',
      fields: [],
      replySubject: 'x',
      preheader: 'x',
      source: 'x',
    });
    assert.doesNotMatch(n.html + n.text, /—/);
  });

  it('caps a long subject', () => {
    assert.equal(oneLine('a'.repeat(300)).length, 120);
  });
});

describe('the preview wall', () => {
  it('draws every email the site sends, each with a text twin and a preview line', async () => {
    const { previewEmails } = await import('./mail-preview.ts');
    const list = previewEmails({
      brand: brandFromConfig({}, SITE, 'https://example.org'),
      address: '1 Main St\nTown, OH',
      listName: 'the newsletter',
      timeZone: 'America/New_York',
    });
    assert.equal(list.length, 10);
    for (const e of list) {
      assert.ok(e.subject && e.text.length > 40, e.id);
      assert.ok(preheader(e.html).length > 5, `${e.id} has a preview line`);
      assert.match(e.html, /email-lockup\.png/, `${e.id} has the lockup`);
      assert.equal(images(e.html).length, HERO_IDS.includes(e.id) ? 2 : 1, `${e.id} pictures`);
      assert.doesNotMatch(e.html + e.text + e.subject, /—/, `${e.id} has no em dash`);
    }
  });
});

describe('event times', () => {
  it('reads in lowercase, the way the rest of the site writes them', () => {
    assert.match(whenWords('2026-10-10T19:00:00Z', 'America/New_York'), /3:00\spm$/);
    assert.match(whenWords('2026-10-10T13:45:00Z', 'America/New_York'), /9:45\sam$/);
  });
});

describe('the email kit (2026-12-13)', () => {
  const brand = brandFromConfig({}, SITE, 'https://example.org');
  const base = {
    brand,
    preheader: 'x',
    title: 'Hello',
    blocks: [
      { kind: 'paragraph' as const, text: 'Some words.' },
      { kind: 'button' as const, label: 'Press me', url: 'https://example.org/go' },
    ],
    footer: {
      address: '4241 Hamilton-Scipio Rd\nSundays: 10:00 am',
      reason: 'You asked for this.',
    },
  };
  const newsletter = () =>
    renderAuburnDocument({
      ...base,
      footer: { ...base.footer, unsubscribeUrl: 'https://example.org/u' },
    });

  it('maps every colored class to a dark color, for the media query and Outlook.com', () => {
    const { html } = newsletter();
    assert.match(html, /@media \(prefers-color-scheme: dark\)/);
    assert.match(html, /name="color-scheme" content="light dark"/);
    for (const k of Object.keys(DARK)) {
      assert.match(html, new RegExp(`\\.${k}\\{`), `${k} in the media query`);
    }
    assert.match(html, /\[data-ogsc\] \.a-ink\{color:/);
    assert.match(html, /\[data-ogsb\] \.a-panel\{background-color:/);
    // Every class the dark map names is used by the markup, and the reverse.
    for (const k of [
      'a-ground',
      'a-panel',
      'a-ink',
      'a-head',
      'a-link',
      'a-rule',
      'a-btn',
      'a-btn-t',
    ]) {
      assert.match(html, new RegExp(`class="[^"]*\\b${k}\\b`), `${k} is worn`);
    }
  });

  it('avoids pure white and pure black (Gmail inverts them badly)', () => {
    const { html } = newsletter();
    const body = html.replace(/<style>[\s\S]*?<\/style>/, '');
    assert.doesNotMatch(body, /#fff(fff)?\b/i);
    assert.doesNotMatch(body, /#000(000)?\b/i);
  });

  it('has a bulletproof button: a VML shape for Outlook, a table button for the rest', () => {
    const { html } = newsletter();
    assert.match(html, /<!--\[if mso\]><v:roundrect[^>]*href="https:\/\/example\.org\/go"/);
    assert.match(html, /<w:anchorlock\/>/);
    assert.match(
      html,
      /<!--\[if !mso\]><!-->[\s\S]*class="a-btn-t"[\s\S]*Press me[\s\S]*<!--<!\[endif\]-->/,
    );
    assert.match(html, /xmlns:v="urn:schemas-microsoft-com:vml"/);
  });

  it('puts the lockup in the header and the sanctuary on a newsletter, with sizes and alt text', () => {
    const { html } = newsletter();
    const found = images(html);
    assert.equal(found.length, 2);
    assert.match(
      found[0],
      /src="https:\/\/example\.org\/email\/email-lockup\.png"[^>]*width="300"[^>]*height="60"/,
    );
    assert.match(
      found[1],
      /src="https:\/\/example\.org\/email\/hero-sanctuary\.jpg"[^>]*width="600"[^>]*height="300"[^>]*alt="The front of the sanctuary/,
    );
  });

  it('has no picture beyond the lockup on a plain notice to the church', () => {
    const n = buildNotification(
      { name: 'Ada', email: 'a@example.com', subject: 'Hi', message: 'm', turnstileToken: null },
      SITE,
    );
    assert.equal(images(n.html).length, 1);
  });

  it('knows each email from the real builders', () => {
    assert.equal(
      kindOf(
        newsletter().html
          ? { ...base, footer: { ...base.footer, unsubscribeUrl: 'https://x.org/u' } }
          : base,
      ),
      'newsletter',
    );
    const event = {
      key: 'p:b',
      name: 'Fall festival',
      startsAt: '2026-10-10T19:00:00Z',
      where: 'The lawn',
      capacity: null,
      waitlist: true,
      closesAt: null,
      maxParty: 4,
      questions: [],
      confirmationNote: '',
    };
    const reply = { name: 'Ruth Example', email: 'r@example.org', partySize: 2, answers: [] };
    const o = {
      brand,
      address: 'a',
      timeZone: 'America/New_York',
      pageUrl: 'https://example.org/events/',
    };
    const going = rsvpConfirmationEmail(event, reply, 'going', o);
    const wait = rsvpConfirmationEmail(event, reply, 'waitlist', o);
    assert.match(going.html, /hero-building\.jpg/);
    assert.match(
      going.html,
      /href="https:\/\/example\.org\/api\/rsvp-calendar\/\?event=Fall%20festival"/,
    );
    assert.match(going.text, /rsvp-calendar\/\?event=Fall%20festival/);
    assert.match(wait.html, /hero-building\.jpg/);
    assert.doesNotMatch(wait.html, /rsvp-calendar/);
    const list = {
      db: null,
      mailer: null,
      secret: null,
      origin: 'https://example.org',
      brand,
      address: 'a',
      listName: 'the list',
    };
    const signup = signupEmail(list, 'https://example.org/c?t=1', 'Ruth');
    assert.match(signup.html, /hero-sanctuary\.jpg/);
  });

  it('writes the footer from the facts it is given, with a plain-text twin', () => {
    const { html, text } = newsletter();
    assert.match(
      html,
      /First Baptist Church of Auburn<br>4241 Hamilton-Scipio Rd<br>Sundays: 10:00 am/,
    );
    assert.match(html, /You asked for this\./);
    assert.match(html, />Unsubscribe<\/a>, one click/);
    assert.match(text, /4241 Hamilton-Scipio Rd\nSundays: 10:00 am/);
    assert.match(text, /Unsubscribe: https:\/\/example\.org\/u/);
    assert.match(text, /Press me:\nhttps:\/\/example\.org\/go/);
  });
});

describe('the RSVP calendar file', () => {
  const event = {
    key: 'page-1:blk',
    name: 'Fall festival',
    startsAt: '2026-10-10T19:00:00Z',
    where: 'The church lawn',
    capacity: null,
    waitlist: false,
    closesAt: null,
    maxParty: 4,
    questions: [],
    confirmationNote: '',
  };

  it('keeps one stable UID, so a second download updates the same entry', () => {
    const a = rsvpIcs(event, new Date('2026-09-01T00:00:00Z'), 'https://firstauburn.org');
    const b = rsvpIcs(
      { ...event, startsAt: '2026-10-10T20:00:00Z' },
      new Date('2026-09-05T00:00:00Z'),
      'https://firstauburn.org',
    );
    const uid = (s: string | null) => /UID:(.+)\r\n/.exec(s ?? '')?.[1];
    assert.equal(uid(a), 'rsvp-page-1-blk@firstauburn.org');
    assert.equal(uid(a), uid(b));
    assert.match(a ?? '', /SUMMARY:Fall festival/);
    assert.match(a ?? '', /LOCATION:The church lawn/);
    assert.match(a ?? '', /DTSTART:20261010T190000Z/);
  });

  it('gives nothing for an event with no start time', () => {
    assert.equal(
      rsvpIcs({ ...event, startsAt: null }, new Date(), 'https://firstauburn.org'),
      null,
    );
  });

  it('picks the next event of that name, else the latest', () => {
    const block = (key: string, startsAt: string) => ({
      _key: key,
      eventName: 'Fall festival',
      startsAt,
    });
    const rows = [
      {
        _id: 'p',
        blocks: [block('old', '2025-10-10T19:00:00Z'), block('new', '2026-10-10T19:00:00Z')],
      },
    ];
    assert.equal(pickRsvpEvent(rows, Date.parse('2026-01-01'))?.key, 'p:new');
    assert.equal(pickRsvpEvent(rows, Date.parse('2027-01-01'))?.key, 'p:new');
    assert.equal(pickRsvpEvent([], 0), null);
  });
});

describe('the rota reminder (2026-12-13)', () => {
  const mail = renderRotaReminder({
    firstName: 'Martha',
    role: 'Greeter <b>',
    dateLabel: 'Sunday, December 20',
    service: 'Wednesday Bible study at 6:00 pm',
    acceptUrl: 'https://example.org/api/rota/respond/?t=x&a=accept',
    declineUrl: 'https://example.org/api/rota/respond/?t=x&a=decline',
    replyTo: 'office@example.org',
  });
  it('says the role, the date and the service, with one brick button and a plain decline link', () => {
    assert.match(mail.subject, /You're serving: Greeter <b>, Sunday, December 20/);
    assert.match(mail.html, /Greeter &lt;b&gt;/);
    assert.doesNotMatch(mail.html, /Greeter <b>/);
    assert.match(mail.html, /Wednesday Bible study at 6:00 pm/);
    assert.match(mail.text, /for Wednesday Bible study at 6:00 pm on Sunday, December 20/);
    assert.equal((mail.html.match(/class="a-btn-t"/g) ?? []).length, 1);
    assert.match(mail.html, /a=decline/);
    assert.match(mail.text, /a=accept/);
    assert.doesNotMatch(mail.html + mail.text + mail.subject, /—/);
  });
});
