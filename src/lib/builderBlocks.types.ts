// Safe to edit by hand
// The projected shapes of the event and holiday page blocks (builderSections.ts, 2026-10-26), as
// SectionRenderer receives them from sectionsProjection() in queries.ts: images with their asset
// resolved and buttons with their page resolved. Hand-written like churchBlocks.types.ts because
// the projection reshapes those fields.

import type { ProjectedCtaBlock, ProjectedImage } from './pageBuilder.types';
import type { RawOccurrence } from './builder-blocks';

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

export type BuilderPageBlock =
  | ProjectedEventDetailsSection
  | ProjectedScheduleSection
  | ProjectedPhotoCardsSection
  | ProjectedCandlelightSection
  | ProjectedPhotoBreakSection
  | ProjectedMemberStoriesSection
  | ProjectedPlannerSection; // scaffold: planner

/** Every builder block type; SectionRenderer hands these to BuilderBlock.astro. */
export const BUILDER_BLOCK_TYPES: ReadonlySet<string> = new Set<BuilderPageBlock['_type']>([
  'eventDetailsSection',
  'scheduleSection',
  'photoCardsSection',
  'candlelightSection',
  'photoBreakSection',
  'memberStoriesSection',
  'plannerSection', // scaffold: planner
]);

/** Narrow a page-builder block to a builder block. */
export function isBuilderBlock<T extends { _type: string }>(b: T): b is T & BuilderPageBlock {
  return BUILDER_BLOCK_TYPES.has(b._type);
}
