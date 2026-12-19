// Safe to edit by hand. How to write a guide: docs/agent/studio-guides.md
// Site Guide, "Keeping it right": publishing with care, undoing, and the facts and settings.

import type { Guide } from './content.ts';
import {
  CHECKED,
  bullets,
  checklist,
  fold,
  h,
  note,
  p,
  path,
  related,
  shot,
  steps,
  table,
} from './write.ts';

const base = { category: 'Keeping it right', diy: 'self', checked: CHECKED } as const;

/** Before and around Publish: listed first. */
export const careGuides: Guide[] = [
  {
    ...base,
    slug: 'before-you-publish',
    title: 'Check a page before you publish',
    icon: 'check',
    lead: 'The Studio looks the page over and shows you each thing worth fixing.',
    body: [
      steps(
        'Open the page and click `Before you publish` in the row of small icons at its top right.',
        {
          text: 'Read the list. It covers photos with no description, links that go nowhere, and lines still starting "Example:".',
          see: 'the list get shorter as you fix things.',
        },
        'Press `Show me` beside one to jump to it.',
        'Press `Publish`.',
      ),
      p('None of it stops you publishing. It is there to catch what is easy to miss.'),
      h('Check the whole website'),
      p(
        '`Checkup` in the menu does the same for every page at once. [What to do with the list](guide:keep-links-working).',
      ),
      related('help-panel', 'writing-help', 'share-a-preview'),
    ],
  },
  {
    ...base,
    slug: 'schedule-publish',
    title: 'Publish something later, by itself',
    icon: 'clock',
    lead: 'Get it ready now and let it go up on the day.',
    body: [
      steps(
        'Write it as usual, but do not press Publish.',
        'Find `Publish automatically at`. Pages, sermons and posts have it on the `Publishing` tab. Notices, popups and downloads have it as the last box.',
        'Pick the date and the time.',
        {
          text: 'Leave it there, as a draft.',
          see: 'it under `Coming up` on Home, and on the `Calendar`.',
        },
      ),
      p(
        'It publishes within half an hour of that time, and the website follows a few minutes later.',
      ),
      p('Changed your mind? Empty the box before then.'),
      fold(
        'Events do not have this box',
        p(
          'Publish an event when it is ready. It shows until it is over, then drops off the list by itself.',
        ),
      ),
      related('calendar', 'put-up-a-notice'),
    ],
  },
  {
    ...base,
    slug: 'share-a-preview',
    title: 'Show someone a page before it goes live',
    icon: 'mail',
    lead: 'A private link to your draft. They do not need to sign in.',
    body: [
      steps(
        'Open the page.',
        'Open the three dots beside `Publish` at the bottom and choose `Share a preview`.',
        'Pick how many days it should work, then press `Make the link`.',
        'Press `Copy` and paste it into an email. It is shown only once.',
      ),
      p('Lost it? Make another. The first one keeps working until its day.'),
      h('Stop a link early'),
      p(
        'Open `Share a preview` on the same page and press `Stop this link`. After that the link shows the published page.',
      ),
      related('before-you-publish', 'make-a-page-private'),
    ],
  },
];

