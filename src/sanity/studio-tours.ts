// Safe to edit by hand
// =============================================================================
// This site's Studio tours, welcome and "What's new" (PORTS.md card 137)
// =============================================================================
// Plain data, kept out of kit.config.ts so src/lib/studio-tour.test.ts can read
// it in bare Node and catch a typo (a welcome naming a tour that is not there,
// an em-dash, a date that is not a date). kit.config.ts passes these on as
// `tours`, `welcome` and `whatsNew`.
//
// Rewritten 2026-12-12 for the redesigned Studio (the sidebar, the new Home, the
// collection tables, the focus bar, the section editor, the live preview). Every
// step's anchor must be drawn by a component TODAY: src/lib/studio-tour-anchors.test.ts
// reads this file and fails when a step names an anchor no component renders. When a
// screen is redesigned again, change its tour in the same piece of work.
//
// Each stop's `anchor` is what gets the spotlight:
//   - Home: 'home-banner', 'home-quick-actions', 'home-this-week' (the This Sunday
//     button), 'home-is-it-live' (the Your website card), 'home-fix-it' (Needs you),
//     'home-recent', 'home-visitors', 'home-help', 'home-ask';
//   - the sidebar and top bar (src/sanity/shell/): 'shell-rail', 'shell-collapse',
//     'shell-search', 'shell-new', 'shell-account', and one per tool,
//     'tool-<tool name>' ('tool-structure' is Content, 'tool-site-guide');
//   - a table (src/sanity/collections/): 'table-new', 'table-nav', 'table-tabs',
//     'table-search', 'table-rows', 'table-tick';
//   - the editor (src/sanity/editor/): 'editor-bar', 'editor-back', 'editor-status',
//     'editor-publish', 'editor-header', 'editor-history';
//   - a page's sections: 'page-sections', 'section-row', 'section-move',
//     'page-add-section', 'section-tabs';
//   - the live preview: 'preview-page', 'preview-size', 'preview-edit', 'preview-open',
//     'preview-tabs', 'preview-outline', 'preview-add', 'preview-more';
//   - the kit's own: 'quick-list', 'quick-submit', 'guide-index',
//     'navbar-status', 'newsletter-send-everyone';
//   - a Quick update tile: 'quick:<form id>' ('quick:post-photo');
//   - a field of the open document: 'field:<path>';
//   - Sanity's own UI: 'publish' (the footer button), 'document-actions', 'document-menu',
//     'document-form', 'pane:list', 'pane:document' (src/lib/studio-tour.ts SANITY_ANCHORS);
//   - anything else: 'css:<selector>'.
// No anchor (or one not on screen, as the sidebar is on a phone): the popover sits
// in the middle, so every body reads right with or without its cut-out.
// `goTo` opens a tool, a list or a document first ({ tool: 'quick-update' }).
// Full shapes: docs/agent/studio-kit.md, "Spotlight tours".
//
// Sample data only: never a real person's name, phone number or prayer need.
// =============================================================================

import type { TourDef, WelcomeConfig, WhatsNewEntry } from '../lib/studio-tour.ts';
import { OWN_NEWSLETTER, OWN_NEWSLETTER_TOUR } from './ownNewsletter.ts';

