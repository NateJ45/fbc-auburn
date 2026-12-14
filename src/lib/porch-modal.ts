// Safe to edit by hand
// =============================================================================
// porch-modal - the pure half of the porch modals (2026-12-13)
// =============================================================================
// Four things open in a modal instead of a new page: a sermon (the watch room), an event (the
// quick panel, a sheet on phones), a person with a longer story or a photo (their story) and a
// photo (the existing viewer, src/components/Lightbox.astro, restyled). The runtime is
// src/scripts/porch-modal.ts; the decisions it makes live here, where node --test pins them
// (src/lib/porch-modal.test.ts). Docs: docs/agent/modals.md.
// =============================================================================

/** Block content as the Studio stores it (only what the story reader needs). */
export interface StoryBlock {
  _type?: string;
  style?: string | null;
  children?: { _type?: string; text?: string | null }[] | null;
}

/** The person fields that decide whether a card opens a modal. */
export interface StoryPerson {
  photo?: { asset?: unknown } | null;
  story?: StoryBlock[] | null;
}

/**
 * A person's story as plain paragraphs: each text block's words joined, empty ones dropped. The
 * field allows plain paragraphs only, so nothing else needs drawing.
 */
export function storyParagraphs(story?: StoryBlock[] | null): string[] {
  return (story ?? [])
    .filter((b) => b?._type === 'block')
    .map((b) =>
      (b.children ?? [])
        .map((c) => c?.text ?? '')
        .join('')
        .replace(/\s+/g, ' ')
        .trim(),
    )
    .filter(Boolean);
}

/** Has this person anything more than the card already shows? A story, or a photo to see large. */
export function personOpensModal(p?: StoryPerson | null): boolean {
  if (!p) return false;
  return storyParagraphs(p.story).length > 0 || Boolean(p.photo?.asset);
}

/**
 * The ?open= value a modal writes in the address while it is open, so Back closes it: a kind and a key made
 * safe for a URL ("watch-gospel-of-mark-1"). Never an id that a heading on the page could use:
 * every value starts with its kind.
 */
export function modalHash(kind: 'watch' | 'event' | 'person' | 'photo', key: string): string {
  const safe = key
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return safe ? `${kind}-${safe}` : kind;
}

/**
 * Which way the photo viewer stepped, from the old index to the new one in a list of `length`:
 * 1 for forward, -1 for back. The ends wrap, so 7 to 0 in eight photos is forward.
 */
export function stepDirection(from: number, to: number, length: number): 1 | -1 {
  if (length < 2 || from === to) return 1;
  const forward = (to - from + length) % length;
  return forward <= length / 2 ? 1 : -1;
}

/** The viewer's "3 of 8" back to a zero-based index, or null when it cannot be read. */
export function indexFromCounter(text?: string | null): number | null {
  const m = /(\d+)\s*(?:of|\/)\s*\d+/.exec(text ?? '');
  return m ? Number(m[1]) - 1 : null;
}

/**
 * One frame of the cursor label's follow (Studio Namma's follower): close `ease` of the distance
 * to the target each frame, settling exactly when it is under half a pixel away.
 */
export function followStep(current: number, target: number, ease = 0.3): number {
  const next = current + (target - current) * ease;
  return Math.abs(target - next) < 0.5 ? target : next;
}

/** Where the cursor label sits: beside the pointer, never under it (offset right and down). */
export const CURSOR_OFFSET_PX = 18;

/**
 * Tab and Shift+Tab inside an open modal: the index of the control focus moves to, wrapping at
 * both ends, or -1 when there is nothing to move to. `current` is -1 when focus is elsewhere.
 */
export function trapIndex(current: number, length: number, backwards: boolean): number {
  if (length === 0) return -1;
  if (current < 0) return backwards ? length - 1 : 0;
  return backwards ? (current - 1 + length) % length : (current + 1) % length;
}
