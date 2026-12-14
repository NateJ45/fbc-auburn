// Safe to edit by hand
// Auburn's named anchors for page sections (site audit, 2026-10-25). A section whose block key is
// listed here gets that name as its heading's id, so a link can land on it: Home's "The good news"
// and Next steps link to /what-we-believe/#the-gospel, Home's Worship step to /plan-your-visit/#kids.
// Every other headed section is named from its heading since 2026-12-13 (copy-link headings:
// sectionIds() in page-index.ts runs the starter's sectionAnchors() with this list as overrides);
// a section with no heading keeps its numbered id (`page-3`).
//
// This lived in src/lib/section-anchors.ts until 2026-10-27. That path is now the starter's
// PORTABLE copy (PORTS.md card 158: every headed section named from its heading). Auburn held off
// until 2026-12-13, when the copy-link headings needed readable ids everywhere; nothing in the
// styles or the flow layer keyed on the numbered ids (checked by grep). These pinned names still
// win, so the links to #the-gospel, #kids and the rest are unchanged.
//
// The keys are the ones scripts/content/audit-pages.mjs (and earlier content scripts) gave the
// blocks. They are stable: the Studio never changes a block's key, only a new block gets a new one.
// A heading id must be unique on its page, so keep each name to one page.
export const SECTION_ANCHORS: Readonly<Record<string, string>> = {
  // What we believe
  'wwb-short': 'the-gospel',
  // The reading column that opens the page holds "The gospel, first" (porch group 4, 2026-12-13).
  'wwb-open': 'the-gospel',
  'wwb-baptism': 'baptism',
  'wwb-baptist': 'baptist',
  'wwb-commit': 'our-commitment',
  // Plan your visit (plan, find and coming added 2026-12-02 for the Auburn classic page: the hero's
  // and Home's planner buttons land on them; #walk is the walk section's own id, WalkSection.astro)
  'pyv-planner': 'plan',
  'pyv-map': 'find',
  'pyv-rsvp': 'coming',
  'pyv-kids': 'kids',
  'pyv-worship': 'worship',
  'pyv-here': 'getting-around',
  // Need the pastor? (pastoral care)
  'pc-reach': 'reach',
  // Sermons (2026-10-26, a page builder now): the Watch band keeps the id it had as fixed code.
  'sermons-watch': 'sermons-watch-heading',
};

/** The heading id for a section: its named anchor, else the numbered id it would have had. */
export function anchorFor(key: string | undefined, fallback: string): string {
  return (key && SECTION_ANCHORS[key]) || fallback;
}
