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
// gets a text color and a background together.
//
// PICTURES (2026-12-13, all hosted on the site under /email/, built by
// scripts/build-email-assets.mjs, every one with width, height and alt text):
//   header   the reversed lockup (mark + name) as a 2x PNG on the header's brown
//   hero     600px wide, only on the newsletter, "please confirm" and RSVP email, and
//            only the church's OWN building or sanctuary, never stock, never children.
//            The notices to the church have none.
//
// DARK MODE. Every colored cell wears an a-* class. ONE map (DARK) feeds
// prefers-color-scheme (Apple Mail, iOS Mail, Outlook for Mac), Outlook.com's
// [data-ogsc] / [data-ogsb], and the text colors for Gmail's own inversion: the
// light colors are warm off-whites and near-blacks (never #fff or #000, which
// Gmail inverts harshly), and the white words on the brick button carry Gmail's
// blend fix. The header band is already dark and its picture is opaque, so it
// stays as it is. Outlook for Windows gets a VML button (a real rounded shape).
//
// Which email is which: the shared (PORTABLE) mail files hand over a plain
// document, so kindOf() reads it (an unsubscribe link = newsletter, the RSVP
// wording in the footer = an RSVP, the confirm title = sign-up). auburn-mail.test.ts
// runs the real builders through it, so a change upstream fails a test, not an inbox.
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
// Gmail inverts pure white and pure black badly; these are the warm near-versions.
const PAPER = '#FFFDF9';
const ON_BRICK = '#FFFCF7';
const C = { ...COLORS, panel: PAPER, onBrick: ON_BRICK };

/** The dark palette, by class: the site's dark colors (brand.config.json), warmed for a mail app. */
export const DARK = {
  'a-ground': { bg: '#1A120E' },
  'a-panel': { bg: '#241A15', border: '#3D2E26' },
  'a-soft': { bg: '#2E221C', border: '#E3BFA6' },
  'a-ink': { color: '#F4EFE7' },
  'a-muted': { color: '#C9B8AC' },
  'a-head': { color: '#F4EFE7' },
  'a-link': { color: '#E3BFA6' },
  'a-line': { border: '#3D2E26' },
  'a-rule': { bg: '#B5503A', border: '#1A120E' },
  'a-btn': { bg: '#E3BFA6', border: '#E3BFA6' },
  'a-btn-t': { color: '#2B130B' },
  'a-hero': { border: '#3D2E26' },
} as const satisfies Record<string, { bg?: string; color?: string; border?: string }>;

type DarkRule = { bg?: string; color?: string; border?: string };
function darkCss(): string {
  const rule = (sel: string, v: DarkRule) =>
    `${sel}{${v.bg ? `background-color:${v.bg} !important;` : ''}${v.color ? `color:${v.color} !important;` : ''}${v.border ? `border-color:${v.border} !important;` : ''}}`;
  const all = Object.entries(DARK) as Array<[string, DarkRule]>;
  const media = all.map(([k, v]) => rule(`.${k}`, v)).join('');
  const ogsc = all
    .filter(([, v]) => v.color)
    .map(([k, v]) => rule(`[data-ogsc] .${k}`, { color: v.color }))
    .join('');
  const ogsb = all
    .filter(([, v]) => v.bg || v.border)
    .map(([k, v]) => rule(`[data-ogsb] .${k}`, { bg: v.bg, border: v.border }))
    .join('');
  return `@media (prefers-color-scheme: dark){${media}}\n${ogsc}\n${ogsb}`;
}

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
  `<a class="a-link" href="${esc(href)}" style="color:${C.brick};text-decoration:underline;${WRAP}">${esc(label)}</a>`;

const para = (text: string) => `<p class="a-ink" style="${P}">${lines(text)}</p>`;

const heading = (text: string) =>
  `<h2 class="a-head" style="margin:26px 0 10px;font-family:${SERIF};font-size:21px;line-height:1.3;font-weight:400;color:${C.brown};${WRAP}">${esc(text)}</h2>`;

/**
 * The one brick button. The whole brick surface is the link. Outlook for Windows
 * cannot round or pad an <a>, so it draws a VML rounded rectangle instead (its
 * width follows the words); every other app gets the table button.
 */
