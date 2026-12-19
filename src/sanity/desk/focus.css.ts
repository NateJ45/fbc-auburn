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
//    title). The top bar (wide) or Sanity's own pane header (phones)
//    already carries the title, so the form begins with the bar (E1).
const FORM_TITLE = `[data-auburn-shell] [data-testid="form-view"]:has(.fb) div:has(> [data-testid="document-panel-document-title"])`;

// 6. A table pane (a collection) has a thin header strip that only repeats its name: the top bar
//    says it, and so does the table's big heading (R4). It hides on a wide screen, unless it holds a
//    real control (a button), in which case it stays.
const TABLE_HEADER = `[data-auburn-shell][data-wide] [data-testid="pane"]:has([data-auburn-collection]) [data-testid="pane-header"]:not(:has(button))`;

// 8. Phones: the table's pane Box is overflow:auto but as tall as its content, so the floating bulk bar
//    (position:sticky, bottom) stuck to the end of the whole list, off screen at 1345px on a 812px phone.
//    Letting that Box overflow lets the bar stick to the pane that really scrolls.
const TABLE_BOX = `[data-auburn-shell]:not([data-wide]) [data-ui="Box"]:has(> .ncs-ui > .ct)`;

// 9. The overview's header strip says "Content" over a heading that says "Content".
const OVERVIEW_HEADER = `[data-auburn-shell][data-wide] [data-testid="pane"]:has(.co) [data-testid="pane-header"]:not(:has(button))`;

// 10. Sanity's Published / Draft chips say what the bar's one status pill already says, and the
//     footer's Publish is the bar's Publish again. The chips go, and on a wide screen the strip they
//     sat in with them (Sanity's crumb is the only other thing in it). There the footer button keeps
//     its place but is not seen (FocusBar.tsx reads and presses it, and Sanity hangs its confirm
//     boxes on it). On a phone it is the other way round: the footer's Publish stays, under the
//     thumb, and the bar's is not drawn.
const VERSION_CHIPS = `[data-auburn-shell] [data-testid="document-pane"]:has(.fb) [data-testid="document-perspective-list"]`;
const EDITOR_STRIP = `[data-auburn-shell][data-wide] [data-testid="document-pane"]:has(.fb-back) [data-testid="pane-header"]:has([data-testid="document-header-breadcrumb"])`;
const FORM_TOP = `[data-auburn-shell] [data-testid="document-panel-scroller"]:has(.fb) > div:has(> div .fb)`;
const FOOT_PUBLISH = `[data-auburn-shell][data-wide] [data-testid="document-pane"]:has(.fb-publish:not([data-pending])) [data-testid="pane-footer"] button[data-testid^="action-publish"]`;

export const FOCUS_CSS = `
[data-auburn-shell]:not([data-wide]) .fb-publish{display:none}
[data-auburn-shell]:not([data-wide]) .fb{position:static;min-height:0}
[data-auburn-shell]:not([data-wide]) .fb-go{margin-left:0}
${ROOT},
${ROOT} + [data-ui="Layer"],
${FOLDER},
${FOLDER} + [data-ui="Layer"],
${SANITY_CRUMB},
${FORM_TITLE},
${OVERVIEW_HEADER},
${VERSION_CHIPS},
${EDITOR_STRIP},
${TABLE_HEADER}{display:none !important}
${FORM_TOP}{padding-top:8px !important}
${FOOT_PUBLISH}{visibility:hidden !important}
${TABLE_BOX}{overflow:visible !important}
/* 7. The permanent Delete is last in a document's actions menu, under a divider (R6). Sanity's menu
   has no divider call for an action, so it is drawn here; the menu is in a portal, so the rule is
   not scoped to the shell. Auburn's Delete label is the stock one: "Delete". */
[data-testid="action-Delete"]{position:relative;margin-top:10px !important}
[data-testid="action-Delete"]::before{content:"";position:absolute;left:4px;right:4px;top:-6px;border-top:1px solid var(--card-border-color,#e6ddd3)}
`;
