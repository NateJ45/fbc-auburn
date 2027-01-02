// Safe to edit by hand
// The client review layer's settings and notes (PORTS.md card 195; First Baptist Auburn is where it
// started, 2026-10-23, as the "For Jacob" pill). What we need from Pastor Jacob, page by page, for
// the pre-launch preview. Shown by src/components/ClientNotes.astro as the "For Jacob" pill while
// CLIENT_NOTES_ACTIVE is true. Turn CLIENT_NOTES_ON off at launch (and the yellow highlighting of
// "[Jacob: ...]" placeholders goes with it). It also goes quiet by itself once src/data/site.ts
// holds the real domain, and src/lib/client-notes.test.ts fails until the switch is turned off.
//
// The notes ARE the review page's questions (2027-01-01): one list, in src/data/review.ts, shown one
// at a time on /review/ and page by page here. A question for him is written there, never in square
// brackets in a page's own words: those brackets were public (src/lib/unfinished.ts cuts them, and
// the build stops on one). Photos are not listed here: the shot list (src/data/shot-list.ts) adds
// one note per "Photo needed" box on the page.
//
// Since 2026-12-06 the pill and the highlights are hidden by default (the clean view), so anyone
// opening the preview sees the site as a visitor would. Send Jacob a link ending ?notes=1 to see
// them; the choice lasts for that browser tab.

import { clientNotesActive } from '../lib/client-notes.ts';
import { publicPath } from '../lib/page-path.ts';
import { REVIEW } from './review.ts';
import { site } from './site.ts';

/** THE SWITCH. On while the church is reviewing the pre-launch site (workers.dev). */
export const CLIENT_NOTES_ON = false;

/** What the pill calls the person it is for: "For Jacob". */
export const CLIENT_NAME = 'Jacob';

/** The words that mark wording to fill in: "[Jacob: ...]", "[Placeholder: ...]", "[Photo: ...]". */
export const MARKERS: readonly string[] = ['Client', 'Placeholder', 'Photo', 'Jacob'];

/** Whether the layer draws right now: the switch is on and the site is on a pre-launch address. */
export const CLIENT_NOTES_ACTIVE = clientNotesActive(CLIENT_NOTES_ON, site.url);

export interface ClientNote {
  id: string;
  title: string;
  detail?: string;
}

/** The open questions for a page path (with or without a trailing slash). */
export function notesFor(pathname: string): ClientNote[] {
  const path = publicPath(pathname);
  return REVIEW.questions
    .filter((q) => q.pages.includes(path))
    .map((q) => ({ id: q.id, title: q.ask, detail: q.why }));
}
