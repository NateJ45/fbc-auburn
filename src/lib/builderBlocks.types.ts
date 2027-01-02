// Safe to edit by hand
// The projected shapes of the event and holiday page blocks (builderSections.ts, 2026-10-26), as
// SectionRenderer receives them from sectionsProjection() in queries.ts: images with their asset
// resolved and buttons with their page resolved. Hand-written like churchBlocks.types.ts because
// the projection reshapes those fields.

import type { ProjectedCtaBlock, ProjectedImage } from './pageBuilder.types';
import type { ProjectedFormSection } from './churchBlocks.types'; // scaffold: porch-pages
import type { RawOccurrence } from './builder-blocks';
import type { RawChildTime } from './details-blocks';
import type { PersonDoc, SermonDoc } from './sermons'; // scaffold: porch-pages

export interface ProjectedEventDetailsSection {
  _type: 'eventDetailsSection';
  _key: string;
  eyebrow?: string;
  title?: string;
  occurrences?: (RawOccurrence & { _type?: string })[];
  place?: string;
  note?: string;
  image?: ProjectedImage | null;
  button?: ProjectedCtaBlock | null;
  showCalendar?: boolean | null;
  look?: string;
}

export interface ProjectedScheduleSection {
  _type: 'scheduleSection';
  _key: string;
  heading?: string;
  intro?: string;
  days?: {
    _key: string;
    title?: string;
    items?: { _key: string; startTime?: string; title?: string; note?: string }[];
  }[];
  look?: string;
}

export interface ProjectedPhotoCardsSection {
  _type: 'photoCardsSection';
  _key: string;
  heading?: string;
  intro?: string;
  cards?: {
    _key: string;
    image?: ProjectedImage | null;
    title?: string;
    body?: string;
    link?: ProjectedCtaBlock | null;
  }[];
  look?: string;
}

/** The Candlelight band (2026-11-09): plain fields only, so the projection's `...` is its shape. */
export interface ProjectedCandlelightSection {
  _type: 'candlelightSection';
  _key: string;
  heading?: string;
  text?: string;
  candles?: number | null;
}

/** The photo break (2026-11-21): a wide photo with one short line and an optional small link. */
export interface ProjectedPhotoBreakSection {
  _type: 'photoBreakSection';
  _key: string;
  image?: ProjectedImage | null;
  line?: string;
  link?: ProjectedCtaBlock | null;
}

/** Why I stayed (2026-12-06): quotes from members, each with a first name and an optional photo. */
export interface ProjectedMemberStoriesSection {
  _type: 'memberStoriesSection';
  _key: string;
  heading?: string;
  intro?: string;
  items?: {
    _key: string;
    quote?: string | null;
    name?: string | null;
    photo?: ProjectedImage | null;
  }[];
}

// scaffold: planner
/** Plan your Sunday (2026-12-02): typed rows; src/lib/planner.ts works out the rest. */
export interface ProjectedPlannerSection {
  _type: 'plannerSection';
  _key: string;
  eyebrow?: string;
  heading?: string;
  intro?: string;
  image?: ProjectedImage | null;
  rows?: {
    _key: string;
    startTime?: string | null;
    title?: string | null;
    note?: string | null;
    who?: string | null;
  }[];
  button?: ProjectedCtaBlock | null;
}
// scaffold:end

// scaffold: porch-pages
/** A person as the porch blocks project them (name, role, photo). */
export interface ProjectedPorchPerson {
  name?: string | null;
  role?: string | null;
  photo?: ProjectedImage | null;
}

/** Prayer note (2026-12-13): the form's words come projected like the Form block's. */
export interface ProjectedPrayerNoteSection {
  _type: 'prayerNoteSection';
  _key: string;
  eyebrow?: string;
  heading?: string;
  verse?: string;
  verseRef?: string;
  person?: ProjectedPorchPerson | null;
  fromLine?: string;
  form?: Record<string, unknown> | null;
  greeting?: string;
  stepsHeading?: string;
  steps?: {
    _key: string;
    title?: string | null;
    body?: string | null;
    lightsWith?: string | null;
  }[];
  link?: ProjectedCtaBlock | null;
}