const ALL_TOURS: TourDef[] = [
  // The pastor's first visit (the full Studio).
  {
    id: 'welcome',
    title: 'A quick tour',
    role: 'editor',
    firstRun: true,
    steps: [
      {
        anchor: 'home-banner',
        goTo: { tool: 'home' },
        title: 'Home opens first',
        short: 'Home',
        meaning: 'home',
        body: 'Each time you sign in, Home says hello and shows what needs you this week. Nothing is public until you press Publish.',
      },
      {
        anchor: 'home-quick-actions',
        title: 'Quick buttons',
        short: 'Buttons',
        meaning: 'step',
        body: "Add Sunday's sermon, Quick update, New page, New event and This Sunday. Most weeks start with one of them.",
      },
      {
        anchor: 'shell-rail',
        title: 'The menu',
        short: 'Menu',
        meaning: 'content',
        body: 'Content, Calendar, Live preview, the Inbox and the rest are here. On a phone, tap the menu button at the top left to open the same list.',
      },
      {
        anchor: 'shell-search',
        title: 'Search or jump to',
        short: 'Search',
        meaning: 'search',
        body: 'Tap here (the magnifying glass on a phone), or press Ctrl K (Command K on a Mac), and type where you want to go: a page, a sermon, or "new sermon".',
      },
      {
        anchor: 'shell-new',
        title: 'New',
        short: 'New',
        meaning: 'pages',
        body: 'Start a sermon, event, notice, page or news post from any screen.',
      },
      {
        anchor: 'tool-site-guide',
        title: 'Help for every job',
        short: 'Help',
        meaning: 'guide',
        body: 'Site Guide explains every job, with its own search box. Stuck? Home has an email link to Nathan.',
      },
    ],
  },
  // Staff and volunteers (the staff view).
  {
    id: 'welcome-staff',
    title: 'A quick tour',
    role: 'staff',
    firstRun: true,
    steps: [
      {
        anchor: 'home-banner',
        goTo: { tool: 'home' },
        title: 'Home opens first',
        short: 'Home',
        meaning: 'home',
        body: 'It shows what needs doing this week and whether the last change is on the website.',
      },
      {
        anchor: 'tool-quick-update',
        title: 'Quick update',
        short: 'Quick update',
        meaning: 'quickUpdate',
        body: 'The small weekly jobs, made easy on a phone: a notice, an event, a news post, a photo.',
      },
      {
        anchor: 'tool-inbox',
        title: 'Inbox',
        short: 'Inbox',
        meaning: 'message',
        body: 'Messages, prayer requests, RSVPs, forms and team requests in one list. Give each one to a person and mark it Done when it has been answered, so nobody answers twice.',
      },
      {
        anchor: 'tool-site-guide',
        title: 'Help is one tap away',
        short: 'Help',
        meaning: 'guide',
        body: 'Site Guide explains every job. Nothing is public until someone presses Publish, and the Trash keeps anything deleted.',
      },
    ],
  },
  // Home's own "How this screen works".
  {
    id: 'home',
    title: 'How this screen works',
    tool: 'home',
    steps: [
      {
        anchor: 'home-banner',
        goTo: { tool: 'home' },
        title: 'Your greeting',
        meaning: 'home',
        body: 'Home is the first screen each time you sign in. It shows today and reminds you that nothing is public until you press Publish.',
      },
      {
        anchor: 'home-quick-actions',
        title: 'Quick actions',
        meaning: 'step',
        body: "Add Sunday's sermon, Quick update, New page, New event and This Sunday, which gets the coming Sunday ready.",
      },
      {
        anchor: 'home-is-it-live',
        title: 'Your website',
        meaning: 'publishing',
        body: 'A small picture of the home page, with Live or Updating beside it. After you publish, it says Live again within a few minutes. Underneath is your setup checklist: the few things only you can give, each with a Do it button.',
      },
      {
        anchor: 'home-fix-it',
        title: 'Needs you',
        meaning: 'checkup',
        body: 'One list for everything waiting on you: changes not published yet, new messages, open requests and things on the website that need a look. The most urgent is first.',
      },
      {
        anchor: 'home-recent',
        title: 'Recent edits',
        meaning: 'document',
        body: 'The last things anyone changed, newest first. Click one to open it again.',
      },
      {
        anchor: 'home-help',
        title: 'Help at the foot',
        meaning: 'guide',
        body: 'Site Guide, an email to Nathan, and "Show me around" to see these tours again. "What\'s new" lists the latest changes.',
      },
    ],
  },
  // The menu and the top bar.
  {
    id: 'getting-around',
    title: 'Getting around',
    role: 'editor',
    steps: [
      {
        anchor: 'shell-rail',
        goTo: { tool: 'home' },
        title: 'The menu',
        meaning: 'content',
        body: 'Everything you can do is listed here, in three groups: Edit the website (with Media, every picture you have uploaded), Share with the church, and Keep it running (with Church accounts, the services the website uses and who holds each login). On a phone, the menu button at the top left opens it.',
      },
      {
        anchor: 'tool-structure',
        title: 'Content',
        meaning: 'content',
        body: 'Pages, Sermons, Events, News and notes, Questions and notices, Staff and leaders and Downloads. Each link opens a table of that kind of thing straight away.',
      },
      {
        anchor: 'shell-collapse',
        title: 'Make the menu smaller',
        meaning: 'step',
        body: 'This shrinks the menu to a strip of icons so your work has more room. Press it again to bring the words back.',
      },
      {
        anchor: 'shell-search',
        title: 'Search or jump to',
        meaning: 'search',
        body: 'On a phone, tap the magnifying glass at the top. On a computer, press Ctrl K (Command K on a Mac) from anywhere. Type a few letters to find a page or a sermon, or to start a new one.',
      },
      {
        anchor: 'shell-new',
        title: 'New',
        meaning: 'pages',
        body: 'A sermon, event, notice, page or news post. It opens a blank one ready for you to fill in.',
      },
      {
        anchor: 'shell-account',
        title: 'Your account',
        meaning: 'person',
        body: 'Site Guide, the keyboard shortcuts, a link to view the website, and Sign out.',
      },
    ],
  },
  // A list: Sermons stands for every table.
  {
    id: 'table',
    title: 'Finding things in a list',
    role: 'editor',
    steps: [
      {
        anchor: 'table-new',
        goTo: { pane: 'sermons;sermon' },
        title: 'Start a new one',
        meaning: 'pages',
        body: 'This button starts a new sermon here. Every list has its own: New page, New event, New post.',
      },
      {
        anchor: 'table-tabs',
        title: 'All, Live, Drafts',
        meaning: 'step',
        body: 'Live is on the website. Drafts have never been published. The number is how many are in each. Events use Coming up, Past and Drafts.',
      },
      {
        anchor: 'table-search',
        title: 'Find one by its title',
        meaning: 'search',
        body: 'Type a few letters. The list narrows as you type, and "Clear the search" brings everything back.',
      },
      {
        anchor: 'table-rows',
        title: 'Click a row to open it',
        meaning: 'document',
        body: 'Each row shows its title, whether it is Live, Changes or Draft, and when it was last updated. Click a column name to sort by it.',
      },
      {
        anchor: 'table-tick',
        title: 'Tick several at once',
        meaning: 'publishing',
        body: 'Tick the boxes and a bar appears at the bottom with Publish and Move to Trash. If you move something to the Trash by mistake, press Undo straight away.',
      },
      {
        anchor: 'table-nav',
        title: 'Related lists',
        meaning: 'content',
        body: 'The links under the title lead to the other lists in this part, like Series and the sermon page settings. "How this works" explains the area.',
      },
    ],
  },
  // Walk-throughs of the editor. They start from startTour('<id>') or a What's new
  // "Show me", and open the document first (goTo), since the bar and Publish are only
  // on screen with a document open.
  {
    id: 'sermon-editor',
    title: "Adding Sunday's sermon",
    steps: [
      {
        anchor: 'field:title',
        goTo: { create: 'sermon' },
        title: 'The title',
        body: 'Type the sermon title. The date and the preacher are already filled in.',
      },
      {
        anchor: 'field:date',
        title: 'The date is filled in',
        body: 'It starts as the Sunday just gone. Change it only if the sermon was on another day.',
      },
      {
        anchor: 'field:passage',
        title: 'The Bible passage',
        body: 'Type it like "John 10:1-18". The website adds a link to read it.',
      },
      {
        anchor: 'editor-publish',
        title: 'Publish',
        body: 'Publish is the solid button at the top right. If it is grey, the reason is beside it, like "Nothing new to publish".',
      },
      {
        anchor: 'editor-status',
        title: 'Then watch the status',
        body: 'It says "Updating the website" for a few minutes, then "Live on the website". The video link is on the "Video, audio and notes" tab; add it before you publish.',
      },
    ],
  },
  {
    id: 'editor',
    title: 'The bar at the top of every editor',
    role: 'editor',
    steps: [
      {
        anchor: 'editor-back',
        goTo: { create: 'sermon' },
        title: 'The way back',
        body: 'This takes you to the list you came from, like Sermons. Your typing is already saved as a draft.',
      },
      {
        anchor: 'editor-status',
        title: 'The status',
        body: 'Draft means never published. Live means it is on the website. Changes means the website has an older copy.',
      },
      {
        anchor: 'editor-publish',
        title: 'Publish',
        body: 'The one button that puts your words on the website. It stays grey until there is something new to publish.',
      },
      {
        anchor: 'editor-header',
        title: 'Who changed it, and when',
        body: 'This line says when it was last saved and by whom.',
      },
      {
        anchor: 'editor-history',
        title: 'History',
        body: 'Opens the earlier versions, so you can see what changed and go back to one.',
      },
      {
        title: 'Ready to publish',
        body: 'The toolbar above the form has "Ready to publish" with a count of what is left, like a missing picture description. "Show me" jumps to each one. "Before you publish" has a longer check.',
      },
      {
        anchor: 'document-menu',
        title: 'The "..." menu',
        body: 'Discard changes, Take off the website and Move to Trash are here. After either of the last two, a message with Undo stays for a few seconds. Pages have Archive instead.',
      },
    ],
  },
  {
    id: 'page-builder',
    title: 'Building a page with sections',
    role: 'editor',
    steps: [
      {
        anchor: 'page-sections',
        goTo: { doc: 'homePage' },
        title: 'A page is a stack of sections',
        body: 'Each row is one section: a banner, a block of words, a photo, the service times. They show on the page in this order.',
      },
      {
        anchor: 'section-row',
        title: 'Click a row to change it',
        body: 'A wide editor opens with tabs: Words, Pictures, Look and More. The "..." on the row has Duplicate, Hide from visitors and Remove.',
      },
      {
        anchor: 'section-move',
        title: 'Move up and Move down',
        body: 'These buttons slide a section up or down one place. The row says "section 2 of 9" so you can see where it sits.',
      },
      {
        anchor: 'page-add-section',
        title: 'Add a section',
        body: 'Opens a big window with a picture of every kind of section. Type "map" or "giving" to search, and press Enter to add the first result. Saved sections are in the list on the left.',
      },
      {
        anchor: 'editor-publish',
        title: 'Publish when it reads right',
        body: 'Nothing changes on the website until you publish. "Ready to publish" at the top of the form lists anything still to do.',
      },
    ],
  },
  {
    id: 'live-preview',
    title: 'Editing while you look at the page',
    role: 'editor',
    steps: [
      {
        anchor: 'preview-page',
        goTo: { tool: 'presentation' },
        title: 'Pick the page',
        body: 'Home, About, a sermon, any page. The real page shows beside the editor, with your unpublished changes in place.',
      },
      {
        anchor: 'preview-size',
        title: 'Desktop or Phone',
        body: 'Phone shows the page the way it looks on a phone, which is how most visitors read it.',
      },
      {
        anchor: 'preview-edit',
        title: 'Edit mode',
        body: 'On: click words or a picture on the page to change them. Off: the page works like the website, so you can follow links.',
      },
      {
        anchor: 'preview-tabs',
        title: 'This page, All pages',
        body: 'This page lists the sections of the page you are looking at. All pages lists every page so you can switch.',
      },
      {
        anchor: 'preview-outline',
        title: 'Click a section to change it',
        body: 'Click a card and the page scrolls to that section while its editor opens. Drag a card to move it, or use Move up and Move down in its "..." menu.',
      },
      {
        anchor: 'preview-add',
        title: 'Add a section here',
        body: 'Add, between two sections, opens the Add a section window and puts the new one in that spot.',
      },
      {
        anchor: 'preview-open',
        title: 'Open on the website',
        body: 'Shows the live page in a new tab. It says "Not on the website yet" until the page is published.',
      },
    ],
  },
  // Quick update's own "How this screen works".
  {
    id: 'quick-update',
    title: 'How this screen works',
    tool: 'quick-update',
    steps: [
      {
        anchor: 'quick-list',
        goTo: { tool: 'quick-update' },
        title: 'Pick a job',
        meaning: 'post',
        body: 'Each button opens one short form, with nothing else on the screen.',
      },
      {
        anchor: 'quick:sermon',
        title: "Sunday's sermon",
        meaning: 'scripture',
        body: 'The title and the video link are enough. The date is already last Sunday.',
      },
      {
        anchor: 'quick:post-photo',
        title: 'Post a photo',
        meaning: 'image',
        body: 'From your camera or your photos. It is saved as a draft for you to check and publish.',
      },
      {
        anchor: 'quick:bulletin',
        title: 'The bulletin',
        meaning: 'download',
        body: 'Pick the PDF and the Sunday it is for. It shows at /bulletin/ a few minutes later.',
      },
      {
        anchor: 'quick:rsvps',
        title: 'Messages and RSVPs',
        meaning: 'message',
        body: 'These two tiles open the Inbox: what people sent through the website, and who is coming to an event.',
      },
    ],
  },
  {
    id: 'bulletin-editor',
    title: 'Putting up the bulletin',
    steps: [
      {
        anchor: 'field:date',
        goTo: { create: 'download' },
        title: 'The Sunday it is for',
        body: 'The newest date shows first at /bulletin/.',
      },
      {
        anchor: 'field:file',
        title: 'The PDF',
        body: 'Upload it here. Anything uploaded is public, so leave out private phone numbers and prayer requests.',
      },
      {
        anchor: 'editor-publish',
        title: 'Publish',
        body: 'The address /bulletin/ always opens the newest one, so a QR code on the printed bulletin never needs changing.',
      },
    ],
  },
  {
    id: 'newsletter-editor',
    title: 'Sending the newsletter',
    role: 'editor',
    steps: [
      {
        anchor: 'field:subject',
        goTo: { create: 'newsletter' },
        title: 'The subject line',
        body: 'What people see in their inbox. Short and specific beats clever.',
      },
      {
        anchor: 'field:includeSermon',
        title: 'What goes in',
        body: "This week's sermon and the next two weeks of events fill themselves in when you send it.",
      },
      {
        anchor: 'editor-publish',
        title: 'Publish, then send a test',
        body: 'Only the published issue is sent. In the three dots at the bottom right, press "Send a test to me" and read it on your phone.',
      },
      {
        anchor: 'newsletter-send-everyone',
        title: 'Send it to everyone',
        body: 'Happy with the test? "Send to everyone" sends it once. A correction is a new issue.',
      },
    ],
  },
];
// A phone has no collapsible rail, so the "Make the menu smaller" step would only be a note about a
// button that is not there. Dropped at load on a phone-sized window (the unit tests run in Node, where
// there is no window, and see every step).
const ON_PHONE = typeof window !== 'undefined' && window.matchMedia?.('(max-width: 899px)').matches;
const PHONE_SKIPS = new Set(['shell-collapse']);
export const TOURS = ALL_TOURS.filter(
  (tour) => OWN_NEWSLETTER || tour.id !== OWN_NEWSLETTER_TOUR,
).map((tour) =>
  ON_PHONE
    ? { ...tour, steps: tour.steps.filter((st) => !PHONE_SKIPS.has(st.anchor ?? '')) }
    : tour,
);

