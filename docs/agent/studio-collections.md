# Studio collection tables

Added 2026-12-12. Sermons, News and notes (posts), Pages, Events and Notices open in the Studio as a full-width table (the way Webflow, Framer and HubSpot CMSs do) instead of Sanity's narrow list. Auburn-only; nothing here is PORTABLE. The People, Downloads and other lists keep their normal lists (UPDATE 2026-12-12: they, and every other list in Content, are tables too: see "The smaller lists" below).

## Files

- `src/lib/studio-collections.ts`: the pure logic. `COLLECTIONS` says what each type reads and shows (the GROQ pieces, column headings, default sort); `collectionQuery()` builds the one query; `rowsFromDocs()` folds each draft and its published copy into one row; `tabCounts`, `filterRows`, `sortRows`, `nextSort`. Tests: `src/lib/studio-collections.test.ts`.
- `src/sanity/collections/CollectionTableView.tsx`: the drawing (header, tabs, search, rows). No Sanity reads, so the bench can feed it pretend rows.
- `src/sanity/collections/CollectionPane.tsx`: reads with the editor's session in the `raw` perspective, refreshes on any change to that type (a live listener, plus on window focus), and exports `collectionListItem(S, { id, type, icon, title })` for `src/sanity/structure.ts`. Clicking a row opens the document in the normal editor pane (`ChildLink`; the open row is tinted), in focus mode on a wide screen.
- `src/lib/studio-bulk.ts`: the pure rules for bulk select (ticking, the header checkbox's none/some/all, dropping ticks on rows that left the screen, which actions apply, the toast and dialog words). Tests: `src/lib/studio-bulk.test.ts`.
- `src/sanity/collections/bulkActions.ts`: the two writes. `validateMany` first runs Sanity's own `validateDocument` on each draft (the same rules as the editor's Publish button) and holds back any with an error, keeping those rows ticked and naming the first in the toast (`blockingError`, `heldBackText` in `src/lib/studio-bulk.ts`); `publishMany` then publishes the rest in one Actions API call (`client.action([...{ actionType: 'sanity.action.document.publish', draftId, publishedId }])`, one transaction). `trashMany` makes the kit's own `trashedItem` (`buildTrashRecord`) with one transaction per item, and skips an item something else still uses.
- `src/sanity/collections/CollectionsBench.tsx` and `src/pages/kit-harness/collections/[type].astro`: the dev-only bench, `/kit-harness/collections/<sermon|journalEntry|page|event|announcement>/`. The harness Studio cannot read Sanity, so the bench draws the real view with pretend documents. `?w=420` sets the pane width, `?open=<id>` opens a row, `?state=loading|error|empty`.

## The folder's other lists, in the header (2026-12-12)

On a wide screen the folder column beside a table is hidden (`src/sanity/desk/focus.css.ts`, see `studio-shell.md`, "Moving through Content"), so the table header carries what that column held: a row of underlined links under the title (`SectionNav` in `CollectionTableView.tsx`, from the `nav` option of `collectionListItem()` in `structure.ts`). The table itself is first and marked current; a `menu` entry is one button with a short drop-down list (Esc or a click elsewhere closes it and focus goes back to the button); `help` is a quiet "How this works" link to the folder's Start here page. On phones the row wraps and the menu spans the width.

