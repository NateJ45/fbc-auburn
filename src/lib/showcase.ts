// Safe to edit by hand
// scaffold-file: porch-pages
// The big statement (textShowcaseSection, 2026-12-13): the pure parts, so they can be tested.
//
// One of the church's own lines set large on the page's ground, the words inking in from a soft
// brown to full ink as the reader scrolls through it. Borrowed, not copied, from Details: MONOLOG's
// founder statement (bymonolog.com), where a scrubbed timeline brightens the statement character by
// character, grouped by rendered line, each line starting a beat after the one above so the lines
// overlap in a diagonal sweep. Here it is word by word (lighter on a phone), and the dim words never
// drop below SHOWCASE_FLOOR, so the line is readable at every point of the scroll (3.3:1 on the
// ground at that floor, AA for text this large) and axe passes whatever the scroll position.
//
// The component is src/components/builder-blocks/TextShowcaseBlock.astro; styles in porch.css.

import { plain } from './church-facts.ts';

/** The longest statement the Studio allows. A big statement is a sentence or two, not a paragraph. */
export const SHOWCASE_MAX = 200;
/** From this many characters the line steps down one size, so a long welcome is not a wall. */
export const SHOWCASE_LONG = 100;
/** The dim words' opacity before they ink in. Ink at 0.5 on the ground is 3.3:1. */
export const SHOWCASE_FLOOR = 0.5;
/** The beat between one rendered line starting and the next (the reference's 0.3). */
export const SHOWCASE_LINE_STAGGER = 0.3;
/** The beat between two words on one line. */
export const SHOWCASE_WORD_STAGGER = 0.12;
/** How long one word takes to ink in, in the same timeline units. */
export const SHOWCASE_WORD_DURATION = 0.5;

/** The statement's words, in order, with the stega payload stripped. [] for an empty statement. */
export function showcaseWords(statement?: string | null): string[] {
  const text = plain(statement);
  return text ? text.split(/\s+/) : [];
}

/** 'long' for a line over SHOWCASE_LONG characters (set a size down), else 'short'. */
export function showcaseSize(statement?: string | null): 'short' | 'long' {
  return plain(statement).length > SHOWCASE_LONG ? 'long' : 'short';
}

/**
 * Where each word starts on the timeline, given the line each word was laid out on (its rendered
 * line, measured in the browser: words on one line share a number). Returns the start of each word
 * and the timeline's total length, so progress 0..1 maps onto it.
 */
export function showcaseTimeline(lineOf: readonly number[]): { starts: number[]; total: number } {
  const starts: number[] = [];
  let line = -1;
  let lineIndex = -1;
  let wordInLine = 0;
  for (const l of lineOf) {
    if (l !== line) {
      line = l;
      lineIndex++;
      wordInLine = 0;
    }
    starts.push(lineIndex * SHOWCASE_LINE_STAGGER + wordInLine * SHOWCASE_WORD_STAGGER);
    wordInLine++;
  }
  const total = starts.length ? Math.max(...starts) + SHOWCASE_WORD_DURATION : 0;
  return { starts, total };
}

/** One word's opacity at scroll progress p (0..1): the floor before it starts, 1 once it is done. */
export function showcaseInk(p: number, start: number, total: number): number {
  if (total <= 0) return 1;
  const t = Math.min(1, Math.max(0, p)) * total;
  const k = Math.min(1, Math.max(0, (t - start) / SHOWCASE_WORD_DURATION));
  return SHOWCASE_FLOOR + (1 - SHOWCASE_FLOOR) * k;
}

/**
 * Scroll progress through the statement, as the reference measures it: 0 when the statement's top
 * reaches the bottom of the window, 1 when its middle reaches 40% down the window.
 */
export function showcaseProgress(top: number, height: number, viewport: number): number {
  const start = viewport; // top at 100%
  const end = viewport * 0.4 - height / 2; // centre at 40%
  if (start <= end) return 1;
  return Math.min(1, Math.max(0, (start - top) / (start - end)));
}
