// Safe to edit by hand. How to write a guide: docs/agent/studio-guides.md
// Site Guide, "People and messages": what comes in, who is serving, who can edit.

import type { Guide } from './content.ts';
import { CHECKED, bullets, fix, fold, h, note, p, path, related, steps, table } from './write.ts';

const base = { category: 'People and messages', diy: 'self', checked: CHECKED } as const;

export const peopleGuides: Guide[] = [
  {
    ...base,
    slug: 'inbox',
    title: 'Read and answer what people send',
    icon: 'mail',
    lead: 'Messages, prayer requests, RSVPs and forms all arrive in the Inbox.',
    was: ['messages', 'prayer-requests', 'rsvps'],
    body: [
      path(['Inbox'], { tool: 'inbox' }),
      steps(
        'Open `Inbox` in the menu. New things are at the top.',
        'Click one to read it.',
        {
          text: 'Press `Reply by email`.',
          see: 'your own email app, with their words in it. The website sends nothing itself.',
        },
        'Press `Mark done` so nobody answers twice.',
      ),
      h('Share the work'),
      bullets(
        'Set `Assigned to` so everyone knows who is on it. `Mine` shows the ones that are yours.',
        'Write a `Private note` for the team, like **I called her Tuesday**. Only people in the Studio see it.',
        '`Contact card` shows everything that person has sent.',
      ),
      h('Prayer requests'),
      p(
        'The words go by email to the person the form names, and to nobody else. The Inbox shows only that one arrived, and when. Once the email is delivered, the website wipes its own copy.',
      ),
      note(
        'critical',
        'Never paste a prayer request into a page',
        'Share a need by email or in person, the way the person asked.',
      ),
      fold(
        'Let people send one without their name',
        p(
          'Open the form under `Forms` and turn on `Let people send it without their name`. You will not be able to reply to those.',
        ),
      ),
      h('Who is coming to an event'),
      steps(
        'In the `Inbox`, choose `RSVPs`.',
        'Each event shows how many are coming. Click a reply to read it.',
        'Each reply is also emailed, so you can press Reply and answer it. To change who gets it, open the page with the RSVP section and set `Who hears about replies`; left empty, it goes where the Contact page messages go.',
        'Press `Spreadsheet` for a list that opens in Excel or Google Sheets.',
      ),
      p('[Take sign-ups for an event](guide:tell-about-an-event#Take sign-ups).'),
      fold(
        'Keys that save time',
        p(
          'On a computer, **j** and **k** move down and up the list, **e** marks the open one done, and **Esc** goes back.',
        ),
      ),
      fix(
        'A prayer request arrived and I cannot read it',
        p(
          'Its words are in the email, not here. Ask the person named on the form, and have them look in their spam folder.',
        ),
      ),
      related('contacts', 'make-a-form', 'serving-rota'),
    ],
  },
  {
    ...base,
    slug: 'contacts',
    title: 'Keep track of the people who get in touch',
    icon: 'people',
    lead: 'One card for each person who has written, signed up or replied.',
    body: [
      path(['Contacts'], { tool: 'contacts' }),
      p('You never start a card yourself. One appears when someone uses a form or an RSVP.'),
      h('Find someone'),
      p('Type a name, an email, a phone number or a tag, or narrow the list by stage.'),
      h('Note how you are following up'),
      steps(
        'Click the person.',
        'Set the `Stage`, and who is `Following up`.',
        'Add a `Tag`, like **choir**, and any `Notes`. Only people in the Studio see them.',
        'Press `Save details`.',
      ),
      p('`Timeline` lists what they have sent. Prayer requests are never added to a card.'),
      fold(
        'Take someone off',
        p(
          'Press `Remove this person`, then `Remove for good`. This cannot be undone, so do it only if they ask or the card is a mistake.',
        ),
      ),
      related('inbox', 'serving-rota'),
    ],
  },
  {
    ...base,
    slug: 'serving-rota',
    title: 'Plan who is serving',
    icon: 'people',
    lead: 'Greeters, sound, nursery and the rest. The website reminds people for you.',
    body: [
      path(['Rota'], { tool: 'rota' }),
      steps(
        'Open `Rota` in the menu. Each column is a service and each row is a job.',
        'Click a spot that says it needs someone.',
        {
          text: 'Click a name. The people who do that job and are free come first.',
          see: 'the name in the spot, marked as asked.',
        },
      ),
      table(
        ['Color', 'Meaning'],
        ['Green', 'They said yes'],
        ['Amber', 'Asked, no answer yet'],
        ['Red', 'They cannot make it, so find someone else'],
      ),
      h('Reminders'),
      p(
        'Three days before each service, everyone on it gets an email with a button to say yes and a link to say no. A no shows in the `Inbox` and on the bell. `Send reminders now` sends them early.',
      ),
      h('Add someone new'),
      p(
        'Click a spot and choose `Add a new volunteer`. Type a name, and an email if you have one. With no email they get no reminders. Volunteers never need to sign in.',
      ),
      h('Save time'),
      bullets(
        '`Copy from...` under a date fills its empty spots with the people from an earlier one.',
        '`Print this month` makes a page for the notice board, with names and jobs only.',
      ),
      h('Set up services, jobs and people'),
      bullets(
        '`Services`: add a weekly service, or a single date like Christmas Eve.',
        '`Jobs`: add or rename a job, and say how many people it needs.',
        '`Volunteers`: tick what each person does, and add the dates they are away.',
      ),
      fix(
        'It says reminders are off',
        p('The website cannot send email yet. Everything else works. Ask Nathan to turn it on.'),
      ),
      related('contacts', 'inbox'),
    ],
  },
  {
    ...base,
    slug: 'add-person',
    title: 'Add someone to the people list',
    icon: 'people',
    lead: 'Type a person once and show them on any page.',
    body: [
      path(['Content', 'Staff and leaders'], { pane: 'people;person' }),
      steps(
        'Open `Content`, then `Staff and leaders`, and press `Add a person`.',
        'Type their `Name` and `Role`, and pick their `Group`.',
        'Add a `Photo`, then drag the circle onto their face. No photo yet? Leave it out and come back to it.',
        'Press `Publish`.',
      ),
      note(
        'caution',
        'Only type what is fine to be public',
        'The website shows an email only when you say so, but someone who knows how can read anything typed here.',
      ),
      h('On the Leadership page'),
      steps(
        'Open the `Leadership` page and its first section, the letter.',
        'Under `The people`, add them and drag them into place.',
        'Press `Publish`.',
      ),
      p(
        'The page shows what is on their card. With a `Photo` they stand among the portraits. Without one they are a name in the list under them, with no picture. Add the photo to their card later and they move up by themselves: nothing to change on the page.',
      ),
      h('Show people on another page'),
      p('Add a `People` section to the page. Pick the groups to show, or pick people one by one.'),
      fold(
        'Change the order',
        p(
          'Type a number in `Position in their group`. 1 comes first. Leave it empty to go by name.',
        ),
      ),
      fold(
        'Add or rename a group',
        p(
          'Choose `Groups` under the title of `Staff and leaders`. If there are none yet, `How this works` adds the usual ones.',
        ),
      ),
      related('sections-church', 'images-and-alt'),
    ],
  },
  {
    ...base,
    slug: 'add-a-helper',
    title: 'Let someone else edit the website',
    icon: 'people',
    lead: 'Invite them by email. Only an administrator can do this.',
    body: [
      path(['People'], { tool: 'people' }),
      steps(
        'Open `People` in the menu.',
        'Under `Invite someone`, type their name and email address.',
        'Pick `Helper` or `Administrator`.',
        {
          text: 'Press `Send the invitation`.',
          see: 'their name under `Waiting to accept`, until they open the email and sign in.',
        },
      ),
      table(
        ['', 'Helper', 'Administrator'],
        ['Edit pages, sermons and posts', 'Yes', 'Yes'],
        ['Publish', 'Asks an administrator', 'Yes'],
        ['Delete for good, invite people', 'No', 'Yes'],
      ),
      fix(
        'Helper is gray and I cannot pick it',
        p('The free plan has no helper accounts. Do this instead:'),
        steps(
          'Invite them as an `Administrator`.',
          'Once they have accepted, find them under `Who can edit the website`.',
          'Turn on `Simple view` next to their name. They get the simpler Studio from their next visit.',
        ),
      ),
      fix(
        'The invitation never arrived',
        p(
          'Ask them to look in their spam folder. If it is not there, press `Send again` under `Waiting to accept`.',
        ),
      ),
      fold(
        'Take someone off, or change what they can do',
        p(
          'This is done at sanity.io/manage: sign in, pick the church, then open the list of members. What they wrote stays.',
        ),
      ),
      related('start-here', 'church-accounts'),
    ],
  },
];
