// Safe to edit by hand
// =============================================================================
// FBC Auburn's tutorial-video scripts, as DATA (2026-10-19)
// =============================================================================
// The tours live in src/sanity/studio-tours.ts. What stays here is the shot-by-shot
// scripts for the videos, to be recorded at launch once the content is real (the
// recorder and the player are starter card 137: tools/tutorial-videos/,
// src/sanity/guides/videos.ts). Nothing reads this file yet. Rewritten 2026-12-12 for
// the redesigned Studio: every action and caption uses the words on screen today
// (menu on the left, New button, solid Publish at the top right, tables, the Add a
// section window, Live preview with its outline). Plan: docs/agent/studio-plan.md.
//
// Sample data only: never a real person's name, phone number, prayer need or
// address other than the church's own public one.
// =============================================================================

// ── Tutorial-video scripts: recorded at launch, once the content is real ─────
// Shot by shot, against the local Studio with SAMPLE data. Under two minutes
// each, 1280 wide (desk) or 390 wide (phone). Each caption is what shows on
// screen during that shot; check every caption frame after recording.

import { OWN_NEWSLETTER, OWN_NEWSLETTER_GUIDE } from '../ownNewsletter.ts';

export interface VideoShot {
  /** What happens on screen. */
  action: string;
  /** The caption shown during it (short; one line on a phone). */
  caption: string;
}

export interface VideoScript {
  /** The guide it plays in (guides/*.ts slug). */
  guide: string;
  title: string;
  device: 'phone' | 'desk';
  /** The sample values typed in the video. */
  sample: Record<string, string>;
  shots: VideoShot[];
}

