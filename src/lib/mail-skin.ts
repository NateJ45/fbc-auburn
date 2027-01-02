// Safe to edit by hand
// =============================================================================
// mail-skin - FBC Auburn's email look (PORTS.md card 234)
// =============================================================================
// The shared mail files ask this object first. Everything here is drawn by
// src/lib/auburn-mail.ts ("Auburn classic"); see it at /styleguide/emails/.
// The form builder's notifications use auburn-mail straight from church-form.ts.
// Imports are relative with .ts endings so node --test can load it.
// =============================================================================
import {
  oneLine,
  renderAuburnDocument,
  renderNotice,
  renderRecipientConfirm,
} from './auburn-mail.ts';
import type { CleanSubmission, Notification } from './contact-submission.ts';
import type { HostNotice } from './mail-rsvp-host.ts';
import type { MailDocument } from './mail-template.ts';

export interface MailSkin {
  document?: (doc: MailDocument) => { html: string; text: string };
  contact?: (s: CleanSubmission, siteName: string) => Notification;
  recipientConfirm?: (opts: { siteName: string; keyName: string; link: string; days: number }) => {
    subject: string;
    text: string;
    html: string;
  };
  /** The email that tells the church somebody is coming (card 253). */
  rsvpHost?: (n: HostNotice) => { html: string; text: string };
  /** The line at its foot: what to do with it. */
  rsvpHostLine?: string;
  /** The "when" line of an event, as Intl wrote it, restyled. Page and RSVP email both. */
  when?: (words: string) => string;
}

/** The contact form's notice to the church. The message never goes in the subject or preview. */
function contact(s: CleanSubmission, siteName: string): Notification {
  return {
    subject: oneLine(`Contact form: ${s.name} (${s.subject})`),
    ...renderNotice({
      label: 'Contact form',
      name: s.name,
      email: s.email,
      fields: [
        { label: 'Subject', value: s.subject },
        { label: 'Message', value: s.message },
      ],
      replySubject: s.subject,
      preheader: oneLine(`From ${s.name}. Reply to this email to answer them.`),
      source: `Sent from the contact form on the ${siteName} website.`,
      siteName,
    }),
  };
}

/** Somebody said they are coming. Read by a volunteer on a phone, so who and how many come first. */
function rsvpHost(n: HostNotice): { html: string; text: string } {
  const event = n.fields.find((f) => f.label === 'For')?.value ?? 'your visit';
  return renderNotice({
    label: 'Coming to see us',
    name: n.name,
    email: n.email,
    lead: n.summary,
    fields: n.fields,
    replySubject: event,
    preheader: oneLine(n.preheader),
    privateNote: n.line,
    source: n.source,
    siteName: n.siteName,
  });
}

export const mailSkin: MailSkin = {
  // The church writes times in lowercase: "3:00 pm".
  when: (words) => words.replace(/\b[AP]M\b/, (m) => m.toLowerCase()),
  document: renderAuburnDocument,
  contact,
  recipientConfirm: renderRecipientConfirm,
  rsvpHost,
  rsvpHostLine: 'Press Reply and say who will look out for them at the door.',
};
