# Auburn's Studio frame: the sidebar and the light top bar (this site only, 2026-12-12)

Auburn's own, NOT a starter copy (so it lives here, not in the shared `studio-kit.md`):
`src/sanity/shell/AuburnShell.tsx` and `shell.css.ts`. It takes the structure of the Crestview media hub (a dark rail of
grouped links on the left, a quiet top bar, Home as a dashboard) and draws it in Auburn's brick. Registered LAST in
`sanity.config.ts` (`auburnShell({ light, chrome })`), with the root navbar `makeShellNavbar(studioTheme)`.

- **Wide screens** (Sanity's own rule for its tool tabs, `useMediaIndex() >= 3`, about 900px and up): the rail (the
  wordmark, the tools in groups, Content's desk lists as sub-links, today's date at the foot) sits left in the chrome
  theme; Sanity's tab row draws nothing (`toolMenu`, context `topbar`); the top bar and the kit's status strip are
  drawn light; Home's banner is calmer and its ways in are compact "Go to" tiles (CSS on the kit's classes, scoped to
  `[data-auburn-shell][data-wide]`, so the kit copies are untouched).
- **Phones**: unchanged (brick bar, wordmark, Home as before). Sanity's drawer (`toolMenu`, context `sidebar`) lists
  the same groups as the rail.
- **What to edit**: `SHELL_GROUPS` (group titles and which tool sits where), `CONTENT_LINKS` (desk list ids from
  `src/sanity/structure.ts`, with the rail's own labels: "Staff and leaders" for the People list, so it is not
  confused with the People tool), `SHELL_HIDDEN` (tools the rail never lists: `schedules`, Sanity's switched-off
  Scheduled Publishing screen). A tool no group names shows under "More". The rail lists the workspace's tools for
  the signed-in person, so the staff view's filtering carries over.
- **Checking it** without signing in: the kit harness (`/kit-harness/studio/`). Its pretend sign-in cannot open
  Sanity's phone drawer (it asks for a real session, stock menu included), so the drawer is checked signed in.
