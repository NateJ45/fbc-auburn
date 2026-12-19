# Auburn's Studio frame: the sidebar and the light top bar (this site only, 2026-12-12)

Auburn's own, NOT a starter copy (so it lives here, not in the shared `studio-kit.md`):
`src/sanity/shell/AuburnShell.tsx` and `shell.css.ts`. It takes the structure of the Crestview media hub (a dark rail of
grouped links on the left, a quiet top bar, Home as a dashboard) and draws it in Auburn's brick. Registered LAST in
`sanity.config.ts` (`auburnShell({ light, chrome })`), with the root navbar `makeShellNavbar(studioTheme)`.

- **Wide screens** (Sanity's own rule for its tool tabs, `useMediaIndex() >= 3`, about 900px and up): the rail sits
  left, plain HTML (`.ash-*` classes) on the deep brick-brown (`--color-accent`): the cross mark in a white disc
  with the church name and "Auburn · Hamilton, Ohio" (from `brand.config.json`), Home, then three groups (Edit the
  website, Share with the church, Keep it running) with `@sanity/icons` line icons (`SHELL_ICONS`; import each
  from its own path, `@sanity/icons/Bolt`, because the package root exports none of them), Content's desk lists as
  sub-links shown only while you are in Content, and Site Guide, "View the website" and a This Sunday card pinned at the
  foot. Sanity's tab row draws nothing (`toolMenu`, context `topbar`).
- **What the sidebar tells you** (`src/sanity/shell/shellData.ts`, each read refreshed once a minute, on focus and
  after a Publish, and silent when it fails): a count on **Content** of changes saved but not published, a brick count
  on **Inbox** of items still New (asked only when the person has the Inbox tool; until 2026-12-13 it sat on Messages), a hover hint
  on every item saying what it is for (`SHELL_HINTS`), a **Recently edited** group (the last four documents anyone
  changed, with how long ago and "draft" when unpublished; a singleton goes by its type's name), and the **This
  Sunday** card: the coming Sunday's gatherings from Church facts, with any "A different Sunday" change made and a
  Changed flag (`thisSunday()` in `src/lib/church-facts.ts`, the same rule as the public site). The phone menu shows the
  same counts, recent list and card.
- **Placement, counts and live updates** (2026-12-12, second round): This Sunday, Calendar and Requests sit in the groups (`SHELL_GROUPS`); Requests shows a brick count of open requests (`useOpenRequestCount`); each Content list that holds one kind of document shows its count of published items, and a quiet badge for drafts waiting (`CONTENT_LINKS[].type`, `useContentCounts`). Every read in `shellData.ts` now updates live: one shared `client.listen` on content documents (visibility `query`) fires a debounced change event, with a five-minute poll kept as a fallback.
- **Collapsing the sidebar** (2026-12-12): on wide screens a "Collapse menu" button at the foot of the rail (or Ctrl/Cmd+\) shrinks it to a 76px strip of icons. Group titles become thin rules, the Content sub-links, Recently edited and the Sunday card hide, counts become small dots on the icon, and each icon's hover hint leads with its name. The choice is remembered per browser (`localStorage` key `auburn-rail-collapsed`). Phones keep Sanity's drawer. Code: `useCollapseState` and `CollapsedContext` in `AuburnShell.tsx`, the `[data-collapsed]` rules in `shell.css.ts`.
- **Keyboard shortcuts sheet** (2026-12-12): "?" (Shift+/) anywhere in the Studio, except while typing in an input, textarea or contenteditable, opens a modal "Keyboard shortcuts" sheet (`src/sanity/shell/ShortcutsSheet.tsx`): General and Editing groups as label plus key chips, two columns on a wide screen and one on a phone, Esc or Close shuts it, Tab stays inside, focus returns to where it was. Also reached from a "Keyboard shortcuts" row in the command palette (Do) and a small link at the foot of the sidebar (hidden collapsed and on phones, which have no keyboard). The list and the "?" rule are in `src/lib/studio-shortcuts.ts` (tested); only keys that work are listed: Ctrl/Cmd K and \ are the shell's, Ctrl Alt P is Sanity's own Publish (kept as the real Control key on a Mac), Undo and Redo are the text editor's and say so. Ctrl is shown as the Command key on a Mac, found the same way the collapse button does. CSS: `.ashk*` and `.ash-shortcuts` in `shell.css.ts`. To add a shortcut, add it to `SHORTCUT_GROUPS` only after checking it works in this Sanity version.
- **Moving through Content** (2026-12-12): the sidebar is the list of collections, so Content never shows a thin list beside empty space on a wide screen. Each Content sub-link opens the folder's main table (`sidebarTarget()`: `sermons;sermon`, `pages;page`, `journal;journalEntry`, `content;announcement`, `people;person`, `downloads;download`, and `events`). The plugin `auburnDeskFocus()` (`src/sanity/desk/deskFocus.tsx`, registered in `sanity.config.ts`) moves a thin address on, wide screens only: bare Content goes to the **overview** (pane id `overview`, `ContentOverview.tsx`: a card per collection with the sidebar's counts and a New button, then links to Site settings, Our church at a glance, Brand colors, Questions, Popups, Forms and Trash), and a folder on its own goes to its table (`deskRedirect()` in `src/lib/studio-desk-nav.ts`, tested). `focus.css.ts` hides the root list whenever something is open beside it, and a folder list while its table (marked `data-auburn-collection`) is open beside it; next to a secondary list (Series, Redirects, People) the folder stays as a column so you can move between them. The table's own header carries the folder's other lists (`studio-collections.md`). A document opened anywhere in Content goes into Sanity's focus mode (`studio-editor-layout.md`, "Focused editor"). No pane id changed, so every saved link, guide link, intent and Home link still resolves; phones keep Sanity's one pane at a time, with Back stepping up through the folder list.
- **One status language**: `src/sanity/ui/status.tsx` (`StatusPill`) and `src/lib/studio-status.ts` (`docStatus`, unit tested) say Live, Changes, Draft, Scheduled or Ended the same way everywhere. New lists, tables and cards use them. Since 2026-12-13 every pill sits on five tones (`PillTone`: ok, warn, alert, info, quiet, plus the hollow draft); any other status (the website's Live / Updating, a setup step, an account) is a `TonePill` with one of them, never a new colour.
- **One surface system** (2026-12-13): `src/sanity/ui/surface.ts` holds the palette (`INK`, `FONT`), the 8px scale (`space(n)`), radii, the hairline, motion (150 to 200ms) and `SURFACE_CSS` (the `.asu-` card, skeleton, empty-state and fade classes); `src/sanity/ui/EmptyState.tsx` draws `EmptyState` (church icon art, one line, one action) and `Skeleton`. Home uses them now; the setup checklist, Church accounts, notifications, inbox and serving rota are meant to as well. Not PORTABLE (`studioTheme.ts` and `kit/ui/` are the starter's and stay untouched).
- **Inbox and Contacts** (2026-12-13): "Share with the church" now holds `inbox` and `contacts` (`SHELL_GROUPS`, `InboxIcon` and `UserIcon` in `SHELL_ICONS`, hints in `SHELL_HINTS`); Requests left "Keep it running". The old `messages`, `rsvps` and `requests` tools stay registered as doorways into the Inbox and are in `SHELL_HIDDEN`, so the rail and the command palette never list them. The brick count that sat on Messages and Requests is now one count on **Inbox**: items still New (`useInboxNewCount` in `src/sanity/inbox/api.ts`, `/api/studio/inbox/?count=1`). `docs/agent/studio-inbox.md`, `docs/agent/studio-contacts.md`.
- **Rota** (2026-12-13): "Share with the church" now holds `inbox`, `contacts` and `rota` (`SHELL_GROUPS`, `ClipboardIcon` in `SHELL_ICONS`, hint "Who is serving at each service" (was "each Sunday" until services arrived in #424) in `SHELL_HINTS`); `rota` is in `staffTools` and `toolOrder`. The bell gains a Rota source: each "Can't make it" for a Sunday still to come, read from `/api/studio/rota/?declines=1` when the person has the tool, opening the Inbox on the Rota kind. `docs/agent/studio-rota.md`.
- **Church accounts** (2026-12-13): the tool `accounts` sits under Keep it running, between Report and People (`SHELL_GROUPS`), with a plug line icon (`SHELL_ICONS`) and a hover hint (`SHELL_HINTS`); it is in `toolOrder` but not `staffTools`, so Helpers never see it. `docs/agent/studio-accounts.md`.
- **Notification bell** (2026-12-13): a bell with an unread count in the top bar, beside New and the avatar (`src/sanity/shell/NotificationBell.tsx`, re-exported from `BarMenus.tsx`; wide bar and phone bar both). It opens a popover (a bottom sheet at 640px and under) with **Unread** and **All** tabs (the sliding pill; it opens on Unread when something is unread, else on All; an empty Unread tab says "All clear") grouped Today, Last 7 days, Earlier this month and Older (`groupByTime` in `src/lib/studio-time-groups.ts`, shared with the Inbox, tested; 2026-12-13 round 2), with "Mark all read" in the header: one line per item with a line icon, a short title and how long ago, and a click goes to the screen that explains it (`home`, `inbox`, `accounts`; message, request and RSVP rows open the Inbox on that kind through `inboxKind` and the Inbox hand-off, since 2026-12-13). Sources: the website's last update from `/api/studio/deploy-status/` (going live, live for a day, failed), form messages still New, open requests, RSVP counts (each only when the person has that tool), and `ACCOUNTS` rows that need attention or renew within 30 days (`accountRows`, only for people with the Church accounts tool). The merge, sort, dedupe, unread and relative-time rules are pure and tested in `src/lib/studio-notifications.ts` and `studio-notifications.test.ts`. "Read" is per browser (`localStorage` keys `auburn-studio-bell-seen`: a Mark all read cut-off plus single ids, and `auburn-studio-bell-first`: when a fact with no time of its own, like an RSVP count, was first seen). A first visit counts the last three days as read. Reads happen once a minute at most (`MIN_POLL_MS`), only while the tab is visible, again when it comes back, after a Publish and when a request changes; a failed read keeps what was known and shows nothing. Escape closes and returns focus to the bell; the empty state is the church mark (`EmptyState`, icon `overview`). At 340px and under the round + steps aside so Sanity's menu button still fits (New sermon, event and the rest are on Home and in the command palette). To add a source, add an input and a block in `buildNotifications`, a read in `useSources`, and a test.
- **A lighter rail** (2026-12-13 visual pass): the same deep brick-brown ground, but the current screen is a quiet 11% lift with a 3px peach marker instead of a solid brick block, items are 38px tall in 14.5px words at 70% strength (full when current or hovered), group titles and the place line are small grey capitals rather than peach, and the cross mark lost its ring. Variables `--ash-title` and `--ash-selected` in `shell.css.ts`; the phone drawer uses the same classes.
- **The top bar** (wide screens, 2026-12-12 fuller version modelled on Wix, Notion and Plane): on the left the
  screen's name in the display face (with a document open, the document's name), and under it the date, or
  inside Content a breadcrumb back ("Content / Sermons", each a link); in the middle a labelled search box
  ("Search or jump to...", Ctrl K or Cmd K) that opens the command palette (next bullet); then Sanity's own
  Drafts, Tasks, presence and help icons; on the right a solid **New** button and the person's **avatar**
  (`src/sanity/shell/BarMenus.tsx`). New opens Sermon, Event, Notice, Page, News post (`NEW_ITEMS`; types
  `sermon`, `event`, `announcement`, `page`, `journalEntry`, each a Sanity create intent, skipped when the schema
  lacks it). The avatar opens the name and role, Site Guide, Keyboard shortcuts (opens the ShortcutsSheet), View
  the website and Sign out (`useWorkspace().auth.logout`, the same call Sanity's own avatar menu makes; the kit
  harness has no logout, so Sign out does not show there). Both menus are `@sanity/ui/menu` MenuButtons (arrow
  keys, Escape, focus return). They replace Sanity's + button and avatar menu (`new-document-button` and
  `#user-menu`, hidden in `shell.css.ts`). Sanity's logo, workspace button and search icon are hidden on wide
  screens because the rail and the box repeat them. Sanity's "What's new" announcements card is hidden everywhere, and so are its paid features: Tasks and Comments are off in the config, and its upgrade prompt (the bolt in the bar, the phone drawer's "Upgrade from free" row, the trial dialog) is hidden in `shell.css.ts` (2026-12-14).
- **Command palette** (`src/sanity/shell/CommandPalette.tsx`, rules in `src/lib/studio-palette.ts` with unit tests): opened by the top bar's search box and by Ctrl K / Cmd K (caught in the capture phase, so Sanity's own handler never sees the key). A centered card on a wide screen, a full-screen sheet on a phone; one input (combobox), a listbox below, up/down/Enter/Escape, focus kept in the box and returned on close, reduced motion respected. Sections: **Go to** (every tool this person has, plus the Content lists), **Create** (New sermon, event, notice, page, post, only for types that exist), **Do** (Change service times opens Site settings at that field; This Sunday and calendar if those tools exist; View the website; Take the tour; **Search all content...** presses Sanity's hidden search button, so Sanity's search stays reachable), and **Documents** (from two typed letters, after 200 ms, a GROQ `match` on the same title/name coalesce as Recently edited, max 8). Typing matches when every word appears; with nothing typed, the last picks (kept in localStorage, key `auburn-studio-palette-recent`) show first as Recent. `CONTENT_DOCS` and `NAME` are exported from `shellData.ts` for the document search.
- **Home** is Auburn's own calm Home (`src/sanity/home/AuburnHome.tsx`), swapped in for the kit's component by this
  plugin's `tools` reducer when `sanity.config.ts` passes `kit`: `docs/agent/studio-home-cards.md`.
- **Content lists** (CSS on Sanity's classes, scoped to `[data-auburn-shell][data-wide]`): each desk column's name is
  in the display face, rows are 44px tall with 15px text; the kit's status strip is light. The selectors lean
  on Sanity's `data-testid`s (`studio-navbar`, `studio-search`, `pane-header`, `structure-tool-list-pane`,
  `document-list-pane`); after a Sanity upgrade, look at the Studio once to see they still match.
- **Phones** (below about 900px): the same light top bar without the lead, so Sanity's menu button, the cross mark,
  Drafts and search sit on cream, then a round + (the same New menu) and the avatar (the same account menu); at
  400px and under Sanity's mark and Tasks icon step aside so nothing overlaps; the truncated workspace name is hidden (there is one workspace). The
  status strip is light at every width. Sanity's three-line menu lists the same groups as the rail and is painted
  the rail's deep brick-brown (`:has(.ash-nav--drawer)` on its card; its header, Tasks and Sign out are repainted too, since Sanity draws them in the light bar's scheme), so phone and desktop match. Checked signed in
  on 2026-12-12: it lists the groups and closes on a tap.
- **Content list icons**: the navigation rows in the Content lists use the same line icons as the rail
  (`src/sanity/shell/deskIcons.tsx`, imported by `structure.ts` in place of `brandIcon`/`typeIcon`). Document
  thumbnails, field groups and everything else keep Auburn's illustrated art (`brandIconArt.tsx`).
- **Editor**: field names are weight 600 in the page's ink (Sanity's 16px size kept).
- **What to edit**: `SHELL_GROUPS` (group titles and which tool sits where), `CONTENT_LINKS` (desk list ids from
  `src/sanity/structure.ts`, with the rail's own labels: "Staff and leaders" for the People list, so it is not
  confused with the People tool), `SHELL_HIDDEN` (tools the rail never lists: `schedules`, Sanity's switched-off
  Scheduled Publishing screen). A tool no group names shows under "More". The rail lists the workspace's tools for
  the signed-in person, so the staff view's filtering carries over.
