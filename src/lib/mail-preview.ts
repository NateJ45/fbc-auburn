// Safe to edit by hand
// =============================================================================
// mail-preview - every email the site sends, with made-up people
// =============================================================================
// Drawn by /styleguide/emails/ so the look can be checked without sending
// anything. Each one goes through the same function the live route calls. All
// names, addresses and numbers here are invented (example.org, 555 numbers).
// =============================================================================
import { buildFormNotification, type CleanFormSubmission } from './church-form.ts';
import { buildNotification } from './contact-submission.ts';
import { confirmationEmail as recipientEmail } from './form-recipients.ts';
import { renderIssue } from './mail-newsletter.ts';
import { rsvpHostEmail } from './mail-rsvp-host.ts';
import { rsvpConfirmationEmail, type CleanRsvp, type RsvpEvent } from './mail-rsvp.ts';
import { confirmationEmail as signupEmail, type ListDeps } from './mail-subscribe.ts';
import type { MailBrand } from './mail-template.ts';
import { renderRotaReminder } from './auburn-mail.ts';

export interface PreviewEmail {
  id: string;
  name: string;
  /** Who gets it. */
  to: string;
  subject: string;
  html: string;
  text: string;
}

const answers = (over: Partial<CleanFormSubmission>): CleanFormSubmission => ({
  formId: 'preview',
  name: 'Ruth Example',
  email: 'ruth@example.org',
  anonymous: false,
  answers: [],
  turnstileToken: null,
  ...over,
});

