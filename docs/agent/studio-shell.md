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
  sub-links shown only while you are in Content, and Site Guide, "View the website" and today's date pinned at the
  foot. Sanity's tab row draws nothing (`toolMenu`, context `topbar`).
- **The top bar** (wide screens) leads with the screen's name in the display face, the date under it, and a labelled
  search box ("Search pages, sermons and more", Ctrl K or Cmd K) that presses Sanity's own search button. Sanity's
  logo, workspace button and search icon are hidden there because the rail and the box repeat them; create (+),
  Drafts, help and the account menu stay. Sanity's "What's new" announcements card is hidden everywhere.
- **Content lists and Home** (CSS on Sanity's and the kit's classes, scoped to `[data-auburn-shell][data-wide]`, so the
  kit copies are untouched): each desk column's name is in the display face, rows are 44px tall with 15px text; the
  kit's status strip is light; Home's banner is calmer and its ways in are compact "Go to" tiles. The selectors lean
  on Sanity's `data-testid`s (`studio-navbar`, `studio-search`, `pane-header`, `structure-tool-list-pane`,
  `document-list-pane`); after a Sanity upgrade, look at the Studio once to see they still match.
- **Phones**: unchanged (brick bar, wordmark, Home as before). Sanity's drawer (`toolMenu`, context `sidebar`) lists
  the same groups as the rail.
- **What to edit**: `SHELL_GROUPS` (group titles and which tool sits where), `CONTENT_LINKS` (desk list ids from
  `src/sanity/structure.ts`, with the rail's own labels: "Staff and leaders" for the People list, so it is not
  confused with the People tool), `SHELL_HIDDEN` (tools the rail never lists: `schedules`, Sanity's switched-off
  Scheduled Publishing screen). A tool no group names shows under "More". The rail lists the workspace's tools for
  the signed-in person, so the staff view's filtering carries over.
- **Checking it** without signing in: the kit harness (`/kit-harness/studio/`). Its pretend sign-in cannot open
  Sanity's phone drawer (it asks for a real session, stock menu included), so the drawer is checked signed in.
