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
import type { MailDocument } from './mail-template.ts';

export interface MailSkin {
  document?: (doc: MailDocument) => { html: string; text: string };
  contact?: (s: CleanSubmission, siteName: string) => Notification;
  recipientConfirm?: (opts: { siteName: string; keyName: string; link: string; days: number }) => {
    subject: string;
    text: string;
    html: string;
  };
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

export const mailSkin: MailSkin = {
  // The church writes times in lowercase: "3:00 pm".
  when: (words) => words.replace(/\b[AP]M\b/, (m) => m.toLowerCase()),
  document: renderAuburnDocument,
  contact,
  recipientConfirm: renderRecipientConfirm,
};