/** Contact porch (2026-12-13): a portrait and three doors from Church facts. */
export interface ProjectedContactPorchSection {
  _type: 'contactPorchSection';
  _key: string;
  eyebrow?: string;
  heading?: string;
  intro?: string;
  person?: ProjectedPorchPerson | null;
  image?: ProjectedImage | null;
  answerLine?: string;
}

/** A Sunday morning down a spine (2026-12-13). */
export interface ProjectedSundaySpineSection {
  _type: 'sundaySpineSection';
  _key: string;
  eyebrow?: string;
  heading?: string;
  intro?: string;
  stops?: {
    _key: string;
    service?: string | null;
    time?: string | null;
    title?: string | null;
    body?: string | null;
    image?: ProjectedImage | null;
  }[];
}

/** Give: where a gift goes, as a ledger in words (group 2, 2026-12-13). */
export interface ProjectedGivingLedgerSection {
  _type: 'givingLedgerSection';
  _key: string;
  eyebrow?: string;
  heading?: string;
  intro?: string;
  verse?: string;
  verseRef?: string;
  ledgerTitle?: string;
  rows?: { _key: string; title?: string | null; note?: string | null }[];
  footnote?: string;
}

/** Watch: the cinema panel; the newest sermon comes projected like the Watch block's. */
export interface ProjectedWatchCinemaSection {
  _type: 'watchCinemaSection';
  _key: string;
  eyebrow?: string;
  heading?: string;
  intro?: string;
  fallback?: string;
  latestSermon?: SermonDoc | null;
}

/** Next steps: a brick path to the church, a stop per step, with a Where are you? chooser. */
export interface ProjectedStonePathSection {
  _type: 'stonePathSection';
  _key: string;
  eyebrow?: string;
  heading?: string;
  intro?: string;
  chooserLabel?: string;
  stones?: {
    _key: string;
    icon?: string | null;
    title?: string | null;
    body?: string | null;
    linkLabel?: string | null;
    linkHref?: string | null;
    whereLabel?: string | null;
  }[];
  endHeading?: string;
}

/** Leadership: a letter from the pastor, then the people as faces (group 3, 2026-12-13). */
export interface ProjectedLeaderLetterSection {
  _type: 'leaderLetterSection';
  _key: string;
  eyebrow?: string;
  heading?: string;
  person?: { name?: string | null; role?: string | null; photo?: ProjectedImage | null } | null;
  letter?: string;
  signOff?: string;
  postscript?: string;
  psLinkLabel?: string;
  psLinkHref?: string;
  askLabel?: string;
  askHref?: string;
  peopleHeading?: string;
  people?: (PersonDoc | null)[] | null;
}

/** Pastoral care: the quiet night card and the "What has happened?" answers. */
export interface ProjectedCareChooserSection {
  _type: 'careChooserSection';
  _key: string;
  eyebrow?: string;
  heading?: string;
  intro?: string;
  nightHeading?: string;
  nightBody?: string;
  chooserLabel?: string;
  answers?: { _key: string; label?: string | null; title?: string | null; body?: string | null }[];
}

/** Events: the noticeboard's words; the events come from loadChurchEvents(). */
export interface ProjectedNoticeboardSection {
  _type: 'noticeboardSection';
  _key: string;
  eyebrow?: string;
  heading?: string;
  intro?: string;
  emptyText?: string;
}

/** Bulletin: the folded bulletin; the files come from the Downloads list. */
export interface ProjectedBulletinFoldSection {
  _type: 'bulletinFoldSection';
  _key: string;
  eyebrow?: string;
  heading?: string;
  intro?: string;
  orderHeading?: string;
  order?: {
    _key: string;
    service?: string | null;
    time?: string | null;
    title?: string | null;
    detail?: string | null;
  }[];
  postedWhen?: string;
  earlierHeading?: string;
}

/** About: our history in brick (until 2027-01-02, the band of years). */
export interface ProjectedYearsBandSection {
  _type: 'yearsBandSection';
  _key: string;
  eyebrow?: string;
  heading?: string;
  intro?: string;
  years?: { _key: string; year?: string | null; title?: string | null; text?: string | null }[];
  closing?: string;
}

/** Group 4, What we believe: the reading column. */
export interface ProjectedGospelColumnSection {
  _type: 'gospelColumnSection';
  _key: string;
  eyebrow?: string;
  heading?: string;
  intro?: string;
  icon?: string;
  columnHeading?: string;
  highlight?: string;
  quote?: string;
  attribution?: string;
}

