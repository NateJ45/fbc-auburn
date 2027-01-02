// Safe to edit by hand. How to write a guide: docs/agent/studio-guides.md
// Site Guide, "Pages and words": editing, building and organizing pages.
// The pages about each kind of section are in sections.ts.

import type { Guide } from './content.ts';
import {
  CHECKED,
  bullets,
  copy,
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

const category = 'Pages and words' as const;
const base = { category, diy: 'self', checked: CHECKED } as const;

/** The everyday ones, listed first. */
export const pageGuides: Guide[] = [
  {
    ...base,
    slug: 'edit-a-page',
    title: 'Change the words on a page',
    icon: 'document',
    lead: 'Open the page, click the section, type, publish.',
    body: [
      path(['Content', 'Pages'], { pane: 'pages' }),
      steps(
        'Open `Content`, then `Pages`, and click the page. Home, About and Contact are in the `Built-in pages` menu under the title.',
        {
          text: "Click the section's row.",
          see: 'a wide editor with the tabs `Words`, `Pictures`, `Look` and `More`.',
        },
        'Change the words, then close the editor with the cross.',
        'Press `Publish` at the top right. On a phone it is at the bottom.',
      ),
      shot('edit-page'),
      p(
        'Not sure which section it is? Open the page in `Live preview` and click the words. [How](guide:edit-while-you-look).',
      ),
      h('How a page is built'),
      p(
        'A page is a stack of sections, one on top of the other. You change what is inside each one. The design looks after the colors and the spacing, so you cannot spoil how it looks.',
      ),
      p(
        'On the main pages, like Contact and Sermons, the sections are under the `Page layout` tab. The contact form and the sermon list are sections too, so you can put words above or below them.',
      ),
      related('build-a-page', 'edit-while-you-look', 'before-you-publish'),
    ],
  },

  {
    ...base,
    slug: 'edit-while-you-look',
    title: 'Edit while you look at the page',
    icon: 'play',
    lead: 'Live preview shows the real page beside the editor, with your changes in it.',
    body: [
      path(['Live preview'], { tool: 'presentation' }),
      steps(
        'Open `Live preview` in the menu.',
        'Pick the page from the `Page` menu above it.',
        {
          text: 'Click any words or picture on the page.',
          see: 'the box that holds them, ready to change.',
        },
        'Press `Publish` when it looks right. Until then only you see it.',
      ),
      shot('live-preview'),
      h('The bar above the page'),
      table(
        ['Button', 'What it does'],
        ['`Desktop` and `Phone`', 'Shows the page at that size. Most visitors use a phone'],
        ['`Edit mode`', 'On, a click opens the words. Off, links work as on the website'],
        ['`Open on the website`', 'The page as visitors see it now, in a new tab'],
      ),
      h('The list of sections'),
      p('`This page` lists the sections beside the page. `All pages` lets you switch page.'),
      bullets(
        'Click a section to open it. Drag it to move it.',
        'Its three dots have `Change it`, `Duplicate`, `Hide from visitors` and `Remove`.',
        'Press `Add` between two sections to put a new one there.',
      ),
      related('edit-a-page', 'build-a-page', 'share-a-preview'),
    ],
  },

  {
    ...base,
    slug: 'build-a-page',
    title: 'Add, move or remove a section',
    icon: 'blocks',
    lead: 'Every page is a list of sections you can add to and rearrange.',
    body: [
      h('Add one'),
      steps(
        'Open the page and press `Add a section` under the list, or `Add a section here` between two rows.',
        'Type what you want in the search box, or pick a group on the left.',
        { text: 'Press its picture.', see: 'the new section, open and ready to fill in.' },
        'Change the example words, then press `Publish`.',
      ),
      p('[What each kind is for](guide:section-library).'),
      h('Move, copy, hide or remove one'),
      table(
        ['To', 'Use'],
        ['Move it', '`Move up` and `Move down` on its row'],
        ['Copy it', '`Duplicate`, in the three dots on its row'],
        [
          'Take it off the page but keep it',
          '`Hide from visitors`, in the same three dots. `Show to visitors` brings it back',
        ],
        ['Take it away', '`Remove`, in the same three dots'],
      ),
      h('Inside a section'),
      p(
        '`Previous section` and `Next section` at the top go up and down the page. `See it on the page` opens it in Live preview.',
      ),
      fix(
        'A section will not publish',
        p(
          'Its row says what is missing, like "Goal amount is missing". Open it and fill that in. `Ready to publish` lists everything left on the page, with a `Show me` button for each.',
        ),
      ),
      fix(
        'I removed a section by mistake',
        p(
          'Open the three dots at the bottom right and choose `Undo last change`. If you have not published, `Discard changes` puts the whole page back as it is on the website.',
        ),
      ),
      related('section-library', 'reuse-sections', 'section-looks'),
    ],
  },

  {
    ...base,
    slug: 'add-a-page',
    title: 'Add a new page',
    icon: 'add',
    lead: 'Start from a template, put in your own words, and add it to the menu.',
    takes: 'About 20 minutes',
    body: [
      path(['Content', 'Pages'], { pane: 'pages;page' }),
      steps(
        'Press `New` at the top and choose `Page`.',
        'Pick a starting point, like **Visitors: Plan a visit** or **Blank: Simple page**. [What each one gives you](guide:page-templates).',
        'Type the `Page title`, then press `Generate` beside `Web address`.',
        'Replace the example words, and add or remove sections.',
        'To put it in the menu, open `Menu placement` and turn on `Show in the top menu`.',
        'Press `Publish`.',
      ),
      note(
        'caution',
        'Settle the web address before you publish',
        'People save it and share it. You can [change it later](guide:rename-a-page), but it is simpler to get it right now.',
      ),
      p(
        'Some addresses are already used by the website. If you pick one, the Studio tells you and you can choose another.',
      ),
      related('page-templates', 'menus-and-footer', 'share-a-preview'),
    ],
  },

  {
    ...base,
    slug: 'home-page',
    title: 'Change the home page',
    icon: 'home',
    lead: 'It works like any other page, with a few sections that look after themselves.',
    body: [
      path(['Content', 'Pages', 'Home'], { doc: 'homePage' }),
      steps(
        'Open `Content`, then `Pages`, and choose `Home` in the `Built-in pages` menu.',
        'Open the `Page layout` tab.',
        'Click a section to change it, or use `Move up` and `Move down`.',
        'Press `Publish`.',
      ),
      note(
        'positive',
        'The times are not typed here',
        'The This Sunday card and This week read them from `Church facts`. [Change them there](guide:church-facts).',
      ),
      h('Sections that are special on Home'),
      bullets(
        'Keep the `Opening banner` first. It holds the welcome and the This Sunday card.',
        'The first `Steps along a path` is drawn as "Your first Sunday".',
        'The first `Photo beside words` is drawn as "Who we are".',
        '`This week` and `Watch` sit side by side when one follows the other.',
      ),
      fold(
        'Choose what is behind the welcome',
        steps(
          'Open the `Opening banner` and go to `Pictures`.',
          'Under `What is behind the welcome?` pick a photo or a film, or the church at dusk.',
          'Press `Publish`.',
        ),
        p(
          'The church at dusk is a drawing of your building with its lights on. Each lit window is one of the groups on your Ministries page. Your photo and films stay saved, so you can change back.',
        ),
      ),
      fold(
        'Change the moving picture behind the welcome',
        steps(
          'Make a clip 15 to 30 seconds long: wide, silent, an .mp4 file under 3 MB.',
          'Make a small copy, 640 pixels wide and under 1 MB.',
          'In the `Opening banner`, put the first in `Background video` and the small one in `Phone video`.',
          'Keep the `Background photo`. It shows first, and some visitors only see that.',
        ),
      ),
      related('church-facts', 'build-a-page', 'seasonal-patterns'),
    ],
  },

  {
    ...base,
    slug: 'writing-help',
    title: 'Get help with the words',
    icon: 'bulb',
    lead: 'The Studio can suggest a description, a summary or a tidier paragraph.',
    body: [
      steps(
        'Write the page first. The suggestion is made from your words.',
        'Press the button under the box, like `Suggest a Google description`. In the main text, click in a paragraph and press `Improve this paragraph`.',
        'Read the suggestion and change anything you like.',
        'Press `Use this`, `Try again` or `No thanks`.',
      ),
      note(
        'caution',
        'Check the facts',
        'An AI writes these. Read every one before you use it, above all the times, dates and names.',
      ),
      fold(
        'It says the paragraph would lose something',
        p(
          'A paragraph with bold words or a link in it cannot be swapped whole. Press `Copy the words` and paste them in yourself.',
        ),
      ),
      fold(
        'I do not see the buttons',
        p(
          'Writing help is not switched on, or you have used about 30 suggestions this hour. Wait an hour, then ask Nathan.',
        ),
      ),
      related('seo-fields', 'images-and-alt', 'news-post'),
    ],
  },
];

/** Grouped under small headings in the contents. */
export const morePageGuides: Guide[] = [
  {
    ...base,
    group: 'Ready-made pages and sections',
    slug: 'page-templates',
    title: 'Start a page from a template',
    icon: 'blocks',
    lead: 'A template is a page already laid out, with sensible words in every box.',
    was: [
      'templates-visitors',
      'templates-about',
      'templates-ministries',
      'templates-life-events',
      'templates-seasonal',
      'templates-sermons-news',
    ],
    body: [
      steps(
        'Press `New` at the top and choose `Page`, then pick a template.',
        'Type the `Page title` and press `Generate` beside `Web address`.',
        'Replace every line that starts **Example:** with your own words.',
        'Open each button and pick the page it goes to.',
        'Fill in what the Studio marks in red, then press `Publish`.',
      ),
      note(
        'primary',
        'What "Example:" means',
        'Only the church can say it: a name, a day, a room. A section that still has one shows a warning, so it does not go live by accident.',
      ),
      h('Visitors'),
      table(
        ['Template', 'What you get'],
        ['`Plan a visit`', 'Service times, what to expect, common questions and the map'],
        ['`Next steps`', 'From following Jesus to baptism, membership and serving'],
        ['`Get in touch`', 'Phone, email, address, the map and a form'],
      ),
      h('About us'),
      table(
        ['Template', 'What you get'],
        ['`Beliefs`', 'Seven beliefs with Bible references, to put in your own words'],
        ['`Our story`', 'A timeline. Type the years and add photos'],
        ['`Leadership`', 'People from the list. Pick which groups to show'],
        ['`Pastor`', 'A letter, a few facts and his latest sermon'],
        ['`Give`', 'The ways to give, a verse and common questions'],
        ['`Pastor search`', 'The committee and where things stand'],
      ),
      h('Ministries'),
      p(
        'There is one each for `Kids`, `Students`, `Women`, `Men`, `Senior adults`, `Music`, `Missions`, `Mission trip`, `Sunday School and classes`, `Serve` and `Prayer`. For any other, use `Ministry (any)`.',
      ),
      bullets(
        'Each shows its own coming events: the ones whose name or description has its words in it, like "Kids" or "VBS".',
        '`Serve` and `Prayer` end with a form. [Make the form](guide:make-a-form) first.',
        'Lines about safety, like background checks, are examples. Keep one only if it is true.',
      ),
      h('Life events'),
      p(
        '`Baptism`, `Membership class`, `Weddings`, `Funerals and memorial services` and `Facility use` answer the first questions people ask and end with how to reach you.',
      ),
      h('Seasonal'),
      p(
        '`Event page`, `Vacation Bible School`, `Easter`, `Christmas`, `Homecoming`, `Revival week`, `Trunk-or-treat and fall festival`, `Thanksgiving meal` and `Anniversary year`.',
      ),
      p(
        'Where there is a countdown, set its `First day`. Next year, change the dates and publish again.',
      ),
      h('Sermons, news and blank'),
      p(
        '`Sermon series` introduces one series. `News` gathers posts and events. `Simple page` has a heading and some words, and `Blank page` has nothing.',
      ),
      related('add-a-page', 'seasonal-patterns'),
    ],
  },
  {
    ...base,
    group: 'Ready-made pages and sections',
    slug: 'seasonal-patterns',
    title: 'Add Easter, Christmas or another season to a page',
    icon: 'event',
    lead: 'Ready-made sections for the church year, to drop into a page you already have.',
    takes: 'About 10 minutes',
    body: [
      steps(
        'Open the page, like Home, and press `Add a section`.',
        'Choose `Saved sections` on the left.',
        'Pick one and press `Add a copy`.',
        'Replace every line that starts **Example:** and set the dates.',
        'Move it where you want it, then press `Publish`.',
      ),
      note(
        'caution',
        'Use "Add a copy" for these',
        'They are drafts with example words in them, so a synced one would show nothing.',
      ),
      h('What there is'),
      bullets(
        '**Spring:** `Easter services` and `Mission offering: Annie Armstrong (spring)`.',
        '**Fall:** `Homecoming Sunday`, `Trunk-or-treat and fall festival` and `Thanksgiving meal`.',
        '**Winter:** `Advent Sundays`, `Christmas services`, `Christmas Eve candlelight`, `Mission offering: Lottie Moon (December)` and `Snow Sunday closing notice`.',
        '**Any time:** `Revival week`, `Building fund`, `Anniversary year` and `Memorial for a member`.',
      ),
      p(
        'The building fund and the mission offerings have a goal bar. Type in the new amount when it changes. Use the memorial only with the family’s blessing.',
      ),
      h('When the season is over'),
      p(
        'Choose `Hide from visitors` in the three dots on each section, and publish. Next year, show them again and change the dates.',
      ),
      related('reuse-sections', 'snow-sunday', 'vbs-countdown'),
    ],
  },
  {
    ...base,
    group: 'Ready-made pages and sections',
    slug: 'reuse-sections',
    title: 'Use a section again on another page',
    icon: 'copy',
    lead: 'Save it once, then add a copy anywhere.',
    body: [
      h('Save one'),
      steps(
        'Open the page that has it.',
        'Open the three dots at the bottom right and choose `Save a section as preset...`.',
        'Pick the section and give it a name you will know.',
      ),
      h('Add it to a page'),
      steps(
        'Open the page and press `Add a section`.',
        'Choose `Saved sections` on the left.',
        'Pick it and press `Add a copy`.',
      ),
      p(
        'The copy is separate. Changing it changes nothing else. To have one that stays the same everywhere, [add it synced](guide:synced-sections).',
      ),
      fold(
        'Keep several sections together',
        p(
          'Open `Content`, then `Pages`, then `Saved sections`, and click the saved one. Press `Add a section` to put more in it, then publish. They go into a page together.',
        ),
      ),
      related('synced-sections', 'seasonal-patterns'),
    ],
  },
  {
    ...base,
    group: 'Ready-made pages and sections',
    slug: 'synced-sections',
    title: 'Keep a section the same on every page',
    icon: 'sync',
    lead: 'Change it in one place and every page that shows it changes too.',
    body: [
      h('Add one'),
      steps(
        'First [save the section](guide:reuse-sections), open it under `Saved sections` and press `Publish`.',
        'Open a page, press `Add a section` and choose `Saved sections`.',
        'Pick it and press `Add synced`.',
        'Press `Publish`. Do the same on each page that should show it.',
      ),
      h('Change it everywhere'),
      steps(
        'Open `Content`, then `Pages`, then `Saved sections`.',
        'Open it, change it and press `Publish`.',
      ),
      p('Every page that shows it follows in a few minutes.'),
      p(
        'One page needs different words? On that page, remove the synced one and use `Add a copy` instead.',
      ),
      related('reuse-sections'),
    ],
  },
  {
    ...base,
    group: 'Ready-made pages and sections',
    slug: 'section-looks',
    title: 'Make one section stand out',
    icon: 'image',
    lead: 'Some sections have a look you can pick. Most pages need one or two at most.',
    body: [
      h('Change one'),
      steps(
        'Open the page and click the section.',
        'Open the `Look` tab and pick one.',
        'Look at it in `Live preview`, then press `Publish`.',
      ),
      table(
        ['Look', 'What it is'],
        ['`Standard`', 'The plain page. Every section starts here'],
        ['`Feature`', 'Dark brown with white words. For the part that matters most'],
        ['`Stone`', 'A soft sand band. A gentler way to set something apart'],
        ['`Brick band`', 'Brick red with large white words. Quotes only, once a page'],
        [
          '`Brick wall`',
          'Cards with stone icons as numbered stones on a wall, or Text in columns as the bricks themselves',
        ],
      ),
      fix(
        'I picked a look and the website shows Standard',
        p(
          'Two sections with the same look never sit next to each other, so the second goes back to Standard. A Feature beside a banner with a photo does too. Move one, or pick another look.',
        ),
      ),
      fold(
        'Why is there no color picker?',
        p(
          'The looks use the church’s colors, checked so that everyone can read them. To change the colors themselves, ask Nathan.',
        ),
      ),
      related('build-a-page'),
    ],
  },

  {
    ...base,
    group: 'Forms, links and extras',
    slug: 'make-a-form',
    title: 'Make a form',
    icon: 'add',
    lead: 'Write the questions once, then put the form on any page.',
    takes: 'About 10 minutes',
    body: [
      path(['Content', 'Questions and notices', 'Forms'], { pane: 'content;form' }),
      steps(
        'Open `Content`, then `Questions and notices`, choose `Forms` under the title and press `New form`.',
        'Type the `Form name`, like **VBS sign-up**. It shows above the form.',
        'Under `What kind of form is it?`, choose `Prayer requests (kept private)` only for prayer.',
        'Pick `Who receives it`.',
        'Add your `Questions`, then press `Publish`.',
        'Open the page, press `Add a section`, choose `Form`, pick yours and publish the page.',
      ),
      p(
        'Keep it short. People fill in four questions more often than ten. Sign-ups for an event are simpler [on the event itself](guide:tell-about-an-event#Take sign-ups).',
      ),
      h('Where the answers go'),
      p(
        'They are emailed to the person you picked, and they show in the [Inbox](guide:inbox). The words of a prayer request are only in the email.',
      ),
      fold(
        'Add someone to "Who receives it"',
        p(
          'An administrator does this in `Site settings`, on the `Forms` tab: add the name, then set the email address under the list. That person gets an email with a link to confirm it. Until then their forms go to the church office.',
        ),
      ),
      related('inbox', 'sections-giving'),
    ],
  },
  {
    ...base,
    group: 'Forms, links and extras',
    slug: 'questions',
    title: 'Add or change a common question',
    icon: 'info',
    lead: 'Keep questions in one list and show them on any page.',
    body: [
      path(['Content', 'Questions and notices', 'Questions'], { pane: 'content;faqItem' }),
      steps(
        'Open `Content`, then `Questions and notices`, and choose `Questions` under the title.',
        'Click one to change it, or press `New question`.',
        'Type the `Question` the way a visitor would ask it, and the `Answer`.',
        'Pick a `Question group`, then press `Publish`.',
      ),
      p(
        'To show them, add a `Questions from the list` section to a page. For questions that belong to one page only, use `Fold-out questions` and type them there.',
      ),
      fold('Change the order', p('Type a number in `Display order`. The lowest comes first.')),
      fold(
        'Rename or add a group',
        p('Choose `Question groups` under the title of `Questions and notices`.'),
      ),
      related('sections-church', 'sections-faith'),
    ],
  },
  {
    ...base,
    checked: '2027-01-02',
    group: 'Forms, links and extras',
    slug: 'invite-a-friend',
    title: 'Change the invitation people send',
    icon: 'mail',
    lead: 'People make a card on the website and text it to a friend. You write the words. The days fill in by themselves.',
    body: [
      path(['Content', 'Pages'], { pane: 'pages' }),
      h('Change the words on the card'),
      steps(
        'Open `Content`, then `Pages`, and choose the page **Invite a friend**.',
        'Click the section `Invite a friend: make a card and send it`.',
        'Change the big words on the card or the message under it. Write it the way one person would say it to another.',
        'Press `Publish`.',
      ),
      p(
        'The day, the time and the address come from `Church facts`, and the website adds them and a link under every message. Anyone can change the message on their own phone before they send it.',
      ),
      h('Change what the friend sees'),
      p(
        'The link opens the page **You’re invited**. It starts with the name of the person who sent it: "Ruth would love to see you this Sunday." Its answers are the ones from `What to know before Sunday` on **Plan your visit**, so change them there and both pages change.',
      ),
      steps(
        'Open `Content`, then `Pages`, and choose the page **You’re invited**.',
        'Click the section `You’re invited: what the friend opens`.',
        'Change the words after the name, or say which door to use on a Wednesday night.',
        'Press `Publish`.',
      ),
      h('What people can invite a friend to'),
      bullets(
        'This Sunday and Wednesday night, always. If you [call off a Sunday](guide:snow-sunday), the card moves to the next one.',
        'Every coming event on the website. One that is cancelled, over or tagged **Sample** is left out.',
      ),
      h('Turn it off'),
      steps(
        'Open the page **Invite a friend**, then the three dots at the bottom right, and choose `Archive`.',
        'Press `Publish`. The page leaves the website, and the links to it on Home, in the menu and on each event go too.',
        'To bring it back, choose `Restore` in the same place, then press `Publish`.',
      ),
      p('Invitations people already sent still open, so nobody finds a broken link.'),
      note(
        'tip',
        'Nobody’s name is kept',
        'The first name travels inside the link, from one phone to the other. The website does not save it and never counts it.',
      ),
      related('tell-about-an-event', 'edit-a-page'),
    ],
  },
  {
    ...base,
    group: 'Forms, links and extras',
    slug: 'put-up-a-popup',
    title: 'Put up a popup',
    icon: 'notice',
    lead: 'A box over the page with one message. For the few big things each year.',
    body: [
      path(['Content', 'Questions and notices', 'Popups'], { pane: 'content;popup' }),
      note(
        'tip',
        'Would a notice do?',
        'A popup interrupts people. For everyday news, [put up a notice](guide:put-up-a-notice).',
      ),
      steps(
        'Open `Content`, then `Questions and notices`, choose `Popups` under the title and press `New popup`.',
        'Type a short `Heading` and a `Message` of a sentence or two.',
        'Add a `Button` if a page has the details.',
        'Set `Show until`, the day after the event.',
        'Pick `Which pages` and `How often`, then press `Publish`.',
      ),
      p(
        'It waits until someone has been on the page a few seconds and started to scroll. Once they close it, it stays closed.',
      ),
      fold(
        'Two popups at once',
        p(
          'Only one shows: the one that started most recently. Change the dates or switch one off.',
        ),
      ),
      related('put-up-a-notice'),
    ],
  },
  {
    ...base,
    group: 'Forms, links and extras',
    slug: 'vbs-countdown',
    title: 'Count down to VBS or another big day',
    icon: 'event',
    lead: 'Days to go, then "happening now", then a thank-you. It changes by itself.',
    body: [
      steps(
        'On the page, press `Add a section` and choose `Countdown`.',
        'Say what it counts down to, like **Vacation Bible School**.',
        'Set the `First day`, and the `Last day` if it runs all week.',
        'Press `Publish`.',
      ),
      p(
        'To hide it once the day is over, empty the line that shows afterward. Next year, set the new dates.',
      ),
      related('seasonal-patterns', 'sections-dates'),
    ],
  },
  {
    ...base,
    group: 'Forms, links and extras',
    slug: 'short-links',
    title: 'Make a short link like /vbs',
    icon: 'redirect',
    lead: 'One easy word after the website’s address, for a bulletin, a flyer or a slide.',
    body: [
      path(['Quick update', 'Make a short link'], { tool: 'quick-update' }),
      steps(
        'Open `Quick update` and press `Make a short link`.',
        'Type the word in `Short address`, like **vbs**. The whole address shows with it.',
        'Under `Where does it go?`, pick a page on this website or paste another address.',
        'For one event, set the `Last day`.',
        { text: 'Press `Publish`.', see: 'the link working in about two minutes.' },
      ),
      p('If the word is taken, a red note says so. Pick another, like **vbs-2027**.'),
      h('Change or end one'),
      bullets(
        'Open `Content`, then `Pages`, then `Short links`, and click it.',
        'Pick a new place for it to go. Printed bulletins and codes keep working.',
        'To end it, set the `Last day` to yesterday. Publish either way.',
      ),
      related('qr-codes', 'rename-a-page'),
    ],
  },
  {
    ...base,
    group: 'Forms, links and extras',
    slug: 'qr-codes',
    title: 'Make a QR code to print',
    icon: 'image',
    lead: 'The square code people scan with a phone camera.',
    body: [
      steps(
        '[Make a short link](guide:short-links) to the page first, and publish it.',
        'In the short link, open the three dots at the bottom right and choose `QR code`.',
        'Press `Download SVG` for a printer, or `Download PNG` for Word, Canva or a slide.',
        'Print one and scan it with your own phone before you print the rest.',
      ),
      p('Make it at least an inch wide, with white space around it.'),
      note(
        'tip',
        'Why a short link?',
        'You can point it somewhere new later and the printed code still works. A code made from a page itself cannot change.',
      ),
      note(
        'caution',
        'Before the website moves to its own address',
        'Codes made now hold the temporary address. Make them again after the move.',
      ),
      related('short-links', 'bulletin'),
    ],
  },
  {
    ...base,
    diy: 'mixed',
    group: 'Forms, links and extras',
    slug: 'add-a-widget',
    title: 'Add a widget from another website',
    icon: 'code',
    lead: 'A map, a calendar, a sign-up sheet or a giving box, pasted in.',
    body: [
      steps(
        'Copy the link, or the embed code, from the other website.',
        'On the page, press `Add a section` and choose `Custom code or embed`.',
        {
          text: 'Paste it into `Paste a link or embed code here`.',
          see: 'a line under the box saying what it found.',
        },
        'Look at it in `Live preview`, then press `Publish`.',
      ),
      p(
        'A plain link is enough for YouTube, Vimeo, Facebook video, Google Maps, Calendar and Forms, Spotify, Apple Podcasts, Planning Center, Tithe.ly, Givelify, Subsplash, SignUpGenius and Calendly.',
      ),
      note(
        'caution',
        'Leave "Runs directly on the page" off',
        'With it on, the code can do anything the website can. Turn it on only when a company you trust says it is needed, and ask Nathan if you are not sure.',
      ),
      h('Have an AI make one'),
      p('Say what you want, then add this sentence so that it comes as one piece to paste:'),
      copy(
        'Give me a single self-contained HTML snippet with inline CSS and JS, no external build step.',
        'Add this to what you ask',
      ),
      fix(
        'The widget does not work',
        bullets(
          'Read the yellow warning under the box, if there is one. It says what is blocked.',
          'Ask the AI to fix it, and tell it the code runs in a sandboxed iframe with no cookies or localStorage.',
          'A widget cannot keep what people type. For sign-ups, [make a form](guide:make-a-form).',
        ),
      ),
      related('sections-media', 'make-a-form'),
    ],
  },

  {
    ...base,
    group: 'Addresses and privacy',
    slug: 'rename-a-page',
    title: "Change a page's web address",
    icon: 'redirect',
    lead: 'The old address keeps working. The Studio sees to it.',
    body: [
      steps('Open the page and change its `Web address`.', {
        text: 'Press `Publish`.',
        see: 'the new address working, and the old one sending people on to it.',
      }),
      p(
        'Links in the menu and on other pages follow by themselves when they were picked from the list. You can see every forward under `Content`, `Pages`, `Redirects`.',
      ),
      fold(
        'Forward an address that was never on this website',
        steps(
          'Open `Content`, then `Pages`, then `Redirects`, and press `New redirect`.',
          'Type the `Old address`, like **/old-page**.',
          'In `Send them to`, type the new one, like **/contact**.',
          'Press `Publish`.',
        ),
      ),
      p('Keep old redirects. They cost nothing, and someone may still have the old address.'),
      related('short-links', 'keep-links-working'),
    ],
  },
  {
    ...base,
    group: 'Addresses and privacy',
    slug: 'make-a-page-private',
    title: 'Hide a page, or put a password on it',
    icon: 'info',
    lead: 'Two ways to keep a page quiet. Pick the one that fits.',
    body: [
      table(
        ['', 'Hidden', 'Private'],
        ['Who can open it', 'Anyone with the link', 'People with the password'],
        ['Good for', 'A sign-up for a few people', 'Things for members only'],
      ),
      h('Hidden: anyone with the link can open it'),
      steps(
        'Open the page and choose the `Google and sharing` tab.',
        'Turn on `Hide this page from Google and the menus`.',
        'Press `Publish` and send the address to the people who need it.',
      ),
      h('Private: only people with the password can see it'),
      steps(
        'Open `Content`, then `Pages`, choose `Private pages` under the title and press `New private page`.',
        'Type the `Page title` and press `Generate` beside `Web address`.',
        'Add sections as on any page.',
        'Type a password and press `Save password`. Write it down: nobody can look it up later.',
        'Press `Publish`, then send people the address and the password.',
      ),
      note(
        'caution',
        'Pictures are less private than words',
        'Someone determined could find a picture from a private page. Never rely on one for photos of children.',
      ),
      p(
        'Someone who has typed the password is not asked again on that device for two weeks. A new password asks everyone again.',
      ),
      related('share-a-preview', 'seo-fields'),
    ],
  },
];