const ALL_VIDEOS: VideoScript[] = [
  {
    guide: 'add-sermon',
    title: "Add Sunday's sermon from your phone",
    device: 'phone',
    sample: {
      title: 'The Good Shepherd',
      passage: 'John 10:1-18',
      videoUrl: 'https://youtu.be/SAMPLE00001',
    },
    shots: [
      {
        action: 'Studio Home on a phone; tap Quick update (or the Add Sunday’s sermon button).',
        caption: 'Open Quick update',
      },
      { action: "Tap Add Sunday's sermon link.", caption: "Tap Add Sunday's sermon link" },
      { action: 'Type the title.', caption: 'Type the sermon title' },
      { action: 'Paste the sample video link.', caption: 'Paste the video link' },
      { action: 'Show the date already set to last Sunday.', caption: 'The date fills itself in' },
      { action: 'Type the passage.', caption: 'Add the Bible passage' },
      {
        action: 'Tap the green button; the done message shows.',
        caption: 'Done. Live in a few minutes',
      },
    ],
  },
  {
    guide: 'bulletin',
    title: "Put up this week's bulletin",
    device: 'phone',
    sample: { title: 'Bulletin for October 25', file: 'sample-bulletin.pdf (one page, lorem)' },
    shots: [
      {
        action: "Home; tap Quick update, then Put up this week's bulletin.",
        caption: "Tap Put up this week's bulletin",
      },
      { action: 'Type the title; Kind already shows Bulletin.', caption: 'Give it a title' },
      { action: 'Set the date to the coming Sunday.', caption: 'Pick the Sunday it is for' },
      { action: 'Upload the sample PDF under File.', caption: 'Upload the PDF' },
      {
        action: 'Tap the solid Publish button at the top right; the bar says Updating the website.',
        caption: 'Publish. It is at /bulletin/',
      },
    ],
  },
  {
    guide: 'tell-about-an-event',
    title: 'Tell people about an event',
    device: 'phone',
    sample: {
      name: 'Fall festival',
      date: 'the coming Saturday',
      time: '4 pm',
      link: 'https://example.org/fall-festival',
    },
    shots: [
      {
        action: 'Quick update; tap Tell people about an event.',
        caption: 'Tap Tell people about an event',
      },
      {
        action: 'Type the name, pick the day, type the time.',
        caption: 'What, which day, what time',
      },
      { action: 'Paste the sample link.', caption: 'Add a link for more' },
      { action: 'Tap the green button.', caption: 'Done. It comes down after the day' },
      {
        action: 'Live preview: the notice across the top of Home.',
        caption: 'How visitors see it',
      },
    ],
  },
  {
    guide: 'post-a-photo',
    title: 'Post a photo from your phone',
    device: 'phone',
    sample: {
      photo: 'a stock photo of the church building or a potluck table (no faces)',
      alt: 'Tables set for the fall potluck in the fellowship hall.',
      title: 'Fall potluck',
    },
    shots: [
      { action: 'Quick update; tap Post a photo.', caption: 'Tap Post a photo' },
      { action: 'Choose the sample photo.', caption: 'Pick a photo' },
      { action: 'Type the description.', caption: 'Say what is in it' },
      {
        action: 'Choose A new News and notes post; type the title.',
        caption: 'Make it a news post',
      },
      { action: 'Open it; press the solid Publish button.', caption: 'Check it, then Publish' },
    ],
  },
  {
    guide: 'send-the-newsletter',
    title: 'Send the weekly newsletter',
    device: 'desk',
    sample: {
      subject: 'This week at Auburn: fall festival',
      intro: 'Hello friends, here is what is happening this week.',
    },
    shots: [
      {
        action: "Quick update; Start this week's newsletter; type subject and intro; save.",
        caption: 'Start the issue',
      },
      {
        action: 'Open it in the full editor; show the sermon and events picks.',
        caption: 'The sermon and events fill in',
      },
      { action: 'Press Publish at the top right.', caption: 'Publish it first' },
      {
        action: 'Open the ... menu at the bottom of the page; Send a test to me.',
        caption: 'Send yourself a test',
      },
      {
        action: 'Send to everyone; the confirm dialog (stop before confirming).',
        caption: 'Then send it to everyone',
      },
    ],
  },
  {
    guide: 'news-post',
    title: 'Write a news post',
    device: 'phone',
    sample: {
      title: 'Thank you for the food drive',
      text: 'We filled the van with 212 cans for the Ross Township pantry. Thank you, all of you.',
    },
    shots: [
      {
        action: 'Quick update; tap Write a short news post.',
        caption: 'Tap Write a short news post',
      },
      { action: 'Type the headline and the post.', caption: 'A headline and a few lines' },
      { action: 'Tap the green button.', caption: 'Done. Live in a few minutes' },
      {
        action: 'Open it in the full editor; add a cover image.',
        caption: 'Add a photo if you like',
      },
    ],
  },
  {
    guide: 'find-your-way',
    title: 'Finding your way around the Studio',
    device: 'desk',
    sample: {},
    shots: [
      {
        action: 'Studio Home; pause on the greeting and the row of buttons.',
        caption: 'Home opens first',
      },
      {
        action:
          'Point along the menu on the left: Edit the website, Share with the church, Keep it running.',
        caption: 'The menu, in three groups',
      },
      { action: 'Click Content; show the list of lists.', caption: 'Content holds every list' },
      {
        action: 'Press Collapse menu, then press it again.',
        caption: 'Shrink the menu if you like',
      },
      { action: 'Press Ctrl K, type "sermon", show the results.', caption: 'Search or jump to' },
      { action: 'Open the New button; show the five choices.', caption: 'New starts anything' },
      { action: 'Open the initials menu; show Site Guide.', caption: 'Help is always here' },
    ],
  },
  {
    guide: 'find-in-a-list',
    title: 'Find things in a list, and work on several',
    device: 'desk',
    sample: { search: 'Easter' },
    shots: [
      { action: 'Content, then Sermons.', caption: 'Open a list' },
      {
        action: 'Click the tabs: All, Live, Drafts, Scheduled.',
        caption: 'The tabs sort by status',
      },
      { action: 'Type the sample word in the search box.', caption: 'Search by title' },
      {
        action: 'Tick two rows; the bar appears at the bottom.',
        caption: 'Tick to work on several',
      },
      {
        action: 'Press Move to Trash, then Undo in the message.',
        caption: 'Undo brings them back',
      },
    ],
  },
  {
    guide: 'build-a-page',
    title: 'Build and rearrange a page',
    device: 'desk',
    sample: { search: 'times' },
    shots: [
      { action: 'Content, Pages, open a sample page.', caption: 'A page is a stack of sections' },
      { action: 'Press Add a section; the big window opens.', caption: 'Add a section' },
      { action: 'Type the sample word and press Enter.', caption: 'Search, then Enter adds it' },
      {
        action: 'Click the new row; show the tabs Words, Pictures, Look, More.',
        caption: 'Edit it',
      },
      {
        action: 'Press Move up on the row; open the ... menu; show Duplicate and Remove.',
        caption: 'Move, copy or remove',
      },
      { action: 'Press Publish at the top right.', caption: 'Publish when it reads right' },
    ],
  },
  {
    guide: 'edit-while-you-look',
    title: 'Edit while you look at the page',
    device: 'desk',
    sample: {},
    shots: [
      {
        action: 'Click Live preview; pick the Home page.',
        caption: 'The real page, with your draft',
      },
      { action: 'Switch Desktop to Phone and back.', caption: 'See it the way visitors do' },
      {
        action: 'Click a card in the outline; the editor opens beside the page.',
        caption: 'Click a section to edit it',
      },
      {
        action: 'Open a card’s ... menu; show Move up, Duplicate, Remove.',
        caption: 'Move or copy from the outline',
      },
      { action: 'Press + Add between two cards.', caption: 'Add a section right there' },
    ],
  },
  {
    guide: 'take-down-and-bring-back',
    title: 'Take something off the website, or bring it back',
    device: 'desk',
    sample: {},
    shots: [
      {
        action: 'Open a sample notice; ... menu; Take off the website; Yes, take it off.',
        caption: 'Take it off the website',
      },
      {
        action: 'Show the message "Taken off"; press Undo.',
        caption: 'Undo puts it straight back',
      },
      {
        action: 'Open the ... menu; Move to Trash; press Undo.',
        caption: 'The Trash is not final',
      },
      { action: 'Content overview; Trash; Bring it back.', caption: 'Bring it back later' },
    ],
  },
];
export const AUBURN_VIDEOS = ALL_VIDEOS.filter(
  (v) => OWN_NEWSLETTER || v.guide !== OWN_NEWSLETTER_GUIDE,
);
