// Safe to edit by hand (the words especially)
// =============================================================================
// auburn-mail - how every email from this site looks ("Auburn classic")
// =============================================================================
// One shell for all of them: cream ground, a brown header with the church mark,
// a brick course rule, one flat panel with a hairline border, at most one brick
// button, Georgia for headings (mail apps do not load the site's fonts) and a
// system sans at 17px for reading. Colors come from brand/brand.config.json.
//
// Who calls it:
//   mail-skin.ts        newsletter, "please confirm", RSVP, the contact form's
//                       notification and "confirm this address"
//   church-form.ts      the form builder's notifications (prayer request etc.)
// Preview them all at /styleguide/emails/.
//
// EMAIL IS NOT A BROWSER. Tables for layout, every style inline, bgcolor beside
// every background, so Outlook draws it and an app that forces dark colors still
// gets a text color and a background together. Light only. The one picture is
// the church mark, with alt text, beside the church's name in words.
//
// Pure, and every renderer escapes what it is given: visitors type these words.
// Imports are relative with .ts endings so node --test can load it.
// =============================================================================
import brandConfig from '../../brand/brand.config.json' with { type: 'json' };
import type { MailBlock, MailDocument, MailItem } from './mail-template.ts';

const light = brandConfig.palette.light;

export const COLORS = {
  ground: light['--background'],
  panel: light['--card'],
  brown: brandConfig.palette.theme['--color-accent'],
  ink: light['--foreground'],
  muted: light['--muted-foreground'],
  brick: light['--primary'],
  onBrick: light['--primary-foreground'],
  line: light['--border'],
  soft: light['--muted'],
} as const;
const C = COLORS;

const SITE_NAME = brandConfig.name;
const SITE_URL = `https://${brandConfig.domain}`;

const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const SERIF = "'Young Serif', Georgia, 'Times New Roman', serif";

const TABLE = 'role="presentation" cellpadding="0" cellspacing="0" border="0"';
const WRAP = 'word-break:break-word;overflow-wrap:anywhere;';
const P = `margin:0 0 16px;font-family:${SANS};font-size:17px;line-height:1.55;color:${C.ink};${WRAP}`;
const SMALL = `font-family:${SANS};font-size:14px;line-height:1.5;color:${C.muted};${WRAP}`;