/** The rest, under small headings. earlier-versions joins "Undo and bring back" in content.ts. */
export const undoGuides: Guide[] = [
  {
    ...base,
    group: 'Undo and bring back',
    slug: 'take-down-and-bring-back',
    title: 'Take something off the website',
    icon: 'restore',
    lead: 'Visitors stop seeing it and you keep the words. You can always put it back.',
    body: [
      table(
        ['What it is', 'What to choose'],
        ['A sermon, post, event, notice or file', '`Take off the website`'],
        ['A page', '`Archive`'],
        ['One section of a page', '`Hide from visitors`'],
        ['Something you typed and have not published', '`Discard changes`'],
        ['Something you never want again', '`Move to Trash`'],
      ),
      h('A sermon, post, event or notice'),
      steps(
        'Open it, then open the three dots beside `Publish` at the bottom.',
        {
          text: 'Choose `Take off the website`, then `Yes, take it off`.',
          see: 'it turn into a draft.',
        },
        'To bring it back, open it and press `Publish`.',
      ),
      h('A page'),
      steps(
        'Open the page, then the three dots beside `Publish` at the bottom, and choose `Archive`.',
        'Press `Publish`. The page leaves the website once you do.',
        'To bring it back, choose `Restore` in the same place, then press `Publish`.',
      ),
      p(
        'Home, About, Contact and the other built-in pages cannot be taken off. Hide or change their sections instead.',
      ),
      h('One section of a page'),
      p(
        'Open the three dots on its row and choose `Hide from visitors`, then publish. `Show to visitors` brings it back. Good for a Christmas band you will want next year.',
      ),
      related('trash', 'earlier-versions'),
    ],
  },
  {
    ...base,
    group: 'Undo and bring back',
    slug: 'trash',
    title: 'Delete something, or get it back',
    icon: 'restore',
    lead: 'Deleted things wait in the Trash until you want them again.',
    body: [
      path(['Content', 'Trash (bring things back)'], { pane: 'trash' }),
      h('Bring something back'),
      steps(
        'If the message with `Undo` is still showing, press it.',
        'If not, open `Content` and choose `Trash (bring things back)`.',
        'Find it and press `Bring it back`.',
      ),
      h('Delete something'),
      steps(
        'Open it, then open the three dots beside `Publish` at the bottom.',
        'Choose `Move to Trash`, then `Yes, move it to Trash`.',
      ),
      p('In a list you can tick several and press `Move to Trash` once.'),
      fold(
        'There is no "Move to Trash"',
        p(
          'Pages have `Archive`, and events have `Take off the website`. To call off an event, turn on `Cancelled` so people are told.',
        ),
      ),
      fold(
        'Delete for good',
        p(
          'An administrator can press `Delete forever` in the Trash. Nothing brings it back after that, and there is seldom a reason to.',
        ),
      ),
      related('take-down-and-bring-back', 'earlier-versions'),
    ],
  },
];

