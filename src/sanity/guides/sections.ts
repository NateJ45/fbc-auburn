// Safe to edit by hand. How to write a guide: docs/agent/studio-guides.md
// Site Guide, "Pages and words" > "Kinds of section": one page per group in the Add a section
// window. The names and the lines come from SECTION_CATALOG (src/lib/section-picker.ts), so a page
// can never disagree with the window. A new kind of section goes in one list below;
// src/lib/guide-sections.test.ts fails until it does.

import { SECTION_CATALOG } from '../../lib/section-picker.ts';
import type { KitGuideBlock } from '../../lib/guide-wiki.ts';
import type { Guide } from './content.ts';
import { CHECKED, bullets, h, note, p, related, steps, table } from './write.ts';

const base = {
  category: 'Pages and words',
  group: 'Kinds of section',
  diy: 'self',
  checked: CHECKED,
} as const;

/** The kinds of section in each group, in the window's own order. */
export const SECTION_GROUPS = {
  Basics: [
    'heroSection',
    'richTextSection',
    'imageTextSection',
    'iconCardsSection',
    'findYourPlaceSection',
    'letterSection',
    'spacerSection',
    'columnsSection',
    'buttonRowSection',
    'photoSection',
    'photoCardsSection',
    'stackedCardsSection',
    'contactPanelSection',
  ],
  'Your first visit': [
    'stepsRailSection',
    'walkSection',
    'serviceTimesSection',
    'mapSection',
    'contactCardSection',
    'plannerSection',
    'visitAnswersSection',
    'childrenTimesSection',
    'travelTimeSection',
  ],
  'Page openers': [
    'prayerNoteSection',
    'contactPorchSection',
    'sundaySpineSection',
    'givingLedgerSection',
    'watchCinemaSection',
    'stonePathSection',
    'leaderLetterSection',
    'careChooserSection',
    'noticeboardSection',
    'bulletinFoldSection',
    'yearsBandSection',
    'gospelColumnSection',
    'stageTabsSection',
    'sermonShelfSection',
    'notesLedgerSection',
    'christmasCardsSection',
    'wideningHeroSection',
    'inviteMakerSection',
    'inviteWelcomeSection',
  ],
  'Voices and numbers': ['quoteSection', 'statSection', 'textShowcaseSection', 'pewNotesSection'],
  'Saved and synced': ['syncedSection'],
  Media: [
    'watchSection',
    'latestSermonSection',
    'sermonSeriesSection',
    'sermonArchiveSection',
    'podcastSection',
    'gallerySection',
    'videoSection',
    'embedSection',
    'livestreamSection',
    'photoGrowSection',
    'circleGallerySection',
    'photoBreakSection',
    'memberStoriesSection',
  ],
  'About the church': [
    'faqSection',
    'peopleSection',
    'downloadsSection',
    'bulletinSection',
    'journalPostsSection',
    'contactFormSection',
    'privacyPolicySection',
    'thisWeekSection',
    'dynamicListSection',
    'ctaBandSection',
  ],
  'Dates and notices': [
    'noticeSection',
    'countdownSection',
    'eventsSection',
    'calendarSubscribeSection',
    'eventDetailsSection',
    'scheduleSection',
    'candlelightSection',
  ],
  'Faith and history': [
    'scriptureSection',
    'beliefsSection',
    'timelineSection',
    'affiliationsSection',
  ],
  'Fold-outs and tabs': ['accordionSection', 'tabsSection'],
  'Giving and sign-ups': [
    'givingSection',
    'progressSection',
    'formSection',
    'newsletterSection',
    'rsvpSection',
  ],
} as const;

const kinds = (group: keyof typeof SECTION_GROUPS): KitGuideBlock =>
  table(
    ['Section', 'Use it for'],
    ...SECTION_GROUPS[group].map((type) => [
      `\`${SECTION_CATALOG[type].name}\``,
      SECTION_CATALOG[type].useFor,
    ]),
  );