export function previewEmails(o: {
  brand: MailBrand;
  address: string;
  listName: string;
  timeZone: string;
}): PreviewEmail[] {
  const { brand, address, listName, timeZone } = o;
  const origin = brand.siteUrl;
  const site = brand.siteName;
  const out: PreviewEmail[] = [];

  const contact = buildNotification(
    {
      name: 'Daniel Sample',
      email: 'daniel.sample@example.org',
      subject: 'Visiting on Sunday',
      message:
        'Hello,\n\nWe just moved to Ross Township and would like to visit this Sunday with our two children, ages 4 and 9. Is there somewhere for them during worship?\n\nThank you,\nDaniel',
      turnstileToken: null,
    },
    site,
  );
  out.push({ id: 'contact', name: 'Contact form', to: 'the church', ...contact });

  const prayer = { title: 'Send a prayer request', mode: 'prayer' as const };
  out.push({
    id: 'prayer',
    name: 'Prayer request',
    to: 'the pastor',
    ...buildFormNotification(
      prayer,
      answers({
        answers: [
          {
            label: 'How can we pray for you?',
            value:
              'My mother has surgery on Thursday morning. Please pray for steady hands for the doctors and calm for our family.',
          },
          {
            label: 'You may share this with the church family on our WhatsApp prayer group',
            value: 'No',
          },
          { label: 'I would like Pastor Jacob to call me', value: 'Yes' },
          { label: 'Your phone number, if you would like a call', value: '(513) 555-0142' },
        ],
      }),
      site,
    ),
  });
  out.push({
    id: 'prayer-anonymous',
    name: 'Prayer request, sent without a name',
    to: 'the pastor',
    ...buildFormNotification(
      prayer,
      answers({
        name: '',
        email: '',
        anonymous: true,
        answers: [{ label: 'How can we pray for you?', value: 'For a friend who is struggling.' }],
      }),
      site,
    ),
  });
  out.push({
    id: 'form',
    name: 'Any other form',
    to: 'whoever the form names',
    ...buildFormNotification(
      { title: 'Volunteer for the fall festival', mode: 'standard' },
      answers({
        answers: [
          {
            label: 'What can you help with?',
            value: 'Setup, Food',
            kind: 'multi',
            values: ['Setup', 'Food'],
          },
          {
            label: 'Which day suits you?',
            value: 'Saturday, October 10, 2026',
            kind: 'date',
          },
          {
            label: 'Anything we should know?',
            value:
              'I can bring a truck. https://example.org/a-very-long-link-that-must-wrap-on-a-phone-screen',
          },
        ],
      }),
      site,
    ),
  });

  const list: ListDeps = {
    db: null,
    mailer: null,
    secret: null,
    origin,
    brand,
    address,
    listName,
  };
  out.push({
    id: 'signup',
    name: 'Newsletter: please confirm',
    to: 'the person signing up',
    subject: `Please confirm: ${listName}`,
    ...signupEmail(list, `${origin}/api/subscribe/confirm/?t=preview`, 'Ruth'),
  });

  const issue = renderIssue(
    {
      id: 'preview',
      subject: 'This week at First Baptist Auburn',
      preheader: 'Sunday, the Wednesday dinner and two dates to save.',
      intro: 'Good morning, church family. Here is what is coming up.',
      sections: [
        {
          heading: "This week's sermon",
          items: [
            {
              title: 'Living stones',
              meta: '1 Peter 2:4-10, Pastor Jacob',
              text: 'What it means to be built together into one house.',
              url: `${origin}/sermons/`,
              linkLabel: 'Watch or listen',
            },
          ],
        },
        {
          heading: 'Coming up',
          items: [
            {
              title: 'Wednesday dinner',
              meta: 'Wednesday, October 7, 6:00 pm',
              text: 'Free for everyone.',
            },
            {
              title: 'Fall festival',
              meta: 'Saturday, October 10, 3:00 pm',
              text: 'On the church lawn.',
            },
          ],
        },
      ],
      note: { heading: 'A word from the pastor', text: 'We are glad you are with us.' },
      webUrl: `${origin}/newsletter/`,
    },
    { brand, address, listName, origin },
  );
  out.push({
    id: 'issue',
    name: 'Newsletter issue',
    to: 'subscribers',
    subject: 'This week at First Baptist Auburn',
    ...issue,
  });

  const event: RsvpEvent = {
    key: 'preview:rsvp',
    name: 'Fall festival',
    startsAt: '2026-10-10T19:00:00Z',
    where: 'The church lawn',
    capacity: null,
    waitlist: true,
    closesAt: null,
    maxParty: 6,
    questions: [],
    confirmationNote: 'Bring a lawn chair if you like.',
  };
  const reply: CleanRsvp = {
    name: 'Ruth Example',
    email: 'ruth@example.org',
    partySize: 3,
    answers: [{ label: 'Any food allergies?', value: 'No nuts, please' }],
  };
  const rsvpOpts = { brand, address, timeZone, pageUrl: `${origin}/events/` };
  for (const status of ['going', 'waitlist'] as const) {
    out.push({
      id: `rsvp-${status}`,
      name: status === 'going' ? 'Event reply: signed up' : 'Event reply: waiting list',
      to: 'the person replying',
      subject:
        status === 'going' ? `You are signed up: ${event.name}` : `Waiting list: ${event.name}`,
      ...rsvpConfirmationEmail(event, reply, status, rsvpOpts),
    });
  }

  // The church's side of a reply (card 253): the Plan your visit form, made-up family.
  out.push({
    id: 'rsvp-church',
    name: 'Somebody is coming',
    to: 'whoever the section names',
    ...rsvpHostEmail(
      { ...event, name: 'Your first Sunday at Auburn', startsAt: null, where: '' },
      {
        name: 'Ann Sample',
        email: 'ann.sample@example.org',
        partySize: 4,
        answers: [
          { label: 'Which Sunday?', value: 'Next Sunday' },
          {
            label: 'Anything we should know? (ages of kids, a question)',
            value: 'Our two are 4 and 7. Is there a place for them during the sermon?',
          },
        ],
      },
      'going',
      { siteName: site, timeZone, now: Date.parse('2027-01-02T15:00:00Z') },
    ),
  });

  out.push({
    id: 'recipient',
    name: 'Confirm where form messages go',
    to: 'the new address',
    ...recipientEmail({
      siteName: site,
      keyName: 'Pastor',
      link: `${origin}/api/form-recipient/confirm/?t=preview-only-token-that-is-rather-long-so-it-wraps`,
    }),
  });

  // The serving rota's reminder, three days before a service (src/lib/studio-rota.ts). The links are placeholders.
  const rota = renderRotaReminder({
    firstName: 'Martha',
    role: 'Greeter',
    dateLabel: 'Sunday, December 20',
    service: 'Sunday worship at 11:00 am',
    acceptUrl: `${origin}/api/rota/respond/?t=preview-only-token&a=accept`,
    declineUrl: `${origin}/api/rota/respond/?t=preview-only-token&a=decline`,
    replyTo: 'office@example.org',
    siteName: site,
  });
  out.push({ id: 'rota', name: 'Serving rota reminder', to: 'a volunteer', ...rota });

  return out;
}