export const settingsGuides: Guide[] = [
  {
    ...base,
    group: 'Facts and settings',
    slug: 'church-facts',
    title: 'Change the service times or the address',
    icon: 'clock',
    lead: 'Type it once in Church facts and it changes everywhere.',
    body: [
      path(['Site settings', 'Church facts'], { doc: 'siteSettings' }),
      note(
        'tip',
        'Only one Sunday is different?',
        'Leave these alone and [change that day](guide:a-different-sunday). It goes back by itself.',
      ),
      steps(
        'Open `Site settings`, then the `Church facts` tab.',
        'Change the time in `Service times`. Type it the 24-hour way: **09:45**, **11:00**, or **18:00** for 6 pm.',
        'Tick `Confirmed by the church` when you are sure it is right.',
        {
          text: 'Press `Publish`.',
          see: 'the new time on every page, in the menu and in the footer.',
        },
      ),
      p(
        'Until it is confirmed, the website shows a small "To confirm" beside it and does not give it to Google.',
      ),
      p('`How to find us` is one sentence for someone driving out: where to park, which door.'),
      related('a-different-sunday', 'contact-give-live'),
    ],
  },
  {
    ...base,
    group: 'Facts and settings',
    slug: 'a-different-sunday',
    title: 'Change the times for one day',
    icon: 'clock',
    lead: 'A new time, something cancelled, or an extra service. It goes back by itself.',
    body: [
      path(['Quick update', "Change this Sunday's times"], { tool: 'quick-update' }),
      steps(
        "Open `Quick update` and press `Change this Sunday's times`.",
        'Pick `Which day`. It does not have to be a Sunday.',
        'Under `What is different`, pick `A different time`, `Cancelled` or `An extra service`.',
        'Pick `Which gathering`. `Everything that day` cancels the lot.',
        'Type the time the way you would say it, like **10:30 am**, and a short note if it helps.',
        {
          text: 'Press `Put it on the website`.',
          see: 'the change wherever the times show, marked as this Sunday only.',
        },
      ),
      p('The day after, the usual times are back. You do not need to do anything.'),
      fold(
        'Change it or take it back',
        p(
          'Open `Site settings`, then `Church facts`, and find it under `A different Sunday`. Old ones do no harm if you leave them there.',
        ),
      ),
      related('snow-sunday', 'church-facts'),
    ],
  },
  {
    ...base,
    group: 'Facts and settings',
    slug: 'contact-give-live',
    title: 'Change the phone, email, giving or live stream link',
    icon: 'info',
    lead: 'Each one is in a single box in Site settings.',
    body: [
      path(['Site settings'], { doc: 'siteSettings' }),
      table(
        ['To change', 'Tab', 'Box'],
        ['Email', '`Name and contact`', '`Public email`'],
        ['Phone', '`Name and contact`', '`Phone`'],
        ['Online giving', '`Church facts`', '`Online giving link (Tithely)`'],
        ['Where people watch', '`Church facts`', '`Live stream link`'],
        ['Facebook, YouTube and others', '`Social and footer`', '`Social links`'],
      ),
      p('Press `Publish` and it changes everywhere it shows.'),
      bullets(
        'After a new phone number or email, tick `Confirmed by the church` for it under `Church facts`.',
        'With no giving link, the Give button opens the page about giving on Sunday or by mail.',
        'With no live stream link, people are sent to Facebook.',
        'For a social link, paste the address. The icon is picked for you.',
      ),
      related('church-facts', 'menus-and-footer'),
    ],
  },
  {
    ...base,
    group: 'Facts and settings',
    slug: 'menus-and-footer',
    title: 'Change the menu or the footer',
    icon: 'menu',
    lead: 'The links along the top and the bottom of every page.',
    body: [
      path(['Site settings', 'Menus'], { doc: 'siteSettings' }),
      steps(
        'Open `Site settings`, then the `Menus` tab.',
        'Open the group in `Top menu links` where the page belongs.',
        'Add the link and pick the page from the list. A picked page keeps working if its address changes.',
        'Press `Publish`.',
      ),
      bullets(
        'Drag a row to move it. Remove one with the three dots on its row.',
        '`Header button` is the red button at the top right.',
        '`Footer link columns` are the links at the bottom.',
      ),
      note(
        'tip',
        'Short menus work best',
        'Every link you add makes the others harder to find. If one goes in, see if another can come out.',
      ),
      fold(
        'A new page can add itself',
        p(
          'On the page, open `Menu placement` and turn on `Show in the top menu` or `Show in the footer`.',
        ),
      ),
      fold(
        "Change the footer's own words",
        p('They are on the `Social and footer` tab. An empty box uses the built-in words.'),
      ),
      related('add-a-page', 'contact-give-live', 'logo-and-icon'),
    ],
  },
  {
    ...base,
    group: 'Facts and settings',
    slug: 'seo-fields',
    title: 'What Google shows for a page',
    icon: 'search',
    lead: 'A title and a line of description. Leave them empty and the page title is used.',
    body: [
      steps(
        'Open the page and choose the `Google and sharing` tab.',
        'Write the `Google title`, and one friendly sentence in `Google description`.',
        'Keep an eye on the counter. It warns you when Google would cut the end off.',
        'Press `Publish`.',
      ),
      p('`Suggest a Google description` can write a first try for you.'),
      p(
        'Google takes days to notice a change, and sometimes shows words of its own choosing. That is normal.',
      ),
      related('writing-help', 'share-pictures', 'site-search'),
    ],
  },
  {
    ...base,
    group: 'Facts and settings',
    slug: 'site-search',
    title: 'Help visitors find things with search',
    icon: 'search',
    lead: 'The magnifying glass looks through every published page, sermon and post.',
    body: [
      bullets(
        'Use the words people type. If they say "parking", say "parking" on the page.',
        'Fill in the `Bible passage` on each sermon, so a search for "Romans 8" finds it.',
        'Give every page a clear title. It is what shows in the results.',
      ),
      p(
        'Try it yourself after you publish: search for what a visitor would want and see what comes first. New words are found once the website has updated.',
      ),
      p('A page hidden from Google is left out of search too.'),
      related('seo-fields', 'add-sermon'),
    ],
  },

  {
    ...base,
    group: 'Look after the website',
    slug: 'keep-links-working',
    title: 'Use the Checkup',
    icon: 'check',
    lead: 'It reads the whole website and lists what needs fixing.',
    body: [
      path(['Checkup'], { tool: 'checkup' }),
      steps(
        'Open `Checkup` in the menu.',
        'Start with `Needs doing`. `Worth a look` can wait.',
        'Press the button beside one, like `Open it`, and fix it.',
        'Publish, then press `Check again`.',
      ),
      shot('checkup'),
      h('What it may say about links and headings'),
      table(
        ['It found', 'What to do'],
        [
          'A link to another website that no longer works',
          'Put in the right address, or take it out',
        ],
        ['A link to a page that is not on the website', 'Pick the page from the list instead'],
        ['A link that does not say where it goes', 'Change "click here" to "Our service times"'],
        ['An address typed into the words', 'Select some words and make them the link'],
        ['Headings out of order', 'Use the big heading first, then the next size down'],
        ['A page nobody can click through to', 'Add it to a menu, or hide it from Google'],
      ),
      p(
        'Links to other websites are checked once a week. A few sites refuse to be checked, so try those yourself now and then.',
      ),
      related('before-you-publish', 'housekeeping'),
    ],
  },
  {
    ...base,
    group: 'Look after the website',
    slug: 'housekeeping',
    title: 'Tidy up twice a year',
    icon: 'check',
    lead: 'Ten minutes that keep the website from going stale.',
    body: [
      checklist(
        'Open `Checkup` and clear `Needs doing`.',
        'In each list under `Content`, look at `Drafts`. Publish what is finished.',
        'Read the pages you have not opened this year. Names and times go out of date.',
        'Check the people on the Leadership page are still right.',
        'Look at the website on a phone.',
        'Open `Church accounts` and see what renews soon.',
      ),
      related('keep-links-working', 'church-accounts', 'reading-your-report'),
    ],
  },
  {
    ...base,
    group: 'Look after the website',
    slug: 'reading-your-report',
    title: 'Read your Report',
    icon: 'activity',
    lead: 'How many people came and what they did, beside the same time last year.',
    body: [
      path(['Report'], { tool: 'report' }),
      steps('Open `Report` in the menu.', 'Pick `Month`, `Quarter` or `Year`, then which one.'),
      bullets(
        '**So far** means the time is not over. It is measured against the same days last year.',
        '**Not tracked yet** means the website was not counting then.',
        '**Give clicks** are people who pressed Give. Whether they gave is in the church’s giving records.',
      ),
      fold(
        'I do not see the Report',
        p(
          'Only administrators have it, and only once the website is counting visits. Nothing is wrong.',
        ),
      ),
      related('studio-home'),
    ],
  },
  {
    ...base,
    group: 'Look after the website',
    slug: 'church-accounts',
    title: 'See who holds each account',
    icon: 'info',
    lead: 'The services the website relies on, who has the login and when each renews.',
    body: [
      path(['Church accounts'], { tool: 'accounts' }),
      p(
        'Each row says whether it is connected, who holds the login and when it renews. `Open` goes to that service’s own website.',
      ),
      p(
        'Passwords are never kept here, so there is nothing secret on the screen. Please keep them out of email too.',
      ),
      fold(
        'Someone lost their Studio invitation',
        p('Under `Studio logins`, press `Resend` beside their name.'),
      ),
      related('add-a-helper', 'housekeeping'),
    ],
  },
  {
    ...base,
    diy: 'mixed',
    group: 'Look after the website',
    slug: 'podcast',
    title: 'Put the podcast on Apple and Spotify',
    icon: 'play',
    lead: 'A job you do once. After it, each sermon with a recording goes out by itself.',
    takes: 'About an hour, then a few days for Apple to approve it',
    cost: 'Free',
    ready: [
      'A square picture, 3000 by 3000 pixels',
      'The church’s Apple Account and a Spotify account',
      'At least one sermon with a recording',
    ],
    body: [
      h('First, in the Studio'),
      steps(
        'Open `Content`, then `Sermons`, and choose `Page and podcast settings` under the title.',
        'On the `Podcast` tab, fill in the `Podcast name`, `Podcast description` and `Podcast picture`.',
        'In `Site settings`, check `Public email` is one that someone reads. Spotify sends a code to it.',
        'Press `Publish`.',
      ),
      p(
        'Both services ask for the feed: a list of your sermons that podcast apps read. Its address is the website’s address followed by **/sermons/podcast.xml**.',
      ),
      h('Apple Podcasts'),
      steps(
        'Sign in at [podcastsconnect.apple.com](https://podcastsconnect.apple.com) with the church’s Apple Account.',
        'Add a new show, choose to add it with an RSS feed, and paste the feed address.',
        'Wait for the email that says it is approved.',
        'Copy the show’s link into `Link to the podcast on Apple Podcasts`, and publish.',
      ),
      h('Spotify'),
      steps(
        'Sign in at [creators.spotify.com](https://creators.spotify.com) and choose to add a podcast you already have.',
        'Paste the feed address, then type in the code from the church’s email.',
        'Pick the category and country, and submit it.',
        'Copy the show’s link into `Link to the podcast on Spotify`, and publish.',
      ),
      p('Would you rather not do it alone? Ask Nathan to go through it with you.'),
      related('add-sermon', 'church-accounts'),
    ],
  },
];