export const WELCOME: WelcomeConfig = {
  title: 'Welcome to your church website',
  body: 'This is where you look after the website. You cannot break anything by looking around: nothing changes for visitors until you press Publish.',
  points: [
    'Home shows what needs you this week, with a row of buttons for the common jobs.',
    'The menu on the left has your sermons, events, pages and posts as lists you can search.',
    'The Site Guide explains every job, step by step.',
  ],
};

export const WHATS_NEW: WhatsNewEntry[] = [
  {
    date: '2027-01-02',
    title: 'People can invite a friend',
    items: [
      'Invite a friend is a new page. Someone picks this Sunday or Wednesday night, adds their first name if they like, and texts the card to a friend from their own phone.',
      'The friend opens a page that starts with the name of the person who asked, then says when, where, which door and what to expect.',
      'The words are yours to change. "Change the invitation people send" in the Site Guide shows where.',
    ],
  },
  {
    date: '2026-12-19',
    title: 'See your pages, and watch them go live',
    items: [
      'After you press Publish, a small card lays three bricks: Saved, Building, Live. When the page is up, it shows you the page with a See it button.',
      'This Sunday is a brick wall. Each finished job lays a brick, so you can see what is left at a glance.',
      'Home follows the week: getting Sunday ready from Thursday, the service times on Sunday, then a reminder to add the recording.',
      'The Pages list shows a picture of each page. Rest the mouse on one to see it bigger.',
      'Search (Ctrl K) shows a picture of the page you are on, and can publish it or copy its link.',
      'On a computer, drag something on the Calendar to another day to move it. There is an Undo, and the website changes only when you publish.',
      'The menu takes you back to where you left off.',
    ],
  },
  {
    date: '2026-12-19',
    title: 'A new Site Guide',
    items: [
      'The Site Guide has a contents list at the side, a search box that looks through every word, and links from one page to the next.',
      'Every page was checked against the Studio and rewritten to be shorter. Open a line that folds out only if you need it.',
      'Stuck? "Something\'s wrong?" lists the things that catch people out, with what to do about each.',
      'Search or jump to, at the top of every screen, finds pages of the guide too.',
    ],
  },
  {
    date: '2026-12-13',
    title: 'More from the rota',
    items: [
      'Rota now takes any service: add a Wednesday Bible study or a one-off like Christmas Eve under Services, and each one gets its own columns.',
      'A job can need more than one person. Set it under Jobs.',
      'Volunteers lists everyone on the rota. Tick the jobs they do and add dates they are away, and the rota suggests the right people first.',
      'Copy from... fills a date from an earlier one, and Print this month gives you a page for the notice board.',
      'Reminders go out three days before every service.',
    ],
  },
  {
    date: '2026-12-13',
    title: 'A serving rota',
    items: [
      'Rota, under Share with the church, shows who is serving each Sunday: greeters, sound, slides, nursery, coffee and readers. Click a spot to ask someone, or Copy last week to fill a Sunday in one go.',
      'Volunteers are your contacts. Add a new one from the rota and they get a contact card with the tag volunteer.',
      'When email is switched on, everyone on the rota gets a reminder three days before, with a button to say yes and a link to say they can\'t make it. A "can\'t make it" shows in the Inbox and on the bell.',
      'On a phone each Sunday is its own card.',
    ],
  },
  {
    date: '2026-12-13',
    title: 'One Inbox, and Contacts',
    items: [
      'Messages, prayer requests, RSVPs, forms and team requests now sit together in the Inbox, under Share with the church. Pick New, Mine, Done or All, or one kind.',
      'Open any item to give it to someone, mark it In progress or Done, leave a private note, or press Reply by email to answer from your own email app.',
      'Contacts keeps one card per person who has written, signed up or RSVPed: their stage, tags, notes and everything they sent, newest first.',
      'Everyone you add to the Studio can see contacts and prayer requests. The words of a prayer request still go only to the person who prays over them.',
    ],
  },
  {
    date: '2026-12-13',
    title: 'A bell for what is new',
    items: [
      'The bell at the top, beside New, shows a number when something needs a look: a new message, a team request, RSVPs, a website update that did not go through, or an account that renews soon.',
      'Click the bell to see them listed by day. Click any line to go straight to that screen, or press Mark all read to clear the number.',
      'It checks quietly once a minute while the Studio is open. On a phone the list slides up from the bottom.',
    ],
  },
  {
    date: '2026-12-13',
    title: 'Your setup checklist and Church accounts',
    items: [
      'Home has a checklist of what only you can give: your first five events, the giving funds, photos and releases, a bulletin, the Christmas Eve time and where pastor@ mail should go. Each item has a Do it button that opens the right screen, and ticks itself off when it is done.',
      'Church accounts, under Keep it running, lists the services the website uses (Tithely, Facebook, TikTok, YouTube, Google, Cloudflare and more), whether each is connected, who holds the login and when anything renews.',
      'On a phone, the five buttons at the top of Home now sit in tidy rows.',
    ],
  },
  {
    date: '2026-12-13',
    title: 'A cleaner Home',
    items: [
      "Home opens with a greeting and one row of buttons: Add Sunday's sermon, Quick update, New page, New event and This Sunday.",
      'Your website shows a small picture of the home page with its Live or Updating label. Every status in the Studio now uses the same few colors.',
      'Cards show a gray outline while they load, and an empty list shows one of the church icons with one button to get started.',
      'The menu on the left is lighter: the screen you are on is marked with a thin line instead of a solid block.',
    ],
  },
  {
    date: '2026-12-12',
    title: 'A new look for the Studio',
    items: [
      'Home is shorter: a greeting with one row of buttons, your website with its Live or Updating label, and one list called Needs you.',
      'The menu on the left opens lists of your pages, sermons, events and news posts straight away. Search them, filter them with All, Live and Drafts, and tick several to publish or move to Trash together. Move to Trash has an Undo.',
      'Every editor has a bar at the top with a way back to the list, the status, and a solid Publish button. After you publish it says "Updating the website" and then "Live on the website".',
      'Press Ctrl K (Command K on a Mac) to search or jump to anything, or start a new sermon, event, notice, page or post.',
    ],
    tour: 'getting-around',
  },
  {
    date: '2026-12-12',
    title: 'Building pages is easier',
    items: [
      'Add a section opens a big window with a picture of every kind of section. Type a word like "map" or "giving" to search, and press Enter to add the top result.',
      'Each section has Move up and Move down buttons, and a "..." menu with Duplicate and Remove. Click a section to open a wide editor with the tabs Words, Pictures, Look and More.',
      'Live preview has a This page outline: click a section to change it, drag to reorder, and use Add between sections. The bar above the page has Desktop and Phone, and Edit mode.',
    ],
    tour: 'page-builder',
  },
  {
    date: '2026-10-19',
    title: 'New in Quick update',
    items: [
      'Add an event: it goes on the Events page and drops off once it is over.',
      'Write a short news post from your phone.',
      "Put up this week's bulletin: pick the PDF and the Sunday it is for.",
      'Messages and RSVPs are one tap away.',
    ],
    tour: 'quick-update',
  },
];