- **Checking it** without signing in: the kit harness (`/kit-harness/studio/`). Its pretend sign-in cannot open
  Sanity's phone drawer (it asks for a real session, stock menu included), so the drawer is checked signed in.

- **Narrow windows (2026-12-12, E13).** The wide-only lead (title, crumbs and the 220px search box) never draws below 900px, the bar and the shell clip sideways overflow, and the empty Popover box that holds Sanity's announcements card is hidden. The top-bar crumbs also read "Content / Sermons" for a document opened by intent. The document actions menu scrolls inside itself (`max-height`) so it cannot run off the top of a short window.

## Continuity (2026-12-19): back to where you were, one title, one button style

- **A menu link resumes.** Sanity 7 keeps the last three tools open in the background. A wide rail link now goes back to
  the address you last had in that tool (`usePlaces()` and `useResumeLink()` in `src/sanity/ui/screenMotion.tsx`, rules in
  `src/lib/studio-motion.ts`, tested); pressed again inside the tool it opens the tool's front page. Memory only, for this
  visit. The phone drawer always opens the front page.
- **One title.** While a page's own `h1` says the same words as the top bar and is on screen, the bar shows only the date
  or the way back; scroll the heading away and the name comes into the bar (`useHeadingInView`). The block has a fixed
  width, so the search box no longer moves between screens.
