# Studio editing plan: section picker, editors, live preview (2026-12-12)

Built for Jacob (pastor, not technical, often on his phone) and a few volunteers. Every phase ends with a hands-on test of real tasks, not just "it renders".

## What the audit found (live Studio, 1440 wide, and the section picker on desktop)

**Adding a section**

- Sanity's insert popover: about 600 by 600, the category chips wrap onto three lines and fill the top third, the thumbnails are small and pale with grey placeholder shapes, and the names carry their explanation in brackets ("Opening banner (big page opener)").
- Sections can only be added at the bottom ("Add item..."). Adding one in the middle means adding at the end and dragging it up past every other section.
- Saved sections are a separate button under the list ("Insert a saved section") with its own dialog.
- The page's section list folds after four rows ("Show all 9 items"), so most of the page is hidden by default.
- Rows are small: a 24px icon or tiny photo, the title and the type. Nothing shows what the section looks like.

**Editing a section**

- A section opens in a narrow (about 390px) popover floating over the form. Long sections (the opening banner has 15+ fields) become a long thin scroll.
- Choices that are visual are plain radio text: "Style: Arch (standard) / Photo behind the words", with a paragraph explaining what each looks like.
- Every field shows its own "..." menu and comment icon all the time, which doubles the visual noise.
- No way to step to the next or previous section, and no reminder of where the section sits on the page.
- A large photo preview fills the narrow popover; the alt text and options sit far below.

**The page form**

- The field-group tabs (All fields, Content, Menu placement, Google and sharing, Publishing) are icon chips that wrap onto two lines; the error marker on a tab does not say what is wrong.
- "Used on one page" disclosure sits above the content with no clear purpose for Jacob.

**Live preview (Presentation)**

- Clicking text in the preview opens that section in the same narrow popover, squeezed into a right panel of about 350px.
- Hovering shows only a thin outline with the document name ("Home page"), never which section it is or anything you can do with it.
- No outline of the page's sections: to move, add or remove a section you go back to the form's list.
- The toolbar is tiny unlabeled icons (sidebar, Edit switch, reload, URL, open, phone, share). The phone view is a small scaled frame floating in empty space.
- The left page list is good (Squarespace style) but its rows mix three tiny icons and the saved sections sit at the bottom.

## What good looks like (Mobbin)

- Squarespace, Wix, Flodesk, GoDaddy: a full "Add a section" dialog with categories down the left and big, real-looking previews; a "+" between sections; saved sections inside the same dialog.
- Shopify: a page outline beside the preview (Header, Hero, Featured, "+ Add section" between each).
- Flodesk, Squarespace, Dribbble: a small toolbar on the section you point at (move up, move down, duplicate, delete) and a settings panel at the side, not a popover.
- GitBook: layout choices as picture cards ("Default" and "Wide"), not radio text.

## The plan

### Phase 1: Add a section (one PR)

1. **"Add a section" dialog** replacing the popover everywhere a section is added: categories down the left (the existing groups: Basics, Your first visit, Voices and numbers, Saved and synced, Media, About the church, Dates and notices, Faith and history, Fold-outs and tabs, Giving and sign-ups, plus "Saved sections" and "Suggested"), previews in two or three columns at a real size, each with a plain name and a one-line "use it for". Keyboard: arrows move, Enter adds, Esc closes. Phone: full-screen sheet, one column, categories as a select.
2. **Suggested for this page** first: rules from the page (its slug or type: Plan your visit suggests service times, map, questions; Give suggests the giving section) and from what the page does not have yet.
3. **Saved sections inside the dialog** as their own category with their real previews; the separate button goes.
4. **Search in plain words** with synonyms ("map" finds Find your place and directions, "times" finds service times, "money" finds giving).
5. **Insert where you are**: a "+ Add a section here" line between rows in the page's section list (and at the top), opening the dialog with that position.
6. **Section list rows as cards**: a real thumbnail of that section type, the section's own heading, its type, a warning dot with the problem in words, and the "..." menu. The whole list shows (no fold at four).
7. **Sharper thumbnails**: retake every section thumbnail at 2x with real-looking sample content (the existing thumbnail script), so they match the site.

### Phase 2: Editing a section (one PR, alongside phase 1)

1. **A wide section editor**: a dialog of about 900px (full screen on phones) instead of the 390px popover, with a header showing the section's thumbnail, name and type, "Section 3 of 9", previous and next arrows, and a "See it on the page" link to the live preview at that section.
2. **Fields grouped** into Words, Pictures, Look and More, using Sanity field groups or fieldsets on the section types (options only, never a field change).
3. **Picture choices**: every visual choice (style, layout, columns, image side) shows small picture cards instead of radio text. One reusable input, fed by the option list plus an image per option.
4. **Quieter fields**: the "..." and comment icons show on hover and focus only; toggles sit in calm rows with their help text; image fields show a compact preview with the description beside it.
5. **The page form**: the field-group tabs become a single-line segmented bar that scrolls on small screens; a tab with a problem says how many and jumps to the first.

### Phase 3: Live preview (one PR, after phase 1 lands; it reuses the dialog)

1. **Page outline** in the preview's left panel for the open page: every section with its thumbnail and heading; click to scroll the preview to it and open its editor; drag to reorder; "+" between rows opens the Add a section dialog at that spot; hide and remove from the row menu.
2. **The section editor opens wide** from the preview too (the right panel widens, or the same dialog as phase 2).
3. **Cleaner toolbar**: labelled Desktop and Phone toggle, a page switcher ("Home"), Open on the website, Edit mode as a labelled switch; the phone view at real phone size in a simple frame, centred.
4. **Section toolbar in the preview** (move up, move down, duplicate, remove, add below) on the section you point at. The live preview is the most fragile area and its controls can only attach to a real field, so this is proved on one section type first and shipped only if it is solid; otherwise the outline covers the same jobs.