function button(label: string, url: string): string {
  const href = safeHref(url);
  if (!href) return '';
  const to = esc(href);
  const width = Math.min(420, Math.max(190, label.length * 11 + 64));
  const vml = `<!--[if mso]><v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="${to}" style="height:52px;v-text-anchor:middle;width:${width}px;" arcsize="8%" stroke="f" fillcolor="${C.brick}"><w:anchorlock/><center style="color:${C.onBrick};font-family:Arial,sans-serif;font-size:17px;font-weight:bold;">${esc(label)}</center></v:roundrect><![endif]-->`;
  const html = `<!--[if !mso]><!--><table ${TABLE} class="a-btn-wrap"><tr><td align="center" class="a-btn" bgcolor="${C.brick}" style="background-color:${C.brick};border:1px solid ${C.brick};border-radius:4px;"><a class="a-btn-t" href="${to}" style="display:inline-block;padding:15px 26px;font-family:${SANS};font-size:17px;line-height:1.3;font-weight:700;color:${C.onBrick};text-decoration:none;"><span class="g-scr"><span class="g-dif">${esc(label)}</span></span></a></td></tr></table><!--<![endif]-->`;
  return `<table ${TABLE} style="margin:6px 0 22px;"><tr><td>${vml}${html}</td></tr></table>`;
}

/** A tinted panel with a brick edge: a closing note, a privacy reminder. */
function note(text: string, title?: string): string {
  return `<table ${TABLE} width="100%" style="margin:6px 0 18px;"><tr><td class="a-soft" bgcolor="${C.soft}" style="background-color:${C.soft};border-left:4px solid ${C.brick};padding:14px 16px 2px;">${
    title ? `<p class="a-ink" style="${P}margin-bottom:6px;font-weight:700;">${esc(title)}</p>` : ''
  }${paragraphs(text)
    .map((t) => `<p class="a-ink" style="${P}margin-bottom:12px;">${lines(t)}</p>`)
    .join('')}</td></tr></table>`;
}

function itemRows(items: MailItem[]): string {
  const rows = items
    .map((it) => {
      const url = safeHref(it.url);
      return `<tr><td class="a-line" style="padding:14px 0;border-top:1px solid ${C.line};">${
        it.meta ? `<p class="a-muted" style="margin:0 0 4px;${SMALL}">${esc(it.meta)}</p>` : ''
      }<p class="a-ink" style="margin:0;font-family:${SANS};font-size:18px;line-height:1.4;font-weight:700;color:${C.ink};${WRAP}">${
        url ? link(url, it.title) : esc(it.title)
      }</p>${it.text ? `<p class="a-ink" style="${P}margin:6px 0 0;">${lines(it.text)}</p>` : ''}${
        url && it.linkLabel
          ? `<p class="a-ink" style="${P}margin:6px 0 0;font-size:16px;">${link(url, it.linkLabel)}</p>`
          : ''
      }</td></tr>`;
    })
    .join('');
  return `<table ${TABLE} width="100%" style="margin:0 0 10px;">${rows}</table>`;
}

/** A run of brick, one course high. Equal cells; the mortar is a border, which no app can squeeze out. */
function courseRule(): string {
  const brick = `<td class="a-rule" bgcolor="${C.brick}" style="background-color:${C.brick};border-right:3px solid ${C.ground};height:7px;line-height:7px;font-size:1px;">&nbsp;</td>`;
  return `<table ${TABLE} width="100%" style="table-layout:fixed;width:100%;"><tr>${brick.repeat(10)}</tr></table>`;
}

// -----------------------------------------------------------------------------
// The shell
// -----------------------------------------------------------------------------

/** Which of the church's own pictures leads an email. Notices have none. */
export type HeroKind = 'sanctuary' | 'building';

const HEROES: Record<HeroKind, { file: string; alt: string }> = {
  sanctuary: {
    file: 'hero-sanctuary.jpg',
    alt: 'The front of the sanctuary at First Baptist Church of Auburn: the pulpit, the flags and the banner over the baptistry',
  },
  building: {
    file: 'hero-building.jpg',
    alt: 'A pencil drawing of the First Baptist Church of Auburn building, with its brick sides, white porch and steeple',
  },
};