export function esc(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** For subject lines and preheaders: no line breaks, and not a novel. */
export function oneLine(value: string, max = 120): string {
  const s = value.replace(/\s+/g, ' ').trim();
  return s.length > max ? `${s.slice(0, max - 3).trimEnd()}...` : s;
}

/** Only web, mail and phone links go into an email; anything else is dropped. */
function safeHref(url: string | undefined | null): string | null {
  const u = (url ?? '').trim();
  return /^(https?:\/\/|mailto:|tel:)/i.test(u) ? u : null;
}

/** Escaped, with the writer's own line breaks kept. */
const lines = (text: string) => esc(text).replace(/\r?\n/g, '<br>');

const paragraphs = (text: string) =>
  text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

// -----------------------------------------------------------------------------
// Pieces
// -----------------------------------------------------------------------------

const link = (href: string, label: string) =>
  `<a href="${esc(href)}" style="color:${C.brick};text-decoration:underline;${WRAP}">${esc(label)}</a>`;

const para = (text: string) => `<p style="${P}">${lines(text)}</p>`;

const heading = (text: string) =>
  `<h2 style="margin:26px 0 10px;font-family:${SERIF};font-size:21px;line-height:1.3;font-weight:400;color:${C.brown};${WRAP}">${esc(text)}</h2>`;

/** The one brick button. The whole brick surface is the link. */
function button(label: string, url: string): string {
  const href = safeHref(url);
  if (!href) return '';
  return `<table ${TABLE} style="margin:6px 0 22px;"><tr><td align="center" bgcolor="${C.brick}" style="background-color:${C.brick};border-radius:4px;"><a href="${esc(href)}" style="display:inline-block;padding:15px 26px;font-family:${SANS};font-size:17px;line-height:1.3;font-weight:700;color:${C.onBrick};text-decoration:none;">${esc(label)}</a></td></tr></table>`;
}

/** A tinted panel with a brick edge: a closing note, a privacy reminder. */
function note(text: string, title?: string): string {
  return `<table ${TABLE} width="100%" style="margin:6px 0 18px;"><tr><td bgcolor="${C.soft}" style="background-color:${C.soft};border-left:4px solid ${C.brick};padding:14px 16px 2px;">${
    title ? `<p style="${P}margin-bottom:6px;font-weight:700;">${esc(title)}</p>` : ''
  }${paragraphs(text)
    .map((t) => `<p style="${P}margin-bottom:12px;">${lines(t)}</p>`)
    .join('')}</td></tr></table>`;
}

function itemRows(items: MailItem[]): string {
  const rows = items
    .map((it) => {
      const url = safeHref(it.url);
      return `<tr><td style="padding:14px 0;border-top:1px solid ${C.line};">${
        it.meta ? `<p style="margin:0 0 4px;${SMALL}">${esc(it.meta)}</p>` : ''
      }<p style="margin:0;font-family:${SANS};font-size:18px;line-height:1.4;font-weight:700;color:${C.ink};${WRAP}">${
        url ? link(url, it.title) : esc(it.title)
      }</p>${it.text ? `<p style="${P}margin:6px 0 0;">${lines(it.text)}</p>` : ''}${
        url && it.linkLabel
          ? `<p style="${P}margin:6px 0 0;font-size:16px;">${link(url, it.linkLabel)}</p>`
          : ''
      }</td></tr>`;
    })
    .join('');
  return `<table ${TABLE} width="100%" style="margin:0 0 10px;">${rows}</table>`;
}

/** A run of brick, one course high, with mortar gaps. */
function courseRule(): string {
  const brick = `<td width="11%" bgcolor="${C.brick}" style="background-color:${C.brick};height:7px;line-height:7px;font-size:1px;">&nbsp;</td>`;
  const gap = `<td width="3" style="width:3px;line-height:7px;font-size:1px;">&nbsp;</td>`;
  return `<table ${TABLE} width="100%" bgcolor="${C.ground}" style="background-color:${C.ground};"><tr>${Array(9).fill(brick).join(gap)}</tr></table>`;
}

// -----------------------------------------------------------------------------
// The shell
// -----------------------------------------------------------------------------

interface Shell {
  title: string;
  /** The hidden line an inbox shows after the subject. Never a visitor's words. */
  preheader?: string;
  /** A small brick label over the title ("Contact form"). */
  label?: string;
  /** Already-escaped HTML for the panel, under the title. */
  body: string;
  /** Already-escaped HTML for the quiet lines under the panel. */
  foot: string;
  siteName?: string;
  siteUrl?: string;
}

/** Fills the inbox preview, so it cannot pull in the first words of the body. */
const PAD = '&#847;&zwnj;&nbsp;'.repeat(120);

export function shell(s: Shell): string {
  const siteName = s.siteName || SITE_NAME;
  const siteUrl = (s.siteUrl || SITE_URL).replace(/\/+$/, '');
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="format-detection" content="telephone=no,date=no,address=no">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${esc(s.title)}</title>
<style>
  :root { color-scheme: light; supported-color-schemes: light; }
  body { margin:0; padding:0; width:100% !important; -webkit-text-size-adjust:100%; }
  @media (max-width: 480px) { .a-out { padding:0 !important; } .a-pad { padding-left:18px !important; padding-right:18px !important; } }
</style>
</head>
<body bgcolor="${C.ground}" style="margin:0;padding:0;background-color:${C.ground};">
${s.preheader ? `<div style="display:none;max-height:0;max-width:0;overflow:hidden;opacity:0;mso-hide:all;font-size:1px;line-height:1px;color:${C.ground};">${esc(s.preheader)}${PAD}</div>` : ''}
<table ${TABLE} width="100%" bgcolor="${C.ground}" style="background-color:${C.ground};">
<tr><td class="a-out" align="center" style="padding:20px 10px;">
<!--[if mso]><table ${TABLE} width="600"><tr><td><![endif]-->
<table ${TABLE} width="100%" style="width:100%;max-width:600px;text-align:left;">
<tr><td class="a-pad" bgcolor="${C.brown}" style="background-color:${C.brown};padding:16px 24px;">
<table ${TABLE}><tr>
<td width="52" height="52" align="center" valign="middle" bgcolor="${C.ground}" style="width:52px;height:52px;background-color:${C.ground};border-radius:4px;"><a href="${esc(siteUrl)}/"><img src="${esc(siteUrl)}/apple-touch-icon.png" width="44" height="44" alt="Church mark" style="display:block;border:0;width:44px;height:44px;font-family:${SANS};font-size:10px;color:${C.brown};"></a></td>
<td valign="middle" style="padding-left:14px;font-family:${SERIF};font-size:19px;line-height:1.3;color:${C.ground};"><a href="${esc(siteUrl)}/" style="color:${C.ground};text-decoration:none;">${esc(siteName)}</a></td>
</tr></table>
</td></tr>
<tr><td>${courseRule()}</td></tr>
<tr><td class="a-pad" bgcolor="${C.panel}" style="background-color:${C.panel};border:1px solid ${C.line};padding:26px 24px 10px;">
${s.label ? `<p style="margin:0 0 6px;font-family:${SANS};font-size:15px;line-height:1.4;font-weight:700;color:${C.brick};${WRAP}">${esc(s.label)}</p>` : ''}
<h1 style="margin:0 0 18px;font-family:${SERIF};font-size:27px;line-height:1.25;font-weight:400;color:${C.brown};${WRAP}">${esc(s.title)}</h1>
${s.body}
</td></tr>
<tr><td class="a-pad" style="padding:18px 24px 8px;">
${s.foot}
</td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr>
</table>
</body>
</html>`;
}

const footLine = (html: string) => `<p style="margin:0 0 8px;${SMALL}">${html}</p>`;

// -----------------------------------------------------------------------------
// Block emails: newsletter, "please confirm", RSVP (mail-template's documents)
// -----------------------------------------------------------------------------

function blockHtml(b: MailBlock): string {
  switch (b.kind) {
    case 'heading':
      return heading(b.text);
    case 'paragraph':
      return paragraphs(b.text).map(para).join('');
    case 'note':
      return note(b.text, b.heading);
    case 'button':
      return button(b.label, b.url);
    case 'items':
      if (!b.items.length) return '';
      return `${b.heading ? heading(b.heading) : ''}${itemRows(b.items)}`;
  }
}

function blockText(b: MailBlock): string {
  switch (b.kind) {
    case 'heading':
      return b.text.toUpperCase();
    case 'paragraph':
      return paragraphs(b.text).join('\n\n');
    case 'note':
      return [b.heading, ...paragraphs(b.text)].filter(Boolean).join('\n\n');
    case 'button':
      return safeHref(b.url) ? `${b.label}:\n${b.url}` : '';
    case 'items': {
      if (!b.items.length) return '';
      const entries = b.items.map((it) =>
        [
          `* ${it.title}${it.meta ? ` (${it.meta})` : ''}`,
          it.text ? `  ${it.text.replace(/\n/g, '\n  ')}` : '',
          safeHref(it.url) ? `  ${it.url}` : '',
        ]
          .filter(Boolean)
          .join('\n'),
      );
      return [b.heading?.toUpperCase(), ...entries].filter(Boolean).join('\n\n');
    }
  }
}

/** Parts of a text email, one blank line between them. */
const joinText = (parts: Array<string | false | null | undefined>) =>
  parts.filter(Boolean).join('\n\n').trim();

export function renderAuburnDocument(doc: MailDocument): { html: string; text: string } {
  const { brand, footer } = doc;
  const web = safeHref(footer.webUrl);
  const unsub = safeHref(footer.unsubscribeUrl);
  const html = shell({
    title: doc.title,
    preheader: doc.preheader,
    siteName: brand.siteName,
    siteUrl: brand.siteUrl,
    body: doc.blocks.map(blockHtml).join('\n'),
    foot: [
      web ? footLine(link(web, 'Read this on the website')) : '',
      footLine(esc(footer.reason)),
      footLine(`${esc(brand.siteName)}<br>${lines(footer.address)}`),
      unsub ? footLine(`${link(unsub, 'Unsubscribe')}, one click, no questions.`) : '',
    ].join(''),
  });
  const text = joinText([
    brand.siteName,
    doc.title,
    ...doc.blocks.map(blockText),
    '--',
    web && `Read this on the website: ${web}`,
    footer.reason,
    `${brand.siteName}\n${footer.address}`,
    unsub && `Unsubscribe: ${unsub}`,
  ]);
  return { html, text };
}

// -----------------------------------------------------------------------------
// Notices to the church: who, what they asked, how to reply, which form
// -----------------------------------------------------------------------------

export interface NoticeField {
  label: string;
  value: string;
  /** Ticked choices, listed one per line. */
  values?: string[];
}

export interface Notice {
  /** "Contact form", "Prayer request", the form's title. */
  label: string;
  /** The visitor's name, or '' when they sent none. */
  name: string;
  email?: string;
  fields: NoticeField[];
  /** For the reply's subject line. */
  replySubject: string;
  preheader: string;
  /** "Sent from the contact form on <site>." */
  source: string;
  privateNote?: string;
  siteName?: string;
}

const PHONE_LABEL = /phone|number/i;
const PHONE_VALUE = /^[\d\s()+.-]{7,25}$/;

/** Encoded, so a typed address cannot add a subject, copy or body to the link. */
const mailHref = (address: string) => `mailto:${encodeURIComponent(address).replace('%40', '@')}`;

const telHref = (v: string) => `tel:${v.replace(/[^\d+]/g, '')}`;

export function renderNotice(n: Notice): { html: string; text: string } {
  const email = n.email?.trim() ?? '';
  const phone = n.fields.find((f) => PHONE_LABEL.test(f.label) && PHONE_VALUE.test(f.value))?.value;
  const title = n.name || 'Sent without a name';
  const first = n.name.split(/\s+/)[0];
  const mailto = email
    ? `${mailHref(email)}?subject=${encodeURIComponent(`Re: ${oneLine(n.replySubject)}`)}`
    : '';

  const reach = [
    email ? `Email: ${link(mailHref(email), email)}` : '',
    phone ? `Phone: ${link(telHref(phone), phone)}` : '',
  ].filter(Boolean);
  const action = mailto
    ? button(first ? `Reply to ${first}` : 'Reply', mailto)
    : phone
      ? button(first ? `Call ${first}` : 'Call them', telHref(phone))
      : '';

  const fields = n.fields
    .map((f) => {
      const value = f.values
        ? `<ul style="margin:0;padding-left:22px;">${f.values.map((v) => `<li>${esc(v)}</li>`).join('')}</ul>`
        : lines(f.value);
      return `<tr><td style="padding:14px 0 12px;border-top:1px solid ${C.line};"><p style="margin:0 0 4px;${SMALL}">${esc(f.label)}</p><div style="font-family:${SANS};font-size:17px;line-height:1.55;color:${C.ink};${WRAP}">${value}</div></td></tr>`;
    })
    .join('');

  const html = shell({
    title,
    label: n.label,
    preheader: n.preheader,
    siteName: n.siteName,
    body: [
      reach.length
        ? `<p style="${P}">${reach.join('<br>')}</p>`
        : para('There is no email or phone number, so there is no way to write back.'),
      action,
      `<table ${TABLE} width="100%" style="table-layout:fixed;width:100%;margin:0 0 12px;">${fields}</table>`,
      n.privateNote ? note(n.privateNote) : '',
    ].join('\n'),
    foot: footLine(esc(n.source)),
  });

  const text = joinText([
    n.label,
    [
      `From: ${title}`,
      email ? `Email: ${email}` : '',
      phone ? `Phone: ${phone}` : '',
      !email && !phone ? 'No email or phone number to write back to.' : '',
    ]
      .filter(Boolean)
      .join('\n'),
    ...n.fields.map(
      (f) => `${f.label}\n${f.values ? f.values.map((v) => `- ${v}`).join('\n') : f.value}`,
    ),
    n.privateNote,
    n.source,
  ]);

  return { html, text };
}

// -----------------------------------------------------------------------------
// "Confirm this address" (where form messages go)
// -----------------------------------------------------------------------------

export function renderRecipientConfirm(o: {
  siteName: string;
  keyName: string;
  link: string;
  days: number;
}): { subject: string; text: string; html: string } {
  const what = o.keyName ? `"${o.keyName}" messages` : 'messages';
  const why = `Someone who looks after the ${o.siteName} website asked for its ${what} to be sent to this address.`;
  const ask = 'If that is right, press the button, then press "Yes, send them to me".';
  const expiry = `The link works for ${o.days} days. If you were not expecting this, ignore it and nothing will change.`;
  const href = safeHref(o.link);
  return {
    subject: oneLine(`Please confirm: website ${what} for ${o.siteName}`),
    html: shell({
      title: 'Confirm this address',
      preheader: 'One step before website messages come here.',
      siteName: o.siteName,
      body: [
        para(why),
        para(ask),
        button('Confirm this address', o.link),
        href
          ? `<p style="margin:0 0 16px;${SMALL}">Button not working? Copy this link into your browser:<br>${link(href, href)}</p>`
          : '',
        `<p style="margin:0 0 16px;${SMALL}">${esc(expiry)}</p>`,
      ].join(''),
      foot: footLine(`Sent by the ${esc(o.siteName)} website.`),
    }),
    text: joinText([why, ask, o.link, expiry]),
  };
}
