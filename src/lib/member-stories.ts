// Safe to edit by hand
// =============================================================================
// member-stories - the pure logic behind the "Why I stayed" block (UX upgrade PR E, 2026-12-06)
// =============================================================================
// A band of short quotes from members, each with a first name and an optional photo (Mobbin:
// Going and HoneyBook testimonials). The block is drawn by
// src/components/builder-blocks/MemberStoriesBlock.astro. It must draw NOTHING until it has at
// least one story with words and a name, so it can sit on Home and About before the quotes
// arrive, and nobody is ever shown an invented quote or name. SectionRenderer uses
// hasMemberStories() to drop an empty block before the cadence runs, so an empty block leaves no
// rule and no gap and does not move the bands' alternation.
// =============================================================================

import { plain } from './church-facts.ts';

export const MEMBER_STORIES_HEADING = 'Why I stayed';
export const MEMBER_STORIES_MAX = 6;
export const MEMBER_STORY_QUOTE_MAX = 280;

export interface RawMemberStory {
  _key?: string;
  quote?: string | null;
  name?: string | null;
  photo?: { asset?: unknown; alt?: string | null } | null;
}

/** The stories that can be drawn: a quote and a first name, both typed. At most six. */
export function drawableStories<T extends RawMemberStory>(items: unknown): T[] {
  if (!Array.isArray(items)) return [];
  return (items as T[])
    .filter((s) => s && plain(s.quote).trim() !== '' && plain(s.name).trim() !== '')
    .slice(0, MEMBER_STORIES_MAX);
}

/** True when the block has anything to draw. */
export function hasMemberStories(block: { items?: unknown } | null | undefined): boolean {
  return drawableStories(block?.items).length > 0;
}

/**
 * Drop every empty "Why I stayed" block from a page's sections, leaving the rest as they were.
 * An empty block draws nothing, so it must not take a place in the cadence either.
 */
export function withoutEmptyStories<T extends { _type?: string }>(sections: T[]): T[] {
  return sections.filter(
    (s) => s?._type !== 'memberStoriesSection' || hasMemberStories(s as { items?: unknown }),
  );
}
