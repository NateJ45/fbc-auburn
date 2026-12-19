// Safe to edit by hand. How to write an entry: docs/agent/studio-guides.md, "The glossary".

import type { GlossaryEntry } from '../../lib/guide-glossary.ts';

export const GLOSSARY: GlossaryEntry[] = [
  {
    word: 'Church facts',
    means:
      'The tab in Site settings where the service times, the address and the giving link are typed once. Every page reads them from there.',
    guide: 'church-facts',
  },
  {
    word: 'This Sunday',
    means:
      'The screen that shows what is ready for the coming Sunday: the sermon, the bulletin, notices, events and times.',
    guide: 'sunday-checklist',
  },
  {
    word: 'Rota',
    means: 'The list of who is serving at each service: greeters, sound, nursery and the rest.',
    also: ['serving rota'],
    guide: 'serving-rota',
  },
  {
    word: 'RSVP',
    means: 'A reply that says someone is coming to an event, and how many are with them.',
    guide: 'inbox#Who is coming to an event',
  },
  {
    word: 'Administrator',
    means:
      'Someone who can do everything in the Studio, including inviting people and deleting for good.',
    also: ['admin'],
    guide: 'add-a-helper',
  },
  {
    word: 'Simple view',
    means:
      'A shorter Studio for helpers. It leaves out some menu items, and asks an administrator before anything goes on the website.',
    also: ['staff view', 'simpler Studio'],
    guide: 'something-wrong#Something looks different',
  },
  {
    word: 'Stage',
    means: 'How far along you are with a person who got in touch, set on their card in Contacts.',
    guide: 'contacts',
    mark: false,
  },
  {
    word: 'Excerpt',
    means: 'One or two sentences that stand for a whole news post on its card and in Google.',
    guide: 'news-post#A longer post, at a desk',
  },
  {
    word: 'Category',
    means: 'A label that keeps news posts on the same subject together.',
    guide: 'news-post',
    mark: false,
  },
  {
    word: 'Sermon series',
    means: 'A set of sermons on one subject or one book of the Bible, shown together.',
    guide: 'sermon-series',
    mark: false,
  },
  {
    word: 'Look',
    means:
      'The style of one section, like church blue with white words. Only a few kinds of section have one.',
    guide: 'section-looks',
    mark: false,
  },
  {
    word: 'Embed code',
    means:
      'A few lines another website gives you to copy. Pasted into a page, they show that website’s map, video or form there.',
    guide: 'add-a-widget',
  },
  {
    word: 'Widget',
    means: 'A small working part from somewhere else, like a map, a calendar or a sign-up box.',
    guide: 'add-a-widget',
  },
  {
    word: 'QR code',
    means: 'A square pattern that opens a web page when someone points a phone camera at it.',
    guide: 'qr-codes',
  },
  {
    word: 'RSS feed',
    means: 'A list a computer can read. Podcast apps use it to find each new sermon.',
    also: ['podcast feed'],
    guide: 'podcast',
  },
  {
    word: 'SVG',
    means: 'A kind of picture file that stays sharp at any size. Best for logos and for printing.',
  },
  {
    word: 'PNG',
    means: 'A kind of picture file that any program can open.',
  },
  {
    word: 'Notice',
    means: 'A short line across the top of every page of the website, until the day you pick.',
    guide: 'put-up-a-notice',
    mark: false,
  },
  // The shared meanings, with links to the guides this Studio has.
  {
    word: 'Archive',
    means:
      'To take a page off the website without deleting it. It stays in the Studio, and you can put it back.',
    also: ['archived'],
    guide: 'take-down-and-bring-back#A page',
  },
  {
    word: 'Trash',
    means: 'Where deleted things wait, so you can put them back if you change your mind.',
    guide: 'trash',
  },
];

/** Shared words this Studio has no use for, by `word`. */
export const GLOSSARY_LEAVE_OUT: string[] = [
  'Banner message',
  'Hero',
  'Search description',
  'Slug',
];