/** Group 4, Ministries: pill tabs by age or stage. */
export interface ProjectedStageTabsSection {
  _type: 'stageTabsSection';
  _key: string;
  eyebrow?: string;
  heading?: string;
  intro?: string;
  icon?: string;
  stages?: {
    _key: string;
    label?: string | null;
    line?: string | null;
    links?: { _key: string; label?: string | null; href?: string | null }[] | null;
  }[];
}

/** Group 4, Sermons: the newest sermon, then every sermon; the sermons are documents. */
export interface ProjectedSermonShelfSection {
  _type: 'sermonShelfSection';
  _key: string;
  eyebrow?: string;
  heading?: string;
  intro?: string;
  listHeading?: string;
  emptyText?: string;
}

/** Group 4, News and notes: the newest note, then ruled rows; the notes are documents. */
export interface ProjectedNotesLedgerSection {
  _type: 'notesLedgerSection';
  _key: string;
  eyebrow?: string;
  heading?: string;
  intro?: string;
  olderHeading?: string;
  emptyText?: string;
  showNewsletter?: boolean;
}

/** Group 4, Christmas: a card per service; Events first, the typed services fill the gaps. */
export interface ProjectedChristmasCardsSection {
  _type: 'christmasCardsSection';
  _key: string;
  eyebrow?: string;
  heading?: string;
  headingAccent?: string;
  intro?: string;
  image?: ProjectedImage | null;
  primaryCta?: ProjectedCtaBlock | null;
  servicesHeading?: string;
  servicesIntro?: string;
  services?: {
    _key: string;
    title?: string | null;
    date?: string | null;
    time?: string | null;
    note?: string | null;
  }[];
  images?: (ProjectedImage & { _key?: string })[] | null;
  emptyText?: string;
}

/** Group 4, Plan your visit: the large word over a widening photo. */
export interface ProjectedWideningHeroSection {
  _type: 'wideningHeroSection';
  _key: string;
  eyebrow?: string;
  heading?: string;
  intro?: string;
  image?: ProjectedImage | null;
  primaryCta?: ProjectedCtaBlock | null;
  secondaryCta?: ProjectedCtaBlock | null;
  showTimes?: boolean;
}

/** The big statement (2026-12-13): one of the church's own lines set large (src/lib/showcase.ts). */
export interface ProjectedTextShowcaseSection {
  _type: 'textShowcaseSection';
  _key: string;
  eyebrow?: string;
  statement?: string;
}

/** Where your kids will be (2027-01-01); the days are worked out in src/lib/details-blocks.ts. */
export interface ProjectedChildrenTimesSection {
  _type: 'childrenTimesSection';
  _key: string;
  heading?: string;
  intro?: string;
  rows?: RawChildTime[] | null;
  promise?: string;
  handover?: string;
  cta?: ProjectedCtaBlock | null;
}
/** What to know before Sunday (2027-01-01); the rows are worked out in src/lib/details-blocks.ts. */
export interface ProjectedVisitAnswersSection {
  _type: 'visitAnswersSection';
  _key: string;
  heading?: string;
  intro?: string;
  rows?:
    | { _key: string; question?: string | null; answer?: string | null; detail?: string | null }[]
    | null;
  showTimes?: boolean | null;
  cta?: ProjectedCtaBlock | null;
}
/** An invitation (2027-01-02): the page that makes one. The days come from src/lib/invite-days.ts. */
export interface ProjectedInviteMakerSection {
  _type: 'inviteMakerSection';
  _key: string;
  heading?: string;
  intro?: string;
  sundayCard?: string;
  sundayWords?: string;
  wednesdayCard?: string;
  wednesdayWords?: string;
  eventCard?: string;
  eventWords?: string;
}
/** An invitation: the page the friend opens. `rows` are Plan your visit's own answers. */
export interface ProjectedInviteWelcomeSection {
  _type: 'inviteWelcomeSection';
  _key: string;
  heading?: string;
  sundayLine?: string;
  wednesdayLine?: string;
  wednesdayDoor?: string;
  primaryCta?: ProjectedCtaBlock | null;
  secondaryCta?: ProjectedCtaBlock | null;
  rows?: ProjectedVisitAnswersSection['rows'];
}
/** Six blocks scouted from Details (2026-12-14); the logic is src/lib/details-blocks.ts. */
export interface ProjectedPhotoGrowSection {
  _type: 'photoGrowSection';
  _key: string;
  before?: string;
  image?: ProjectedImage | null;
  after?: string;
}
export interface ProjectedTravelTimeSection {
  _type: 'travelTimeSection';
  _key: string;
  eyebrow?: string;
  heading?: string;
  intro?: string;
  items?: { _key: string; place?: string | null; minutes?: number | null; mode?: string | null }[];
}
export interface ProjectedStackedCardsSection {
  _type: 'stackedCardsSection';
  _key: string;
  eyebrow?: string;
  heading?: string;
  intro?: string;
  cards?: {
    _key: string;
    title?: string | null;
    text?: string | null;
    image?: ProjectedImage | null;
    link?: ProjectedCtaBlock | null;
  }[];
}
export interface ProjectedPewNotesSection {
  _type: 'pewNotesSection';
  _key: string;
  eyebrow?: string;
  heading?: string;
  items?: {
    _key: string;
    quote?: string | null;
    name?: string | null;
    photo?: ProjectedImage | null;
  }[];
}
export interface ProjectedCircleGallerySection {
  _type: 'circleGallerySection';
  _key: string;
  eyebrow?: string;
  heading?: string;
  intro?: string;
  images?: ProjectedImage[];
}
export interface ProjectedContactPanelSection {
  _type: 'contactPanelSection';
  _key: string;
  eyebrow?: string;
  heading?: string;
  intro?: string;
  buttonLabel?: string;
  panelTitle?: string;
  form?: ProjectedFormSection['form'] | null;
}

