import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  oneLine,
  renderAuburnDocument,
  renderNotice,
  renderRecipientConfirm,
} from './auburn-mail.ts';
import { buildFormNotification, type CleanFormSubmission } from './church-form.ts';
import { buildNotification } from './contact-submission.ts';
import { whenWords } from './mail-rsvp.ts';
import { brandFromConfig } from './mail-template.ts';

const BAD = `<script>alert(1)</script><img src=x onerror=alert(1)>"'&`;
const SITE = 'First Baptist Church of Auburn';

/** The hidden inbox-preview line, without its padding. */
const preheader = (html: string) =>
  /<div style="display:none[^>]*>([\s\S]*?)(?:&#847;|<\/div>)/.exec(html)?.[1] ?? '';

/** Every picture in the email. */
const images = (html: string) => html.match(/<img [^>]*>/g) ?? [];

const onlyTheMark = (html: string) => {
  const found = images(html);
  assert.equal(found.length, 1, 'the church mark and nothing else');
  assert.match(found[0], /apple-touch-icon\.png/);
  assert.match(found[0], /alt="Church mark"/);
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
    onlyTheMark(n.html);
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
    onlyTheMark(html);
  });

  it('has a text twin with the address on its own lines', () => {
    const { text } = renderAuburnDocument(doc);
    assert.match(text, /1 Main St\nTown, OH/);
    assert.match(text, /Unsubscribe: https:\/\/example\.org\/u/);
  });

  it('is light only and built from tables', () => {
    const { html } = renderAuburnDocument(doc);
    assert.match(html, /name="color-scheme" content="light"/);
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
    assert.equal(list.length, 9);
    for (const e of list) {
      assert.ok(e.subject && e.text.length > 40, e.id);
      assert.ok(preheader(e.html).length > 5, `${e.id} has a preview line`);
      onlyTheMark(e.html);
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
