// Safe to edit by hand
// =============================================================================
// Which addresses this website answers (PORTS.md card 248)
// =============================================================================
// The Checkup in the Studio looks here before it says "a link to a page that is not on the
// website", so a page missing from these lists becomes a false warning.
// src/lib/page-addresses.test.ts compares them with src/pages and names what is missing.
// Custom pages (the `page` type) need no line of their own.
// =============================================================================

/** Pages with one address of their own. */
export const FIXED_PAGES: string[] = [
  '/',
  '/about/', // scaffold: about
  '/journal/', // scaffold: journal
  '/contact/',
  '/privacy/',
  '/give/',
  '/bulletin/',
  '/sermons/',
  '/newsletter/',
  '/search/',
];

/** Each document type with a page per document, and that page's address. */
export const PAGE_ROUTES: Record<string, (slug: string) => string> = {
  page: (slug) => `/${slug}/`,
  privatePage: (slug) => `/private/${slug}/`,
  journalEntry: (slug) => `/journal/${slug}/`, // scaffold: journal
  newsletter: (slug) => `/newsletter/${slug}/`,
  event: (slug) => `/events/${slug}/`,
  sermon: (slug) => `/sermons/${slug}/`,
  sermonSeries: (slug) => `/sermons/series/${slug}/`,
};

/**
 * Files in src/pages the Checkup should not count as pages to link to, each with the reason.
 * '/search/*' means everything under /search/ but not that page itself.
 */
export const NOT_FOR_LINKS: Record<string, string> = {
  '/search/*': 'Search is one page, with no page per document.',
  '/come/wednesday/': 'Opened from a Wednesday invitation, not from the website.',
  '/review/':
    'The pastor’s own review page. It is only there until launch, so nothing may link to it.',
  '/review/*':
    'The same one page: its file is a pattern only so that it can be left out at launch.',
};
