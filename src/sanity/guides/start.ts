// Safe to edit by hand. How to write a guide: docs/agent/studio-guides.md
// Site Guide, "Start here": the Studio itself, and what to do when something is wrong.

import type { Guide } from './content.ts';
import {
  CHECKED,
  bullets,
  fix,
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

const category = 'Start here' as const;

export const startGuides: Guide[] = [
  {
    slug: 'start-here',
    category,
    title: 'Start here: how this all works',
    icon: 'info',
    lead: 'You change things here, press Publish, and the website follows a few minutes later.',
    was: ['schedule-publish'],
    diy: 'self',
    checked: CHECKED,
    body: [
      p(
        'This is the **Studio**. It is private, and it is where the website gets edited. The **website** is what visitors see.',
      ),
      note(
        'positive',
        'You cannot break the website by looking around',
        'While you type you are editing a private draft. Visitors see nothing new until you press `Publish`.',
      ),
      h('How a change reaches the website'),
      steps(
        'Open the thing you want to change: a button on `Home`, a list under `Content`, or `Search or jump to` at the top.',
        {
          text: 'Change the words or pictures.',
          see: 'your typing saved as you go, as a draft.',
        },
        {
          text: 'Press `Publish` in the bar at the top right. On a phone it is at the bottom.',
          see: 'a small card with three bricks: Saved, Building and Live. In a few minutes the last brick is laid and the card shows your page.',
        },
      ),
      shot('publish-button'),
      fold(
        'Why does it take a few minutes?',
        p(
          'The website is built ahead of time so that it opens fast. Each time you publish, it is built again with your change in it. Nothing is lost while you wait, and you can carry on working.',
        ),
      ),
      fold(
        'I want it to go up on a certain day',
        p(
          'Write it now and leave it as a draft. On the day, open it and press `Publish`. A notice or a popup can wait by itself: publish it with a date in `Show from`.',
        ),
      ),
      h('Where things are'),
      shot('studio-tabs'),
      table(
        ['In the menu', 'What it is for'],
        ['`Home`', 'What needs you, and whether your last change is on the website'],
        ['`Quick update`', 'The small weekly jobs, one short form each'],
        ['`Content`', 'Every page, sermon, event, post and list'],
        ['`Live preview`', 'The real page, with your changes in it, beside the editor'],
        ['`Inbox`', 'What people send through the website'],
        ['`Site Guide`', 'This help'],
      ),
      p(
        'Some people have a shorter menu than others. [Here is why](guide:something-wrong#Something looks different).',
      ),
      related('find-your-way', 'edit-a-page', 'your-week'),
    ],
  },

  {
    slug: 'find-your-way',
    category,
    title: 'Find your way around the Studio',
    icon: 'search',
    lead: 'The menu, the search box, the bell and the New button.',
    diy: 'self',
    checked: CHECKED,
    body: [
      h('The menu on the left'),
      p('On a phone, the menu button at the top left opens the same list.'),
      table(
        ['Group', 'What is in it'],
        [
          'Edit the website',
          '`This Sunday`, `Quick update`, `Content`, `Calendar`, `Live preview` and `Media`',
        ],
        ['Share with the church', '`Inbox`, `Contacts` and `Rota`'],
        ['Keep it running', '`Checkup`, `Report`, `Church accounts` and `People`'],
        [
          'At the foot',
          '`Site Guide`, `View the website`, `Keyboard shortcuts` and `Collapse menu`',
        ],
      ),
      p(
        '`Content` opens into `Pages`, `Sermons`, `Events`, `News and notes`, `Questions and notices`, `Staff and leaders` and `Downloads`. The number beside a list is how many are on the website.',
      ),
      p('`Recently edited` holds the last four things anyone changed. Click one to open it again.'),
      h('Search or jump to'),
      steps(
        'Click `Search or jump to` at the top, or press Ctrl and K together (Command and K on a Mac).',
        'Type a few letters: a page, a sermon, **new event**, **service times**.',
        'Press Enter to open the first result.',
      ),
      p('It finds pages of this guide too.'),
      p(
        'On a computer, a picture of the page shows beside the list. With something open, the list starts with `Copy its link` and `See it on the website`, and with Publish when there are changes to publish.',
      ),
      h('The bell'),
      p(
        'The bell shows a number when something is new: a message, a team request, RSVPs, a website update that did not go through, or an account that renews soon. Click it, then click a line to go to that screen. `Mark all read` clears the number, only in the browser you are using.',
      ),
      h('New, and your account'),
      bullets(
        '`New` starts a `Sermon`, `Event`, `Notice`, `Page` or `News post` from any screen.',
        'Your initials open your account: `Site Guide`, `Keyboard shortcuts`, `View the website` and `Sign out`.',
      ),
      fold(
        'Make more room on the screen',
        p(
          'Press `Collapse menu` at the foot of the menu. It shrinks to a strip of icons. Press it again to bring the words back.',
        ),
      ),
      fold(
        'Shortcut keys',
        p('Press the question mark key anywhere you are not typing to see them all.'),
      ),
      related('studio-home', 'find-in-a-list', 'phone-editing'),
    ],
  },

  {
    slug: 'studio-home',
    category,
    title: 'What Home shows you',
    icon: 'home',
    lead: 'What is waiting for you, and whether the website is up to date.',
    diy: 'self',
    checked: CHECKED,
    body: [
      path(['Home'], { tool: 'home' }),
      h('The buttons at the top'),
      p(
        "`Add Sunday's sermon`, `Quick update`, `New page`, `New event` and `This Sunday`. Most weeks start with one of these.",
      ),
      shot('home-tiles'),
      h('This week'),
      p(
        'From Thursday, a card shows how ready Sunday is and what to do next. On Sunday it has the service times, who is serving and the livestream. After that, until Tuesday, it asks for the sermon or its recording if it is not up yet.',
      ),
      h('Your website'),
      p(
        'This card says `Live` when the website has your latest changes, and `Updating` while they are on their way.',
      ),
      shot('home-live'),
      h('Your setup checklist'),
      p(
        'Under that card, `Your setup checklist` holds the few things only the pastor can give, such as the first events and a photo for the top of the home page. `Do it` opens the right screen. Most of them tick themselves; the rest have `Mark done`.',
      ),
      h('Further down'),
      table(
        ['Part', 'What it tells you'],
        [
          '`Needs you`',
          'Everything waiting, most urgent first: changes not published, new messages, requests, things to fix',
        ],
        ['`Recent edits`', 'The last five things anyone changed'],
        ['`Visitors and Google`', 'Visits this week, the most read page and clicks from Google'],
      ),
      h('At the foot'),
      p(
        '`Show me around` takes you through the Studio again, and `How this screen works` explains Home. There is also a list of what is new, and a link to email Nathan.',
      ),
      fold(
        'See what your helpers see',
        p(
          '`See the staff view` at the foot of Home shows the Studio the way helpers see it. `Show the full Studio` brings yours back.',
        ),
      ),
      related('website-status', 'sunday-checklist', 'add-a-helper'),
    ],
  },

  {
    slug: 'website-status',
    category,
    title: 'Is my change on the website yet?',
    icon: 'activity',
    lead: 'Look at the thin line under the top bar. It answers on every screen.',
    diy: 'self',
    checked: CHECKED,
    body: [
      table(
        ['The line says', 'What it means'],
        ['Website up to date', 'Everything you published is on the website'],
        [
          'Updating the website, about 3 minutes',
          'Your change is on its way. You do not need to wait for it',
        ],
        [
          'The website update is taking longer than usual',
          'Your change is safe. Look again in an hour',
        ],
        [
          "The last update didn't go through",
          'The website still shows the older version. Your change is safe',
        ],
      ),
      p('`Your website` on Home says the same thing.'),
      p(
        'Right after you press `Publish`, a small card says it too. When your page is ready, the card shows a picture of it. Press `See it` to open it.',
      ),
      fix(
        "It says the last update didn't go through",
        p(
          'Press `Try again` once. If it comes back, leave it: Nathan gets an email about it. Nothing you published is lost.',
        ),
      ),
      fix(
        'I published and nothing changed',
        steps(
          'Look at the line under the top bar. If the website is updating, wait for it.',
          'Open the page on the website and refresh it.',
          'Open the same thing in the Studio and look at the pill at the top. `Changes` or `Draft` means it still needs `Publish`.',
          'Still the old words? They may be in another section, or on another page. Open the page in `Live preview` and click them.',
        ),
      ),
      related('start-here', 'something-wrong'),
    ],
  },

  {
    slug: 'find-in-a-list',
    category,
    title: 'Find something in a list',
    icon: 'search',
    lead: 'Search, sort, or tick several and publish them together.',
    diy: 'self',
    checked: CHECKED,
    body: [
      path(['Content'], { tool: 'structure' }),
      p('Every list under `Content` works the same way.'),
      shot('content-table'),
      h('Find one'),
      steps(
        'Open the list, like `Sermons`.',
        'Type a few letters of the title in the search box.',
        'Click the row to open it.',
      ),
      bullets(
        'The tabs narrow the list: `All`, `Live` and `Drafts`. Events have `Coming up`, `Past` and `Drafts`.',
        'Click a column name to sort by it. On a phone, use `Sort by`.',
        'On a computer, `Pages` shows a picture of each page that is on the website. Rest the mouse on one to see it bigger.',
        'The links under the title lead to related lists, like `Series` or `Question groups`.',
      ),
      h('What the pill on a row means'),
      table(
        ['Pill', 'Meaning'],
        ['`Live`', 'On the website, nothing waiting'],
        ['`Changes`', 'On the website, with newer changes not published yet'],
        ['`Draft`', 'Not on the website yet'],
        ['`Ended`', 'Its last day has passed'],
        ['`Archived`', 'A page taken off the website and kept'],
      ),
      h('Work on several at once'),
      steps('Tick the box at the left of each row.', {
        text: 'Use the bar at the bottom: `Publish` or `Move to Trash`.',
        see: 'a message with `Undo` for a few seconds after a move to the Trash.',
      }),
      fold(
        'One of them stayed behind',
        p(
          'A draft that is missing something, like a title or a web address, cannot be published. The message names it and it stays ticked. Open it, fix it and publish it from there.',
        ),
      ),
      fix(
        'I cannot find my page',
        bullets(
          'Home, About, Contact and the other main pages are not in the list. Choose `Built-in pages` under the title.',
          'Password pages are under `Private pages`.',
          'Check the tab. `Live` hides drafts; `All` shows everything.',
          'Try `Search or jump to` at the top. It looks through every list at once.',
        ),
      ),
      related('take-down-and-bring-back', 'find-your-way'),
    ],
  },

  {
    slug: 'phone-editing',
    category,
    title: 'Use the Studio on your phone',
    icon: 'bolt',
    lead: 'The same Studio, with the weekly jobs a thumb apart.',
    diy: 'self',
    checked: CHECKED,
    body: [
      steps(
        'Open the website address with **/studio** on the end and sign in.',
        'Tap the menu button at the top left.',
        'Choose `Quick update` for a weekly job, or `Content` for anything else.',
      ),
      bullets(
        'The plus button at the top starts a sermon, event, notice, page or news post.',
        'Lists show as cards, with the status on each.',
        'In an editor, the status and `Publish` stay at the top.',
        'To paste a link, press and hold in the box.',
        'Save a PDF to your phone before you upload it.',
      ),
      p('For a long page, a computer is easier.'),
      related('studio-on-your-phone', 'quick-update', 'post-a-photo'),
    ],
  },

  {
    slug: 'help-panel',
    category,
    title: 'Get help beside what you are editing',
    icon: 'bulb',
    lead: '`Help for this page` opens the right guide next to the form.',
    diy: 'self',
    checked: CHECKED,
    body: [
      steps(
        'Open the page, sermon or post you are working on.',
        {
          text: 'Click `Help for this page` in the row of small icons at its top right. On a narrow screen it is in the three dots there.',
          see: 'a panel beside the boxes you are typing in.',
        },
        'Follow the steps while you work. Close it with the cross.',
      ),
      bullets(
        '`Worth a look` lists things on this page you may want to fix.',
        '`How to` shows the guides for this kind of page.',
        'Some boxes have a small `How to` beside their description. It opens the part of the guide about that box.',
      ),
      related('before-you-publish', 'find-your-way'),
    ],
  },

  {
    slug: 'something-wrong',
    category,
    title: "Something's wrong?",
    icon: 'bulb',
    lead: 'The things that catch people out, and what to do about each.',
    diy: 'self',
    checked: CHECKED,
    body: [
      h('The website'),
      bullets(
        '[I published and nothing changed](guide:website-status)',
        '[I cannot find my page](guide:find-in-a-list)',
        '[I want an older version back](guide:earlier-versions)',
      ),
      fix(
        'I deleted something by mistake',
        steps(
          'If the message with `Undo` is still showing, press it.',
          'If not, open `Content` and choose `Trash (bring things back)`.',
          'Open it and press `Bring it back`.',
        ),
        p('[More about the Trash](guide:trash).'),
      ),
      h('Something looks different'),
      fix(
        'A button or a menu item is missing',
        p(
          'Helpers have a simpler Studio. `This Sunday`, `Calendar`, `Media`, `Report` and `Church accounts` are not in their menu, nothing can be deleted for good, and `Publish` reads `Ask to publish`: press it and an administrator does the rest.',
        ),
        p('`Report` also stays hidden until the website is counting visits.'),
      ),
      fix(
        'Publish is gray',
        p(
          'The reason is beside it. "Up to date on the website" means there is nothing new. "Not ready to publish yet" means a box needs filling in: open `Ready to publish` and press `Show me`.',
        ),
      ),
      fix(
        'I see "Remove field"',
        p(
          'Do not press it. It shows when a page holds something the design no longer uses, and it can take that box off every page for good. Leave it and ask Nathan.',
        ),
      ),
      h('Signing in'),
      fix(
        'I cannot sign in',
        bullets(
          'Use the same way in as last time: Google, or an email and password.',
          'Check it is the email address your invitation went to.',
          'After a while away you are signed out. Sign in again and carry on; your drafts are still there.',
          'Never had an invitation? Ask an administrator to [invite you](guide:add-a-helper).',
        ),
      ),
      h('Still stuck?'),
      p(
        'Email Nathan from the foot of Home. Say what you were trying to do and what happened instead, and add a picture of the screen if you can.',
      ),
      related('website-status', 'take-down-and-bring-back'),
    ],
  },
];