- **Sermons:** Sermons · Series · Page and podcast settings, and How this works.
- **Pages (custom pages):** Custom pages · Built-in pages (menu: Home, About, Contact, News and notes list page, Page not found, Privacy policy) · Private pages · Saved sections · Redirects · Short links.
- **Notices:** Notices · Questions · Question groups · Popups · Forms (· Newsletter when the site's own newsletter is on).
- **News and notes:** Posts · Categories.
- **Events:** none (it has no folder).

Each link is the old desk path (`sermons;sermonSeries`, `pages;homePage`), so nothing moved. Clicking a row on a wide screen opens the document in Sanity's focus mode (`ChildLink` with `childParameters={{ mode: 'focus' }}`), so the editor takes the whole canvas; its "< Sermons" link comes back here (`studio-editor-layout.md`, "Focused editor").

## What each table shows

| Collection | Thumbnail            | Key date                          | Extra column                        |
| ---------- | -------------------- | --------------------------------- | ----------------------------------- |
| Sermons    | picture, else series | Preached (`date`)                 | Series, else passage                |
| Posts      | cover image          | Posted (`publishedAt`)            | First category                      |
| Pages      | none                 | none                              | In the menu (top, footer, archived) |
| Events     | picture              | Starts (with time unless all-day) | Where                               |
| Notices    | none                 | Showing (start to end)            | Message                             |

Every table also has the title with its web address in muted text under it, a status pill, and "Updated" (relative time). Click Title, the date or Updated to sort; click again to flip. Search matches the title and web address.

## Tabs

Most read the one status language (`docStatus` in `src/lib/studio-status.ts`, drawn by `StatusPill` in `src/sanity/ui/status.tsx`) and never overlap, so the counts add up to All:

These are the tabs for every collection except Events:

- **Live**: live, changes (published with edits waiting) and ended (a notice past its end date)
- **Drafts**: never published
- **Scheduled**: a draft with a future `publishAt` (the site's own publish-at field)

## Bulk select

Every table has a checkbox column (the header box selects every row on screen and shows a dash when only some are ticked). With one or more rows ticked, a bar floats at the bottom centre of the pane: "3 selected", **Publish** (only rows that are Draft or Changes; a Scheduled row waits for its own time, so it is left out, and the button reads "Publish 2" when only some of the ticked rows qualify), **Move to Trash** (only types in `kit.config.ts` `trashTypes`: Sermons, News and notes, Notices; not Pages or Events) and a close button. Esc clears. Changing the tab or the search drops ticks on rows that are no longer shown, so a button never acts on something unseen. Moving more than one item to the Trash asks first in a small dialog; one item does not. After an action a toast says "3 sermons published" (or "moved to Trash", naming any that stayed because something else uses them) and the list refreshes. On phones the checkboxes stay (a narrow column left of each card) but the header select-all box is hidden with the heading row; the bar wraps and never scrolls the page sideways at 320px. In the bench the buttons pretend to work (`CollectionsBench.tsx`).

## Row menu ("...")

Every row ends in a "..." button (label `More for <title>`, a 40px tap target; `data-tour="table-row-menu"` on the first row's) that opens a Sanity UI `MenuButton` menu, so Enter, Space and the arrow keys open and move through it, and Esc closes it and returns focus. It sits above the row's stretched title link (like the checkbox), so using it never opens the row or ticks it. It is always visible on a touch screen and in the stacked-card layout, and fades in on hover or focus only where there is a mouse (`@media (hover:hover) and (pointer:fine)` on the wide and mid layouts; always reachable by keyboard). Which items show is `rowMenuItems()` in `src/lib/studio-bulk.ts` (tested), in this order, each only when it applies: **Open** (clicks the row's own title link, so it opens exactly as a click does); **View on the website** (the row is on the website, that is Live, Changes or "Archived, not published yet", and has an address; opens `siteUrl` + the address under the title in a new tab; not offered for Private pages); **Publish** (Draft or Changes, same rule as the bulk Publish; calls `bulk.onPublish([id])`); then under a divider **Move to Trash** in the critical tone (only when the type is in `trashTypes`; calls `bulk.onTrash([id])`, so the Undo toast is the same, and one item never asks "are you sure"). Pages are not in `trashTypes`, so a page row has no Trash or Archive, matching the bulk bar; a page is archived from the open page. `siteUrl` is a prop of `CollectionTableView` (the pane passes `SITE_URL_FOR_PREVIEW`; the bench passes a pretend address).

## Layout

The layout follows the pane's own width (`ResizeObserver`), not the screen's, because the editor opens beside the list: 960px and up shows every column; 700 to 960 hides the extra column; under 700 each row is a stacked card (title, status, date) with no horizontal scroll, and a Sort select replaces the column headings. Rows are 52px. A row is one link (the title) stretched over the row, so it is a single tab stop with a visible focus ring.

## Notes

- The desk item keeps its old id (`sermon`, `journalEntry`, `page`, `announcement`, and `events`), so links like `sermons;sermon` and `content;announcement` still work. The editor opens through `S.document()` with no views set, so the site's `defaultDocumentNode` (the per-type tabs) still applies.
- Events has its own tabs, **Coming up**, **Past** and **Drafts**, and opens on Coming up sorted soonest first (Past switches to newest first). Coming up is the old list's rule, `eventStillOn()`: it starts ahead, ends ahead, or repeats with no last day (or a last day still ahead); Past is the rest. Drafts can also sit in Coming up, so those counts may overlap.
- The Sermons "as a table" extra item from the starter's table pane is gone (this replaces it); `tables.config.ts` is untouched.
- A failed read shows a calm "could not load" notice. An empty collection says "No sermons yet." with one line on what the list is for (`emptyLead` in `COLLECTIONS`) and a New button; an empty filtered tab (Past, Drafts, Live, Scheduled, Coming up) gets one calm line and no button (`emptyCopy()`).

## The smaller lists (2026-12-12)

Staff and leaders, Groups, Downloads, Bulletins (downloads with kind "bulletin"), Sermon series, Redirects, Short links, Questions, Question groups, Popups, Forms, Newsletter, Post categories, Saved sections and Private pages open as the same table (`LISTS` and `listDef()` in `src/lib/studio-collections.ts`; `collectionListItem()` in `structure.ts`, with `pagesNav()` and `contentNav()` for the header links). The folder column therefore hides beside them like it does beside the main tables. A def can carry a `filter` (Bulletins) and `privateIds` (Private pages: a new one gets a fresh id filed under `privatePage.`, as the old list's child resolver did). The table is `width:100%`, max 1500px: as a flex child with `margin:0 auto` it used to shrink to its content and read as a narrow strip on a wide screen. Bulk Move to Trash has an Undo toast (`untrashMany` in `bulkActions.ts`).

Round 2 (2026-12-12): on a wide screen the pane's own thin header strip (it only repeated the name) is hidden, and a status of a document with an archived published copy reads "Archived" rather than "still on the website" (`docStatus`, see studio-editor-layout.md).

## Page pictures (2026-12-19)

The Pages table shows a picture of each live page (`RowPicture.tsx`), with a bigger one on hover. Tables narrower than 700px skip them. `hasThumb` stays false for pages: that flag is for a photo stored on the document.
