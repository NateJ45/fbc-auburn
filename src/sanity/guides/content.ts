// Safe to edit by hand
// =============================================================================
// Site Guide: the list of every guide, and which guide helps with what
// =============================================================================
// The guides themselves are one file per section of the contents, beside this one:
//
//   start.ts      Start here             pictures.ts  Pictures and files
//   everyWeek.ts  Every week             people.ts    People and messages
//   pages.ts      Pages and words        care.ts      Keeping it right
//   sections.ts   Pages and words > Kinds of section (names come from the Add a section window)
//   phoneGuides.ts  three pages shared by every site (PORTABLE; change it in the starter)
//
// and around them: write.ts (short names for the blocks), glossary.ts (words explained on
// hover), shots.ts (the pictures), outside.ts (names that belong to a phone or another website).
//
// This is DATA, kept in the repo so a guide cannot be deleted by the person who needs it.
// How to write one, the blocks, and what the tests hold: docs/agent/studio-guides.md.
//   - `backticks` for a THING YOU CLICK OR SEE, exactly as the Studio says it. A test looks each
//     one up in the Studio's own words (src/lib/guide-wording.test.ts).
//   - Merging, splitting or renaming a page: put its old slug in `was`, so old links still open.
//   - `checked` is the day somebody read the page against the Studio. Change it when you do.
// =============================================================================

import type { WikiGuide, KitGuideBlock } from '../../lib/guide-wiki.ts';
import type { FieldGuideMap } from '../../lib/studio-kit';
import { careGuides, settingsGuides, undoGuides } from './care.ts';
import { everyWeekGuides } from './everyWeek.ts';
import { morePageGuides, pageGuides } from './pages.ts';
import { peopleGuides } from './people.ts';
import { phoneGuides } from './phoneGuides.ts';
import { pictureGuides } from './pictures.ts';
import { sectionGuides } from './sections.ts';
import { startGuides } from './start.ts';

export type DiyLevel = 'self' | 'ask' | 'mixed';

/** Every block a guide can hold (src/lib/guide-wiki.ts). */
export type GuideBlock = KitGuideBlock;

/** Names the prose refers to. Matches kitConfig.helper.name. */
export const SITE = {
  /** Who the owner should ask when a guide does not cover it. */
  contactName: 'Nathan',
};

/** The sections of the contents, in order. */
export const GUIDE_CATEGORIES = [
  'Start here',
  'Every week',
  'Pages and words',
  'Pictures and files',
  'People and messages',
  'Keeping it right',
] as const;
export type GuideCategory = (typeof GUIDE_CATEGORIES)[number];

/** One page of the Site Guide: the shared shape, with every field this site always fills in. */
export interface Guide extends WikiGuide {
  /** The last two are what the shared phone pages are written with; SHARED_PAGES moves them. */
  category: GuideCategory | 'Pictures' | 'Housekeeping';
  icon: string;
  lead: string;
  diy: DiyLevel;
  body: GuideBlock[];
}

/** Where each shared page goes in this site's contents, and the old addresses it answers to. */
const SHARED_PAGES: Record<string, Partial<Guide>> = {
  'studio-on-your-phone': { category: 'Start here' },
  'post-a-photo': { category: 'Every week' },
  'earlier-versions': {
    category: 'Keeping it right',
    group: 'Undo and bring back',
    was: ['undo-earlier'],
  },
};
const shared = new Map(
  phoneGuides(SITE.contactName).map((g) => [g.slug, { ...g, ...SHARED_PAGES[g.slug] } as Guide]),
);

/** Puts a shared page straight after one of this site's own. */
const withShared = (list: Guide[], after: string, slug: string): Guide[] => {
  const page = shared.get(slug);
  return page ? list.flatMap((g) => (g.slug === after ? [g, page] : [g])) : list;
};

export const guides: Guide[] = [
  ...withShared(startGuides, 'phone-editing', 'studio-on-your-phone'),
  ...withShared(everyWeekGuides, 'news-post', 'post-a-photo'),
  ...pageGuides,
  ...morePageGuides,
  ...sectionGuides,
  ...pictureGuides,
  ...peopleGuides,
  ...careGuides,
  ...withShared(undoGuides, 'trash', 'earlier-versions'),
  ...settingsGuides,
];