export const sectionGuides: Guide[] = [
  {
    ...base,
    slug: 'section-library',
    title: 'Pick the right kind of section',
    icon: 'blocks',
    lead: 'The window behind Add a section, and what is in each group.',
    body: [
      steps(
        {
          text: 'On a page, press `Add a section`, or `Add a section here` between two of them.',
          see: 'a window with a picture of each kind, and `Suggested for this page` first.',
        },
        'Type what you want in the search box, like **map**, **times** or **giving**.',
        'Press a picture to add it.',
      ),
      table(
        ['Group', 'What is in it'],
        ['[Basics](guide:sections-basics)', 'Words, photos, cards and buttons'],
        ['[Your first visit](guide:sections-visit)', 'Times, the map and what Sunday is like'],
        ['[Page openers](guide:sections-openers)', 'The big first section of a main page'],
        ['[Voices and numbers](guide:sections-voices)', 'Quotes, figures and one big line'],
        ['[Media](guide:sections-media)', 'Sermons, video, photos and the live stream'],
        ['[About the church](guide:sections-church)', 'People, files, posts and the contact form'],
        ['[Dates and notices](guide:sections-dates)', 'Events, countdowns and short notices'],
        ['[Faith and history](guide:sections-faith)', 'Verses, beliefs and the timeline'],
        [
          '[Fold-outs and tabs](guide:sections-faith#Fold-outs and tabs)',
          'Long answers, tucked away',
        ],
        ['[Giving and sign-ups](guide:sections-giving)', 'Ways to give, forms and RSVPs'],
      ),
      note(
        'positive',
        'Some sections fill themselves in',
        'Service times, the map, contact details and ways to give all read `Church facts`, so you never type them twice. A section with nothing to show, like events when there are none, stays off the page.',
      ),
      related('build-a-page', 'reuse-sections', 'section-looks'),
    ],
  },
  {
    ...base,
    slug: 'sections-basics',
    title: 'Sections: Basics',
    icon: 'blocks',
    lead: 'Words, photos, cards and buttons. Most pages are made of these.',
    body: [
      kinds('Basics'),
      p('For two photos side by side, use a `Photo gallery` set to two across.'),
      related('section-library', 'choosing-photos'),
    ],
  },
  {
    ...base,
    slug: 'sections-visit',
    title: 'Sections: Your first visit',
    icon: 'home',
    lead: 'What a newcomer wants to know before they drive out.',
    body: [
      kinds('Your first visit'),
      p(
        'The times, the address and the phone number come from `Church facts`. To change one, [change it there](guide:church-facts).',
      ),
      p(
        'On `Contact details`, turn on `Lead with big Call and Text buttons` for a page where calling is the point.',
      ),
      related('section-library', 'church-facts'),
    ],
  },
  {
    ...base,
    slug: 'sections-openers',
    title: 'Sections: Page openers',
    icon: 'home',
    lead: 'The big first section of a main page. Each was drawn for one page.',
    body: [
      kinds('Page openers'),
      note('tip', 'One to a page', 'Put it first. Two openers on one page fight each other.'),
      related('section-library', 'home-page'),
    ],
  },
  {
    ...base,
    slug: 'sections-voices',
    title: 'Sections: Voices and numbers',
    icon: 'blocks',
    lead: 'A quote, a few figures, or one line set very large.',
    body: [
      kinds('Voices and numbers'),
      p('Ask before you use somebody’s words or photo.'),
      h('Saved and synced'),
      kinds('Saved and synced'),
      p('[How a synced section works](guide:synced-sections).'),
      related('section-library'),
    ],
  },
  {
    ...base,
    slug: 'sections-media',
    title: 'Sections: Media',
    icon: 'play',
    lead: 'Sermons, video, photos, the podcast and the live stream.',
    body: [
      kinds('Media'),
      p(
        'The sermon sections fill themselves in from `Sermons`. Add a sermon once and all of them show it.',
      ),
      p('For code from another website, read [Add a widget](guide:add-a-widget) first.'),
      related('section-library', 'add-sermon', 'choosing-photos'),
    ],
  },
  {
    ...base,
    slug: 'sections-church',
    title: 'Sections: About the church',
    icon: 'info',
    lead: 'People, files, posts, questions and the contact form.',
    body: [
      kinds('About the church'),
      h('Where the words live'),
      bullets(
        'Questions are kept under `Questions and notices`. [Add one](guide:questions).',
        'People are kept under `Staff and leaders`. [Add someone](guide:add-person).',
        'Files are kept under `Downloads`. [Add one](guide:bulletin#Forms, newsletters and policies).',
      ),
      related('section-library', 'questions'),
    ],
  },
  {
    ...base,
    slug: 'sections-dates',
    title: 'Sections: Dates and notices',
    icon: 'clock',
    lead: 'Events, countdowns, schedules and short notices. Most look after themselves.',
    body: [
      kinds('Dates and notices'),
      p(
        'The website updates itself every morning at about 6, so a notice or a countdown changes on the right day without you.',
      ),
      p(
        'Phone numbers in a `Notice with dates` can be tapped to call. Change the word in front of it with `Small label`.',
      ),
      related('section-library', 'tell-about-an-event', 'vbs-countdown'),
    ],
  },
  {
    ...base,
    slug: 'sections-faith',
    title: 'Sections: Faith, history and fold-outs',
    icon: 'document',
    lead: 'Verses, beliefs and the church’s story, and ways to tuck long answers away.',
    body: [
      h('Faith and history'),
      kinds('Faith and history'),
      p('Type a Bible reference and the website links it to the passage.'),
      h('Fold-outs and tabs'),
      kinds('Fold-outs and tabs'),
      related('section-library', 'questions'),
    ],
  },
  {
    ...base,
    slug: 'sections-giving',
    title: 'Sections: Giving and sign-ups',
    icon: 'add',
    lead: 'Ways to give, a goal bar, your forms and RSVPs.',
    body: [
      kinds('Giving and sign-ups'),
      bullets(
        'The ways to give come from `Church facts`. [Change them](guide:contact-give-live).',
        'Make a form first, then add a `Form` section and pick it. [How](guide:make-a-form).',
        'For an event that is under `Events`, take sign-ups [on the event](guide:tell-about-an-event#Take sign-ups) instead.',
        'The goal bar does not count gifts. Type the new amount in when it changes.',
      ),
      related('section-library', 'make-a-form'),
    ],
  },
];
