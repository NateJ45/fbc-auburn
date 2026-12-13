// Foundation, edit with care
// =============================================================================
// Content on a wide screen: no list column that repeats the sidebar (2026-12-12)
// =============================================================================
// Scoped to Auburn's shell on a wide screen ([data-auburn-shell][data-wide], the
// same rule that shows the sidebar), so phones keep Sanity's one-pane-at-a-time
// view and its Back button untouched.
//
//   1. The root "Content" list hides once anything is open beside it: the sidebar
//      lists the same collections.
//   2. A folder list ("Sermons": Start here, Sermons, Series...) hides while its
//      main table is open beside it: the table's own header carries those links
//      (CollectionTableView's section row). Next to a secondary list (Series,
//      Redirects) the folder stays, so you can still move between them.
//   3. Each hidden pane's divider (the 9px resize handle after it) hides with it.
//
// The table then fills the canvas. A document opened from it goes into Sanity's own
// focus mode (src/sanity/editor/FocusBar.tsx), so it takes the whole canvas too.
// The selectors lean on Sanity's data-testid / data-ui names (PaneLayout,
// structure-tool-list-pane, pane, Layer); after a Sanity upgrade, look once.
// =============================================================================

const W = '[data-auburn-shell][data-wide] [data-ui="PaneLayout"]';
const ROOT = `${W} > [data-testid="structure-tool-list-pane"]:first-child:has(~ [data-testid])`;
const FOLDER = `${W} > [data-testid="structure-tool-list-pane"]:has(~ [data-testid="pane"] [data-auburn-collection])`;

// 4. In focus mode Sanity draws its own small grey breadcrumb in the document's header
//    ("Content / Sermons / Untitled", buttons). The editor's own bar (FocusBar.tsx) says
//    the same with the site's names and a real link, so Sanity's hides while ours shows.
const SANITY_CRUMB = `[data-auburn-shell][data-wide] [data-testid="document-pane"]:has(.fb-back) [data-testid="document-header-breadcrumb"]`;

// 5. Sanity draws the document title again at the top of the form (a small type label, then a big
//    title). The bar already carries the title, so the form begins with the bar (E1).
const FORM_TITLE = `[data-auburn-shell][data-wide] [data-testid="form-view"]:has(.fb-back) div:has(> [data-testid="document-panel-document-title"])`;

export const FOCUS_CSS = `
${ROOT},
${ROOT} + [data-ui="Layer"],
${FOLDER},
${FOLDER} + [data-ui="Layer"],
${SANITY_CRUMB},
${FORM_TITLE}{display:none !important}
`;
