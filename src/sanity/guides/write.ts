// Safe to edit by hand
// =============================================================================
// Short names for the guide blocks, so a guide reads like the page it makes
// =============================================================================
// h('A heading'), p('A paragraph'), steps('One', 'Two'), and so on. Each returns one
// block of the shared format (src/lib/guide-wiki.ts). No wording lives here.
// How to write a guide: docs/agent/studio-guides.md.
// =============================================================================

import type { GuidePlace, GuideStep, KitGuideBlock } from '../../lib/guide-wiki.ts';

type Tone = NonNullable<Extract<KitGuideBlock, { kind: 'callout' }>['tone']>;

/** The day these guides were last read against the Studio's own code, label by label. */
export const CHECKED = '2026-12-19';

export const h = (text: string): KitGuideBlock => ({ kind: 'h', text });
export const p = (text: string): KitGuideBlock => ({ kind: 'p', text });
export const steps = (...items: GuideStep[]): KitGuideBlock => ({ kind: 'steps', items });
export const bullets = (...items: string[]): KitGuideBlock => ({ kind: 'bullets', items });
export const checklist = (...items: string[]): KitGuideBlock => ({ kind: 'checklist', items });
/** Where the job is, with "Take me there": path(['Content', 'Sermons'], { pane: '...' }). */
export const path = (items: string[], link: GuidePlace): KitGuideBlock => ({
  kind: 'path',
  items,
  link,
});
export const note = (tone: Tone, title: string, text: string): KitGuideBlock => ({
  kind: 'callout',
  tone,
  title,
  text,
});
export const fold = (title: string, ...body: KitGuideBlock[]): KitGuideBlock => ({
  kind: 'fold',
  title,
  body,
});
/** A fold that is also listed under "Something's wrong?". Title it as the problem. */
export const fix = (title: string, ...body: KitGuideBlock[]): KitGuideBlock => ({
  kind: 'fold',
  title,
  body,
  fix: true,
});
export const table = (head: string[], ...rows: string[][]): KitGuideBlock => ({
  kind: 'table',
  head,
  rows,
});
export const copy = (text: string, label?: string): KitGuideBlock => ({
  kind: 'copy',
  text,
  label,
});
export const shot = (key: string): KitGuideBlock => ({ kind: 'shot', key });
/** Related guides, by slug. */
export const related = (...items: string[]): KitGuideBlock => ({ kind: 'seealso', items });