// scaffold:end

export type BuilderPageBlock =
  | ProjectedEventDetailsSection
  | ProjectedScheduleSection
  | ProjectedPhotoCardsSection
  | ProjectedCandlelightSection
  | ProjectedPhotoBreakSection
  | ProjectedMemberStoriesSection
  | ProjectedPlannerSection // scaffold: planner
  // scaffold: porch-pages
  | ProjectedPrayerNoteSection
  | ProjectedContactPorchSection
  | ProjectedSundaySpineSection
  | ProjectedGivingLedgerSection
  | ProjectedWatchCinemaSection
  | ProjectedStonePathSection
  | ProjectedLeaderLetterSection
  | ProjectedCareChooserSection
  | ProjectedNoticeboardSection
  | ProjectedBulletinFoldSection
  | ProjectedYearsBandSection
  | ProjectedGospelColumnSection
  | ProjectedStageTabsSection
  | ProjectedSermonShelfSection
  | ProjectedNotesLedgerSection
  | ProjectedChristmasCardsSection
  | ProjectedWideningHeroSection
  | ProjectedTextShowcaseSection
  | ProjectedVisitAnswersSection
  | ProjectedChildrenTimesSection
  | ProjectedPhotoGrowSection
  | ProjectedTravelTimeSection
  | ProjectedStackedCardsSection
  | ProjectedPewNotesSection
  | ProjectedCircleGallerySection
  | ProjectedContactPanelSection
  | ProjectedInviteMakerSection
  | ProjectedInviteWelcomeSection;
// scaffold:end

/** Every builder block type; SectionRenderer hands these to BuilderBlock.astro. */
export const BUILDER_BLOCK_TYPES: ReadonlySet<string> = new Set<BuilderPageBlock['_type']>([
  'eventDetailsSection',
  'scheduleSection',
  'photoCardsSection',
  'candlelightSection',
  'photoBreakSection',
  'memberStoriesSection',
  'plannerSection', // scaffold: planner
  // scaffold: porch-pages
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
  'textShowcaseSection',
  'visitAnswersSection',
  'childrenTimesSection',
  'photoGrowSection',
  'travelTimeSection',
  'stackedCardsSection',
  'pewNotesSection',
  'circleGallerySection',
  'contactPanelSection',
  'inviteMakerSection',
  'inviteWelcomeSection',
  // scaffold:end
]);

/** Narrow a page-builder block to a builder block. */
export function isBuilderBlock<T extends { _type: string }>(b: T): b is T & BuilderPageBlock {
  return BUILDER_BLOCK_TYPES.has(b._type);
}