interface Shell {
  title: string;
  /** The hidden line an inbox shows after the subject. Never a visitor's words. */
  preheader?: string;
  /** A small brick label over the title ("Contact form"). */
  label?: string;
  /** The church's own picture under the header band (not on notices to the church). */
  hero?: HeroKind;
  /** Already-escaped HTML for the panel, under the title. */
  body: string;
  /** Already-escaped HTML for the quiet lines under the panel. */
  foot: string;
  siteName?: string;
  siteUrl?: string;
}

/** Fills the inbox preview, so it cannot pull in the first words of the body. */
const PAD = '&#847;&zwnj;&nbsp;'.repeat(120);

/** Where the email's pictures live: the site itself, so a changed domain is one config change. */
export const emailAsset = (siteUrl: string, file: string) =>
  `${siteUrl.replace(/\/+$/, '')}/email/${file}`;

export function shell(s: Shell): string {
  const siteName = s.siteName || SITE_NAME;
  const siteUrl = (s.siteUrl || SITE_URL).replace(/\/+$/, '');
  const hero = s.hero
    ? `<tr><td class="a-hero" bgcolor="${C.brown}" style="padding:0;line-height:0;font-size:0;background-color:${C.brown};"><img src="${esc(emailAsset(siteUrl, HEROES[s.hero].file))}" width="600" height="300" alt="${esc(HEROES[s.hero].alt)}" style="display:block;border:0;width:100%;max-width:600px;height:auto;font-family:${SANS};font-size:14px;line-height:1.4;color:${C.ground};"></td></tr>`
    : '';
  return `<!DOCTYPE html>
<html lang="en" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="format-detection" content="telephone=no,date=no,address=no">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${esc(s.title)}</title>
<!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><![endif]-->
<style>
  :root { color-scheme: light dark; supported-color-schemes: light dark; }
  body { margin:0; padding:0; width:100% !important; -webkit-text-size-adjust:100%; }
  a[x-apple-data-detectors] { color:inherit !important; text-decoration:none !important; }
  u + .a-body .g-scr { background:#000; mix-blend-mode:screen; }
  u + .a-body .g-dif { background:#000; mix-blend-mode:difference; }
  @media (max-width: 480px) { .a-out { padding:0 !important; } .a-pad { padding-left:18px !important; padding-right:18px !important; } .a-logo { width:240px !important; height:auto !important; } }
${darkCss()}
</style>
<!--[if mso]><style>td,th,div,p,a,h1,h2,span{font-family:Arial,sans-serif !important;}</style><![endif]-->
</head>
<body class="a-body a-ground" bgcolor="${C.ground}" style="margin:0;padding:0;background-color:${C.ground};">
${s.preheader ? `<div style="display:none;max-height:0;max-width:0;overflow:hidden;opacity:0;mso-hide:all;font-size:1px;line-height:1px;color:${C.ground};">${esc(s.preheader)}${PAD}</div>` : ''}
<table ${TABLE} width="100%" class="a-ground" bgcolor="${C.ground}" style="background-color:${C.ground};">
<tr><td class="a-out" align="center" style="padding:20px 10px;">
<!--[if mso]><table ${TABLE} width="600"><tr><td><![endif]-->
<table ${TABLE} width="100%" style="width:100%;max-width:600px;text-align:left;">
<tr><td class="a-pad" bgcolor="${C.brown}" style="background-color:${C.brown};padding:16px 24px;"><a href="${esc(siteUrl)}/" style="text-decoration:none;color:${C.ground};font-family:${SERIF};font-size:19px;"><img class="a-logo" src="${esc(emailAsset(siteUrl, 'email-lockup.png'))}" width="300" height="60" alt="${esc(siteName)}" style="display:block;border:0;width:300px;max-width:100%;height:auto;font-family:${SERIF};font-size:19px;line-height:1.3;color:${C.ground};"></a></td></tr>
${hero}
<tr><td>${courseRule()}</td></tr>
<tr><td class="a-pad a-panel" bgcolor="${C.panel}" style="background-color:${C.panel};border:1px solid ${C.line};padding:26px 24px 10px;">
${s.label ? `<p class="a-link" style="margin:0 0 6px;font-family:${SANS};font-size:15px;line-height:1.4;font-weight:700;color:${C.brick};${WRAP}">${esc(s.label)}</p>` : ''}
<h1 class="a-head" style="margin:0 0 18px;font-family:${SERIF};font-size:27px;line-height:1.25;font-weight:400;color:${C.brown};${WRAP}">${esc(s.title)}</h1>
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

const footLine = (html: string) => `<p class="a-muted" style="margin:0 0 8px;${SMALL}">${html}</p>`;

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

export type DocKind = 'newsletter' | 'signup' | 'rsvp' | 'other';

/**
 * Which email a plain document is. The shared mail files give no "kind", so the
 * words they always carry say it: a list email has an unsubscribe link, an RSVP
 * says so in its footer, the sign-up confirmation has its own title.
 */
export function kindOf(doc: MailDocument): DocKind {
  if (doc.footer.unsubscribeUrl) return 'newsletter';
  if (/\bRSVP\b/.test(doc.footer.reason)) return 'rsvp';
  if (/^Please confirm your email$/i.test(doc.title)) return 'signup';
  return 'other';
}

/** The church's own picture for each kind: the sanctuary for the list, the building for an RSVP. */
const HERO_FOR: Record<DocKind, HeroKind | undefined> = {
  newsletter: 'sanctuary',
  signup: 'sanctuary',
  rsvp: 'building',
  other: undefined,
};

/** The route that answers with the .ics for an RSVP'd event (src/pages/api/rsvp-calendar.ts). */
export const rsvpCalendarUrl = (siteUrl: string, eventName: string) =>
  `${siteUrl.replace(/\/+$/, '')}/api/rsvp-calendar/?event=${encodeURIComponent(eventName)}`;

/** "See you at <event>" is the signed-up title (a waiting-list email has no date to add). */
const signedUpFor = (title: string) => /^See you at (.+)$/.exec(title)?.[1] ?? null;

export function renderAuburnDocument(doc: MailDocument): { html: string; text: string } {
  const { brand, footer } = doc;
  const web = safeHref(footer.webUrl);
  const unsub = safeHref(footer.unsubscribeUrl);
  const kind = kindOf(doc);
  const event = kind === 'rsvp' ? signedUpFor(doc.title) : null;
  const calendar = event ? rsvpCalendarUrl(brand.siteUrl, event) : null;
  // The calendar link rides just after the event-page button, or at the end of the panel.
  const calendarHtml = calendar
    ? `<p class="a-ink" style="${P}">${link(calendar, 'Add it to my calendar')} (a calendar file; if the date changes, opening it again updates the same entry).</p>`
    : '';
  const html = shell({
    title: doc.title,
    preheader: doc.preheader,
    hero: HERO_FOR[kind],
    siteName: brand.siteName,
    siteUrl: brand.siteUrl,
    body: doc.blocks.map(blockHtml).join('\n') + calendarHtml,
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
    calendar && `Add it to my calendar (a calendar file):\n${calendar}`,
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
  /** One sentence that says it all, above the address. */
  lead?: string;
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
      return `<tr><td class="a-line" style="padding:14px 0 12px;border-top:1px solid ${C.line};"><p class="a-muted" style="margin:0 0 4px;${SMALL}">${esc(f.label)}</p><div class="a-ink" style="font-family:${SANS};font-size:17px;line-height:1.55;color:${C.ink};${WRAP}">${value}</div></td></tr>`;
    })
    .join('');

  const html = shell({
    title,
    label: n.label,
    preheader: n.preheader,
    siteName: n.siteName,
    body: [
      n.lead ? para(n.lead) : '',
      reach.length
        ? `<p class="a-ink" style="${P}">${reach.join('<br>')}</p>`
        : para('There is no email or phone number, so there is no way to write back.'),
      action,
      `<table ${TABLE} width="100%" style="table-layout:fixed;width:100%;margin:0 0 12px;">${fields}</table>`,
      n.privateNote ? note(n.privateNote) : '',
    ].join('\n'),
    foot: footLine(esc(n.source)),
  });

  const text = joinText([
    n.label,
    n.lead,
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
          ? `<p class="a-muted" style="margin:0 0 16px;${SMALL}">Button not working? Copy this link into your browser:<br>${link(href, href)}</p>`
          : '',
        `<p class="a-muted" style="margin:0 0 16px;${SMALL}">${esc(expiry)}</p>`,
      ].join(''),
      foot: footLine(`Sent by the ${esc(o.siteName)} website.`),
    }),
    text: joinText([why, ask, o.link, expiry]),
  };
}

// -----------------------------------------------------------------------------
// The serving rota's reminder (src/lib/studio-rota.ts, 2026-12-13)
// -----------------------------------------------------------------------------

export interface RotaReminder {
  /** The volunteer's first name, or '' when the card has none. */
  firstName: string;
  role: string;
  /** "Sunday, December 20". */
  dateLabel: string;
  /** The service and its time, "Sunday worship at 11:00 am", or ''. */
  service: string;
  acceptUrl: string;
  declineUrl: string;
  /** Where a reply goes, said in the foot when there is one. */
  replyTo?: string;
  siteName?: string;
}

/**
 * Thursday's note to one volunteer: their role, the date and the service times,
 * one brick button (Yes, I'll be there) and a plain link (I can't make it). Both
 * links open a small page on the website that asks once more, so a mail scanner
 * that follows them changes nothing.
 */
export function renderRotaReminder(r: RotaReminder): {
  subject: string;
  html: string;
  text: string;
} {
  const siteName = r.siteName || SITE_NAME;
  const hello = r.firstName ? `Hi ${r.firstName},` : 'Hello,';
  const lead = `You are on the serving rota${r.service ? ` for ${r.service}` : ''} on ${r.dateLabel}. Thank you for helping.`;
  const what = `${r.role}, ${r.dateLabel}`;
  const ask = 'Please let us know you can still make it.';
  const cant = "Can't make it? Tell us, and we will find someone else.";
  const reply = r.replyTo
    ? `Questions? Reply to this email and it goes to the church.`
    : `Questions? Get in touch with the church.`;
  const declineHref = safeHref(r.declineUrl);
  const html = shell({
    title: `You're on the rota`,
    label: 'Serving rota',
    preheader: `${what}. Let us know you can make it.`,
    siteName,
    body: [
      para(hello),
      para(lead),
      `<table ${TABLE} width="100%" style="table-layout:fixed;width:100%;margin:0 0 16px;"><tr><td class="a-line" style="padding:14px 0 12px;border-top:1px solid ${C.line};border-bottom:1px solid ${C.line};"><p class="a-muted" style="margin:0 0 4px;${SMALL}">Your role</p><p class="a-ink" style="margin:0 0 10px;font-family:${SANS};font-size:19px;line-height:1.4;font-weight:700;color:${C.ink};${WRAP}">${esc(r.role)}</p><p class="a-muted" style="margin:0 0 4px;${SMALL}">When</p><p class="a-ink" style="margin:0;font-family:${SANS};font-size:17px;line-height:1.5;color:${C.ink};${WRAP}">${esc(r.dateLabel)}${r.service ? `<br>${esc(r.service)}` : ''}</p></td></tr></table>`,
      para(ask),
      button("Yes, I'll be there", r.acceptUrl),
      declineHref
        ? `<p class="a-ink" style="${P}">${esc("Can't make it?")} ${link(declineHref, 'Tell us here')}, and we will find someone else.</p>`
        : '',
    ].join('\n'),
    foot: [
      footLine(esc(reply)),
      footLine(`Sent by the ${esc(siteName)} website because you are on the serving rota.`),
    ].join(''),
  });
  const text = joinText([
    hello,
    lead,
    `Your role: ${r.role}\nWhen: ${r.dateLabel}${r.service ? `, ${r.service}` : ''}`,
    ask,
    `Yes, I'll be there:\n${r.acceptUrl}`,
    `${cant}\n${r.declineUrl}`,
    reply,
  ]);
  return { subject: oneLine(`You're serving: ${what}`), html, text };
}
