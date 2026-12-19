// Safe to edit by hand
// =============================================================================
// Names the guides use that are not in the Studio's own words
// =============================================================================
// Every `name in backticks` in a guide is looked up in what this Studio draws
// (src/lib/guide-wording.test.ts). A name that belongs to a phone, another website or
// sanity-plugin-media (whose own labels the test does not read) goes here, under whose it is.
// Check it on their screen before you add it. The shared phone pages keep their own list.
// =============================================================================

export const OUTSIDE_NAMES: Record<string, string[]> = {
  // The Media screen is the sanity-plugin-media package.
  'sanity-plugin-media': ['References', 'Alt Text', 'Save and close'],
  'YouTube and Facebook': ['Copy link'],
  "Facebook's Sharing Debugger": ['Scrape Again'],
  'A phone, saving or picking a file': ['Save to Files', 'Files'],
};