/**
 * Which guides fit each document type, best first (kit.config.ts guide.forType, PORTS.md card
 * 110): the "Help for this page" panel and the editor. '*' is the fallback.
 */
export const GUIDES_FOR_TYPE: Record<string, string[]> = {
  '*': ['edit-a-page', 'before-you-publish', 'earlier-versions', 'something-wrong'],
  announcement: ['put-up-a-notice', 'snow-sunday', 'schedule-publish'],
  popup: ['put-up-a-popup', 'put-up-a-notice', 'schedule-publish'],
  faqItem: ['questions', 'sections-church'],
  faqCategory: ['questions'],
  form: ['make-a-form', 'inbox'],
  event: ['tell-about-an-event', 'calendar', 'inbox', 'take-down-and-bring-back'],
  journalEntry: [
    'news-post',
    'post-a-photo',
    'images-and-alt',
    'writing-help',
    'schedule-publish',
    'earlier-versions',
  ],
  journalCategory: ['news-post'],
  page: [
    'edit-a-page',
    'build-a-page',
    'section-library',
    'before-you-publish',
    'writing-help',
    'share-a-preview',
    'page-templates',
    'seasonal-patterns',
    'reuse-sections',
    'rename-a-page',
    'seo-fields',
    'make-a-page-private',
    'take-down-and-bring-back',
    'earlier-versions',
  ],
  privatePage: ['make-a-page-private', 'edit-a-page', 'build-a-page'],
  homePage: ['home-page', 'build-a-page', 'seasonal-patterns', 'seo-fields', 'earlier-versions'],
  siteSettings: [
    'church-facts',
    'a-different-sunday',
    'contact-give-live',
    'menus-and-footer',
    'logo-and-icon',
  ],
  sectionPreset: ['reuse-sections', 'synced-sections', 'seasonal-patterns'],
  sermon: ['add-sermon', 'sermon-series', 'sunday-checklist', 'schedule-publish', 'writing-help'],
  sermonSeries: ['sermon-series', 'add-sermon'],
  sermonsPage: ['podcast', 'add-sermon', 'edit-a-page'],
  person: ['add-person', 'images-and-alt'],
  personGroup: ['add-person'],
  download: ['bulletin', 'sunday-checklist'],
  redirect: ['rename-a-page'],
  shortLink: ['short-links', 'qr-codes'],
};

/**
 * Which guide section explains a field (kit.config.ts guide.forField, PORTS.md card 134). A field
 * named here gets a quiet "How to" after its description that opens the guide at that heading
 * (`section` is the text of one of its headings; leave it out to open at the top). Name fields
 * that mean one thing everywhere. src/lib/studio-guides.test.ts checks every one exists.
 */
export const GUIDE_FOR_FIELD: FieldGuideMap = {
  fields: {
    seoTitle: { guide: 'seo-fields' },
    seoDescription: { guide: 'seo-fields' },
    alt: { guide: 'images-and-alt', section: 'What the description is for' },
    pageBuilder: { guide: 'edit-a-page', section: 'How a page is built' },
    slug: { guide: 'rename-a-page' },
    look: { guide: 'section-looks', section: 'Change one' },
    serviceTimes: { guide: 'church-facts' },
    urgency: { guide: 'snow-sunday', section: 'A notice on one page only' },
    publishAt: { guide: 'schedule-publish' },
    password: {
      guide: 'make-a-page-private',
      section: 'Private: only people with the password can see it',
    },
    // file is only the download's PDF; videoUrl is the same link on a sermon and in a section.
    file: { guide: 'bulletin', section: 'From your phone' },
    videoUrl: { guide: 'add-sermon', section: 'Copying the video link' },
    excerpt: { guide: 'news-post', section: 'A longer post, at a desk' },
    givingUrl: { guide: 'contact-give-live' },
    capacity: { guide: 'tell-about-an-event', section: 'Take sign-ups' },
  },
  // Schema type name -> section, for a type used in many places (none yet).
  types: {},
};