- **One look** (`src/sanity/shell/oneLook.css.ts`): the kit's dark pills, the calendar's buttons, Content's New buttons and
  Publish all take Home's 8px brick or hairline style, and every tool's heading is the laid-brick marker, the title, then
  the lead. It is laid over the kit from here because the kit's files are PORTABLE.
- The rail no longer scrolls sideways (its grids are `minmax(0,1fr)`).

## Round 2 (2026-12-12): unknown addresses

An address whose first pane is not one Content has (for example `#/structure/staff`) goes to the overview, on every screen size (`unknownPaneRedirect` in `studio-desk-nav.ts`, used by `desk/deskFocus.tsx`). Known panes are the folders and lists in `PANE_LABELS`, `FOLDER_HOMES`, a few top-level extras and any document type name (a type's own list or singleton document). A new top-level pane with a new id belongs in `PANE_LABELS` or `OTHER_ROOT_PANES`.

The thin pane header strip on a table pane (it only repeated the name, under the top bar and above the table's own heading) is hidden on a wide screen by `desk/focus.css.ts` rule 6, unless it holds a button.

## Phone pass (2026-12-13)

Checked at 375x812 and 320x640 with touch emulation in the kit harness (`/kit-harness/studio/`; the audit stubs the project grants and dataset ACL requests so the stock phone menu opens and documents are editable, which the harness cannot do on its own). Rules live in the "Phones" block at the end of `shell.css.ts`, `focus.css.ts` rule 8 (table Box overflow so the bulk bar sticks), `picker.css.ts` (Sections rows on a phone) and `sectionEditor.css.ts`. The phone bar's search glass opens the command palette (`PhoneBarHooks` in `AuburnShell.tsx`; the palette sets `data-ash-search-pass` while it presses Sanity's own search). Sanity draws all popovers and dialogs in one `[data-portal]`: never hide that element. Not checkable in the harness: a real signed-in drawer with live counts, saving and publishing, Live preview, image uploads.

## The palette's preview and the open document (2026-12-19)

From 860px the command palette has a pane beside the list: a picture of the highlighted page, or its icon, with Open and Copy link. Shift and Enter copies the link from the keyboard. With a document open, "Open now" leads the list: Publish (only when Sanity's own Publish can be pressed; it presses that button, so every check still runs), Copy its link and See it on the website.

The harness sends a placeholder token (starter card 241), which real Sanity refuses. To read live content in the bench from a Playwright script, drop the `authorization` header from `sanity.io` requests.

## The Site Guide here

The guide's screens are the starter's (`src/sanity/kit/guide/`, `kit/GuideTool.tsx`, `kit/HelpPanel.tsx`, all PORTABLE: change them there). This Studio's own part:

- `src/sanity/components/GuideView.tsx` draws one page inside Auburn's frame and passes a heading on, so a link can land on `guide:inbox#Prayer requests`.
- `CommandPalette.tsx` lists guide pages once you type (`Guides`, five at most, `src/lib/studio-palette.ts`). `AuburnShell.tsx` hands it the guides from the kit's options.
- The words are one file per section of the contents in `src/sanity/guides/`; `content.ts` puts them in order and says which guides go with which document type.
- `tools/studio-bench/shoot.mjs` shoots the whole Studio with no sign-in. Auburn's frame is not the shared one, so pass `--wait "[data-auburn-shell]"`. Its extra screens are in `screens.json`.
- `src/sanity/guides/glossary.ts` is this Studio's own words for the glossary (card 243); the ones every Studio shares are in `src/lib/studio-glossary.ts`.