### Phase 4: Test as Jacob (before anything is called done)

On the live Studio, desktop (1440) and phone (390), each task from start to finish, timing clicks and noting any confusion or bug:

- Add Sunday's sermon and publish it; see "Live on the website".
- Change the service time note and a notice; publish.
- Build a new page from nothing: add five sections (one in the middle), reorder, use a saved section, publish, find it on the site.
- Edit the Home page's opening banner from the live preview: change words, photo and style.
- Bulk publish two drafts; move one item to Trash and undo it.
- Find something with search, open the shortcuts sheet, collapse the menu.
  Every bug gets fixed and the task re-run. The result is written up with screenshots.

### Phase 5: Tours and guides

Rewrite the in-Studio tours, welcome and "What's new", the Site Guide articles, phone guides and weekly checklist, retake the guide screenshots, and update the tutorial video scripts to the final screens.

## Guard rails

- No schema field changes (options and components only), so no content can be lost; typegen after any schema option change.
- Shared starter files are never edited here; Auburn-only components and overrides.
- The live preview rules (no polling, no stega measurement, the SSE listener untouched) hold for phase 3.

## Status

### Phase 1: built 2026-12-12 (branch `claude/studio-section-picker`)

All seven items, in these files:

- The dialog: `src/sanity/components/sectionPicker/AddSectionDialog.tsx` (categories, pictures, search, saved sections, keyboard, the phone sheet). Styles in `sectionPicker/picker.css.ts`, colors from `brand/brand.config.json`.
- The list: `src/sanity/components/PageBuilderInput.tsx` (the "Add a section" button, where a section lands, the context for the rows) and `sectionPicker/SectionListItem.tsx` (card rows and "+ Add a section here" lines, an item component registered by the `auburnSectionList` plugin in `sanity.config.ts`).
- The pure parts, unit-tested: `src/lib/section-picker.ts` (plain names and "use it for" lines for every section, synonym search, suggestions per page, insert position, the section's own heading).
- Options only: `sectionArrayOptions` in `sections.ts` gains `disableActions: ['add', 'addBefore', 'addAfter', 'copy']` (Sanity's own Add item goes, so there is one way to add) and `collapseItemsAfter: false` (the whole list shows). `sectionPreset`'s list uses `PageBuilderInput` too, since its options carry the same `disableActions`.
- The pictures: `public/section-thumbnails/<type>.webp`, 960 by 640, with the example church photos in place of grey shapes (`npm run thumbnails`).

What only the live Studio can prove (the dev harness cannot read documents on a port Sanity's CORS list does not allow): a real insert at the top, in the middle and at the end; that a new section opens with the same starting content Sanity's menu gave it; a saved section added as a copy and synced; the card rows' problem line from the document's validation. These are the first checks of phase 4.

Known gap: the calendar buttons block (`calendarSubscribeSection`) draws nothing in a build with no upcoming events, so its picture is the old small one, converted. Reshoot it with `npm run thumbnails -- --only calendarSubscribeSection` after a build that has events.

### Phase 3: built 2026-12-12 (branch `claude/studio-preview-outline`)

Detail in `docs/agent/sanity.md` ("The live preview: page outline, toolbar, phone view").

- **Shipped, item 1, page outline:** `src/sanity/preview/PageOutline.tsx` in the left panel's new **This page** tab (the
  outline sits beside the page list as a "This page / All pages" switch, which read clearer than nesting it under a row).
  Click to open and scroll, drag or Move up / Move down to reorder, Duplicate, Add a section below, Remove with a
  confirm, "+" in every gap opening the phase 1 dialog. Pure logic in `src/lib/preview-outline.ts` (16 tests). **Hide
  shipped afterwards (2026-12-12):** a `hidden` field on every section type; see "Hide this section" in
  `docs/agent/sanity.md`.
- **Shipped, item 2, wide editor:** the right panel widens to `clamp(560px, 52%, 780px)` while a section is open and the
  left panel folds away, so the preview stays in view (612px editor and 564px preview at 1440). Chosen over the phase 2
  dialog, which would cover the preview.
- **Shipped, item 3, toolbar:** `src/sanity/preview/PreviewToolbar.tsx`: page switcher, Desktop / Phone, Edit mode
  switch, Reload, Open on the website; the phone view is a 390 by 844 phone in a frame, centred.
- **Not shipped, item 4, section tools inside the preview:** the overlay only mounts on field nodes, and nothing could
  be proved in a real browser without a signed-in Studio (the kit harness's Presentation crashes asking for a token).
  The outline covers move, duplicate, remove and add.

Checked on a throwaway dev bench (deleted, not committed) drawing the outline and toolbar with the real CSS and a stand-in
of Sanity's three panels: 1440, 1280, 375 and 320 with no sideways scroll, the menu's Move down, a drag to the top, the
Remove confirm, the phone frame (390 inner width) and the widening. **Only the live Studio can prove** (first checks of
phase 4): a row click opening the section and scrolling the preview; each patch landing on the real draft (move, drag,
duplicate, remove, add at the top, middle and end, a saved section) and the preview following; the Edit mode switch
staying in step with Sanity's; Reload; the page switcher with and without the side panel; the phone frame and the
widening on Sanity's real panels.
