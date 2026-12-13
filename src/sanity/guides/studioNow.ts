// Safe to edit by hand
// =============================================================================
// Site Guide: the redesigned Studio (FBC Auburn, 2026-12-12)
// =============================================================================
// New articles for the Studio as it is after the 2026-12-11 and 12-12 redesign: the
// sidebar and top bar, the lists, the editor bar, adding and moving sections, the
// live preview with its page outline, taking things off the website, and the phone.
// Appended to the guides in content.ts (guides.push), like weekly.ts. Every place,
// button and label named here is copied from the component that draws it; when a
// screen changes, change its article in the same piece of work (docs/agent/studio-kit.md,
// "Tours and guides"). Tours that go with them: src/sanity/studio-tours.ts.
//
// Same conventions as content.ts: `backticks` for a thing you click, **bold** for a
// concept, no em-dashes, US spelling, the Studio's own names. src/lib/studio-guides.test.ts
// checks the structure (every seealso names a real guide title).
// =============================================================================

import type { Guide } from './content.ts';

export const studioNowGuides: Guide[] = [
  {
    slug: 'find-your-way',
    category: 'Start here',
    title: 'Finding your way around the Studio',
    icon: 'search',
    lead: 'The menu, the search box, the New button and Home, in a few minutes.',
    diy: 'self',
    body: [
      {
        kind: 'p',
        text: 'Nothing here changes the website by looking. The website only changes when you press `Publish`.',
      },
      { kind: 'h', text: 'The menu on the left' },
      {
        kind: 'p',
        text: 'It has three groups. **Edit the website** holds `This Sunday`, `Quick update`, `Content`, `Calendar` and `Live preview`. **Share with the church** holds `Inbox` (messages, prayer requests, RSVPs, forms and team requests) `Contacts` (one card per person who has reached the church) and `Rota` (who is serving at each service). **Keep it running** holds `Checkup`, `Report`, `Church accounts` (the services the website uses, who holds each login and when anything renews) and `People`. `Site Guide`, where you are now, is at the bottom, with `View the website` and `Keyboard shortcuts`.',
      },
      {
        kind: 'p',
        text: '`Content` opens the lists: `Pages`, `Sermons`, `Events`, `News and notes`, `Questions and notices`, `Staff and leaders` and `Downloads`. A number beside one is how many are on the website, and a small red number is how many changes are waiting to be published. Press `Collapse menu` at the bottom to shrink the menu to a strip of icons, and press it again to bring the words back.',
      },
      { kind: 'h', text: 'The top bar' },
      {
        kind: 'bullets',
        items: [
          'On the left it says where you are. Inside `Content` it shows the way back, like `Content / Sermons`.',
          '`Search or jump to` finds anything by name. Press Ctrl and K together (Command and K on a Mac), type a few letters, and press Enter. It also starts new things: type "new sermon".',
          'The bell shows a number when something is new: a message, a request, RSVPs, a website update that did not go through, or an account that renews soon. Click it to see the list under `Today` and `Earlier`, click a line to open that screen, and press `Mark all read` to clear the number. Each browser keeps its own count. On a phone the list slides up from the bottom.',
          '`New` starts a `Sermon`, `Event`, `Notice`, `Page` or `News post` from any screen.',
          'Your initials open your account menu: `Site Guide`, `Keyboard shortcuts`, `View the website` and `Sign out`.',
        ],
      },
      { kind: 'h', text: 'Home' },
      {
        kind: 'p',
        text:
          'Home opens first. It has a greeting, a row of buttons (`Add Sunday’s sermon`, `Quick update`, `New page`, `New event` and `This Sunday`), a card called **Your website** that says `Live` or `Updating`, and a list called **Needs you** with everything waiting on you, most urgent first. Below those are **Coming up**, **Recent edits** and your visitor numbers. At the foot there is a link to email ' +
          'Nathan, and `Show me around` to see the tours again.',
      },
      {
        kind: 'callout',
        tone: 'primary',
        title: 'Lost? Press the home button at the top of the menu.',
        text: 'Your work is saved as you type, so leaving a screen never loses it.',
      },
      {
        kind: 'seealso',
        items: [
          'Find something in a list',
          'Using the Studio on your phone',
          'What Home in the Studio shows you',
        ],
      },
    ],
  },
  {
    slug: 'find-in-a-list',
    category: 'Start here',
    title: 'Find something in a list',
    icon: 'search',
    lead: 'Search, filter and tick several to publish or move to the Trash together.',
    diy: 'self',
    body: [
      {
        kind: 'p',
        text: 'Open `Content`, then a list: `Pages`, `Sermons`, `Events`, `News and notes`, `Questions and notices`, `Staff and leaders` or `Downloads`. Each opens as a table with the newest first.',
      },
      { kind: 'shot', key: 'content-table' },
      { kind: 'h', text: 'Find one' },
      {
        kind: 'steps',
        items: [
          'Type a few letters of the title in the box that says `Search sermons` (or pages, events, posts). The list narrows as you type.',
          'Pick a tab: `All`, `Live` (on the website), `Drafts` (never published) or `Scheduled` (set to publish by itself). Events have `Coming up`, `Past` and `Drafts`. The small number on each tab is how many are in it.',
          'Click a column name, like `Title` or `Updated`, to sort. Click it again to flip the order. On a phone, a `Sort by` box does the same.',
          'Click a row to open it. Or press the `...` at the end of the row for a short menu: `Open`, `View on the website`, `Publish` and `Move to Trash`, each shown only when it applies.',
        ],
      },
      {
        kind: 'p',
        text: 'The pill on each row says where it stands: **Live**, **Changes** (published, with newer changes waiting), **Draft**, **Scheduled** or **Ended**. The links under the title, like `Series` or `Page and podcast settings`, lead to the other lists in that part.',
      },
      { kind: 'h', text: 'Work on several at once' },
      {
        kind: 'steps',
        items: [
          'Tick the box at the left of each row. The box in the header ticks every row on screen.',
          'A bar appears at the bottom saying how many are selected. Press `Publish` to publish the drafts and changes among them, or `Move to Trash`.',
          'Moving more than one to the Trash asks you to confirm first.',
          'After `Move to Trash` a message offers `Undo`. Press it within a few seconds and everything comes back as it was.',
          'Press `Clear`, or the Esc key, to untick everything.',
        ],
      },
      {
        kind: 'callout',
        tone: 'caution',
        title: 'A draft that is missing something stays behind.',
        text: 'If one of the ticked drafts needs something first, like a title or a web address, the Studio publishes the others, leaves that one ticked and names it in the message. Open it, fix it, and publish it from there.',
      },
      {
        kind: 'seealso',
        items: [
          'Take something off the website, or bring it back',
          'Finding your way around the Studio',
        ],
      },
    ],
  },
  {
    slug: 'take-down-and-bring-back',
    category: 'Housekeeping',
    title: 'Take something off the website, or bring it back',
    icon: 'restore',
    lead: 'Take off the website, hide a section, the Trash, Archive and Undo, and what each one does.',
    diy: 'self',
    body: [
      {
        kind: 'p',
        text: 'Nothing here is final. The Trash keeps what you delete, and every one of these can be undone.',
      },
      { kind: 'h', text: 'Take one off the website but keep the words' },
      {
        kind: 'steps',
        items: [
          'Open the page, sermon, post or notice.',
          'Open the `...` menu at the bottom of the page and choose `Take off the website`.',
          'It asks first. Press `Yes, take it off`. Visitors stop seeing it, and your words stay as a draft.',
          'A message says **Taken off** and offers `Undo`. Press it within a few seconds and it goes straight back, saying **Back on the website**.',
          'To bring it back later, open it and press `Publish`.',
        ],
      },
      { kind: 'h', text: 'Hide just one section of a page' },
      {
        kind: 'p',
        text: 'Want a Christmas notice off the page in January but kept for next year? Open the section’s `...` menu, in the section list or in the Live preview outline, and choose `Hide from visitors`. The row is dimmed and tagged **Hidden**. Visitors see nothing of it, and the page closes up with no gap. Choose `Show to visitors` to bring it back, then publish.',
      },
      { kind: 'h', text: 'Delete it: the Trash' },
      {
        kind: 'steps',
        items: [
          'Open it, open the `...` menu and choose `Move to Trash`. In a list you can tick several rows and press `Move to Trash` in the bar at the bottom.',
          'A message asks **Want it back?** Press `Undo` and it returns exactly where it was.',
          'Later, open `Content`, then `Trash (bring things back)` on the Content overview, and press `Bring it back` beside anything you want.',
        ],
      },
      { kind: 'h', text: 'A page you might want again: Archive' },
      {
        kind: 'p',
        text: 'Pages have `Archive` in the `...` menu. The status reads **Archived, not published yet**, and the page leaves the website once you publish. A message offers `Publish now`. To bring it back, open the page and choose `Restore`, then publish.',
      },
      { kind: 'h', text: 'Change your mind before publishing' },
      {
        kind: 'p',
        text: 'If you have typed something you do not want and have not published, open the `...` menu and choose `Discard changes`. The website never saw it.',
      },
      {
        kind: 'callout',
        tone: 'primary',
        title: 'Something older than a few days?',
        text: 'See the guide on undoing a change from earlier in the week.',
      },
      {
        kind: 'seealso',
        items: ['Undo a change from earlier in the week', 'Find something in a list'],
      },
    ],
  },
  {
    slug: 'build-a-page',
    category: 'Pages and words',
    title: 'Build and rearrange a page',
    icon: 'blocks',
    lead: 'Add a section, move it, copy it, remove it, or reuse one you saved.',
    diy: 'self',
    body: [
      {
        kind: 'p',
        text: 'A page is a stack of **sections**: a banner, a block of words, a photo, the service times. Open a page and its sections are listed one row each, with a small picture, the section’s own heading and a line like "Text, section 3 of 9".',
      },
      { kind: 'h', text: 'Add a section' },
      {
        kind: 'steps',
        items: [
          'Press `Add a section` under the list, or `Add a section here` between two rows, to put it exactly there.',
          'A big window opens. Kinds of section are listed down the left, with the ones that suit this page first, and `Saved sections` for ones you kept. Each has a picture and a line on what it is for.',
          'Type a word in the search box, like "map", "times" or "giving". Press Enter to add the top result, or click a picture. Arrow keys move between them and Esc closes the window.',
          'The new section opens for editing. Replace the example words and press `Publish`.',
        ],
      },
      { kind: 'h', text: 'Change a section' },
      {
        kind: 'p',
        text: 'Click its row. A wide editor opens with tabs: `Words`, `Pictures`, `Look` and `More`. Styles like the banner height are small pictures you click. Use the arrows at the top to go to the section before or after, and `See it on the page` to open it in Live preview.',
      },
      { kind: 'h', text: 'Move, copy or remove' },
      {
        kind: 'bullets',
        items: [
          '`Move up` and `Move down` are the two arrow buttons on each row. The first row cannot go up and the last cannot go down.',
          'The `...` on a row has `Duplicate`, which puts a copy right below, `Hide from visitors` (it comes back with `Show to visitors`), and `Remove`.',
          'The row says "section 3 of 9" so you can tell where it sits.',
          'A row with a problem says what it is, like "Goal amount is missing". Fix it before you publish.',
        ],
      },
      { kind: 'h', text: 'Keep one to use again' },
      {
        kind: 'p',
        text: 'In the `...` menu at the bottom of the page, choose `Save a section as preset...`. It then appears under `Saved sections` in the Add a section window, either as a copy you can change or as a synced one that updates everywhere.',
      },
      {
        kind: 'callout',
        tone: 'primary',
        title: 'Nothing is public until you publish.',
        text: '`Ready to publish` at the top of the form lists what is left, with a `Show me` button for each.',
      },
      {
        kind: 'seealso',
        items: [
          'Change the words on a page',
          'Edit while you look at the page',
          'Reuse a section on other pages',
          'Change how a section looks',
        ],
      },
    ],
  },
  {
    slug: 'edit-while-you-look',
    category: 'Pages and words',
    title: 'Edit while you look at the page',
    icon: 'preview',
    lead: 'Live preview shows the real page beside the editor, with an outline of its sections.',
    diy: 'self',
    body: [
      {
        kind: 'p',
        text: 'Click `Live preview` in the menu. The page shows on the right with your unpublished changes in place. Visitors see none of it until you publish.',
      },
      { kind: 'h', text: 'The bar above the page' },
      {
        kind: 'bullets',
        items: [
          '`Page` is a menu of pages. Pick one to switch.',
          '`Desktop` and `Phone` change how the page is drawn. Phone is a real phone-sized page, which is how most visitors read it.',
          '`Edit mode` on: click words or a picture on the page to change them. Off: the page behaves like the website, so you can follow its links.',
          'The reload button reloads the page. `Open on the website` opens the live page in a new tab, and says `Not on the website yet` until it is published.',
        ],
      },
      { kind: 'h', text: 'The outline on the left' },
      {
        kind: 'p',
        text: 'The panel has two tabs. **This page** lists the page’s sections as cards, each with a picture and its heading. **All pages** lists every page so you can switch.',
      },
      {
        kind: 'steps',
        items: [
          'Click a card. The page scrolls to that section and its editor opens, wide, beside the page.',
          'Drag a card up or down to reorder, or open its `...` menu and choose `Move up` or `Move down`.',
          'The same menu has `Change it`, `Duplicate`, `Add a section below`, `Hide from visitors` and `Remove`. Remove asks `Remove it` or `Keep it` first.',
          'Press `+ Add` between two cards to open the Add a section window and put the new one in that spot.',
          'When you are done, press `Publish` in the editor.',
        ],
      },
      {
        kind: 'callout',
        tone: 'primary',
        title: 'The preview shows your draft.',
        text: 'It is the real website with your unpublished changes, so you see a change before anyone else does.',
      },
      {
        kind: 'seealso',
        items: ['Build and rearrange a page', 'Show someone a page before it goes live'],
      },
    ],
  },
  {
    slug: 'choosing-photos',
    category: 'Pictures',
    title: 'Choosing and adding photos',
    icon: 'image',
    lead: 'Which photos work, how to add one, and the one line to write about it.',
    diy: 'self',
    body: [
      { kind: 'h', text: 'Which photo' },
      {
        kind: 'bullets',
        items: [
          'Real people and real places beat stock pictures. A few smiling faces at last month’s potluck are worth more than a perfect empty sanctuary.',
          'Ask before you show someone’s face, and be careful with photos of children. Anything published is public.',
          'Pick one that still makes sense small. On a phone a photo is about as wide as a playing card.',
          'Upload the biggest version you have. The website makes the smaller sizes itself.',
        ],
      },
      { kind: 'h', text: 'Add or change one' },
      {
        kind: 'steps',
        items: [
          'Open the section or the page. In a section, use the `Pictures` tab.',
          'Click `Upload`, or drag a file onto the box. On a phone, choose `Browse`, then your camera or your photos.',
          'Fill in the description under the picture. See below.',
          'Press `Publish`.',
        ],
      },
      { kind: 'h', text: 'What the description is for' },
      {
        kind: 'p',
        text: 'Write one plain sentence about what is in the picture, for someone who cannot see it, like "Children singing at the Christmas service". It is read aloud by screen readers, shown if the picture fails to load, and read by Google. Say what is happening, not the file name. `Ready to publish` and the Checkup both flag a picture with no description.',
      },
      {
        kind: 'seealso',
        items: ['Using the Studio on your phone', 'Add or change a picture'],
      },
    ],
  },
  {
    slug: 'phone-editing',
    category: 'Start here',
    title: 'Using the Studio on your phone',
    icon: 'bolt',
    lead: 'The same Studio, with the weekly jobs a thumb apart.',
    diy: 'self',
    body: [
      {
        kind: 'p',
        text: 'Open the Studio in your phone’s browser and sign in. On a phone the screen has a menu button at the top left, a bell for what is new, a round `+` for new things (it steps aside on the very smallest phones), and your initials.',
      },
      {
        kind: 'bullets',
        items: [
          'Tap the menu button to open the same menu as on a computer.',
          'Tap `+` to start a sermon, event, notice, page or news post.',
          'Home’s quick buttons work the same. `Quick update` has the small weekly jobs in one short form each.',
          'Lists become cards, one per sermon or page, with the status on each. Tick the box on a card to work on several.',
          'In an editor, the title, the status pill and `Publish` stay at the top.',
        ],
      },
      { kind: 'h', text: 'Tips' },
      {
        kind: 'bullets',
        items: [
          'Paste a video link with a long press in the box, then `Paste`.',
          'Save a PDF to your phone first, from the email it came in, then upload it.',
          'For a long page, a computer is easier: the section editor and Live preview have more room to breathe.',
          'The tours work on a phone too. Press `Show me around` at the foot of Home.',
        ],
      },
      {
        kind: 'seealso',
        items: ['Quick update from your phone', 'Finding your way around the Studio'],
      },
    ],
  },
];
