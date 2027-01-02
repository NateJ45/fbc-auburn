// Safe to edit by hand
// =============================================================================
// Sample events and posts, told apart from the church's own (2027-01-01)
// =============================================================================
// Before launch six made-up events and six made-up posts are live so the pastor can see full
// pages (scripts/content/sample-content.mjs). Every one has an id that starts `sample-`, and
// that id is the only thing this rule reads: nobody has to remember to tick a box.
//
// What it means for a visitor, everywhere the document shows (docs/agent/events.md, "Samples"):
//   - a "Sample" tag beside its title (src/components/church/SampleTag.astro);
//   - a note on its own page saying nothing is planned (SampleNote.astro), and no sign-up;
//   - it stays out of the calendar files, the newsletter, the news feed, the site search, the
//     sitemap and the structured data, so it never reaches a phone, an inbox or Google.
//
// A copy made with Duplicate in the Studio gets an id of its own, so it is a real one.
// =============================================================================

/** The start of every sample document's id (scripts/content/sample-content.mjs writes them). */
export const SAMPLE_ID_PREFIX = 'sample-';

/** Is this a sample document? Takes a draft's id too. */
export const isSample = (id: string | null | undefined): boolean =>
  (id ?? '').replace(/^drafts\./, '').startsWith(SAMPLE_ID_PREFIX);
