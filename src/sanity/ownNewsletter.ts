// Safe to edit by hand
// Whether the Studio shows the website's own newsletter (card 127: issues written in the Studio,
// sent to a list the website keeps). FBC Auburn has not switched it on (decided
// 2026-10-24), so it is off, and the Studio leaves out every screen for writing and sending an issue (2026-10-26):
// Home's Newsletter card (kit `features.newsletter`, starter card 163), the Quick update job and
// the Home tile (kit.config.ts), Content > Newsletter (structure.ts), the "+" menu
// (sanity.config.ts), and the tours (studio-tours.ts). The Site Guide has no page about it. The schema type stays registered, so nothing is lost.
//
// To bring it back: set this to true, switch on the list (Site settings > Newsletter and the
// Worker's mail settings, OPERATIONS.md "Email"), and write a Site Guide page for it
// (guides/everyWeek.ts), with a line in "Your week" and in "Use Quick update".
export const OWN_NEWSLETTER = false;

/** The Quick update entries that belong to the website's own newsletter. */
export const OWN_NEWSLETTER_JOBS = new Set(['newsletter', 'send-newsletter']);

/** The tour about it. */
export const OWN_NEWSLETTER_TOUR = 'newsletter-editor';
