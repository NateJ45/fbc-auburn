# Studio Home: the calm Home (this site only, 2026-12-12)

Auburn draws its own Home, not the kit's. `src/sanity/home/AuburnHome.tsx` (CSS in `home.css.ts`) is swapped in for the kit's `HomeTool` component by `auburnShell` (`src/sanity/shell/AuburnShell.tsx`, its `tools` reducer keeps the kit's Home tool name, title, icon and place and replaces only the component; `sanity.config.ts` passes `kit: kitConfig`). The kit's `HomeTool.tsx` and `HomeCards.tsx` are PORTABLE starter copies and stay untouched; `kitConfig.homeRail` is no longer set. Nothing here is PORTABLE.

Modelled on the homes in Mintlify and Plane: one greeting, one "Your website" card, four quick actions, one "Needs you" list, then two short lists and a stats strip. Before (2026-12-12 morning) Home had a banner, seven tiles and twelve cards; at 1440 it was 2307px tall and at 1920 2021px. Now it is five cards and four tiles, 861px at 1440 and one screen (no scroll) at 1920 and 2560 in the harness.

## What is on it

- **Greeting**: "Good evening, Nathan", the date and "Nothing is public until you press Publish." No banner.
- **Quick actions** (four): Add Sunday's sermon (create intent), Quick update (tool), Add a page or event (two chips: the Pages list, where + offers the ready-made pages, and a new event), This Sunday (tool). Each hides when the person lacks the tool or the type. Everything else is in the sidebar, the top bar's New menu and Ctrl K.
- **Your website**: a live thumbnail of `/` (an iframe drawn at 1440 by 900 and scaled to the card; `sandbox="allow-same-origin"` with no scripts, so the visitor counter never runs and nothing animates; pointer events off, the picture is a link to the site). It shows once the frame's HTML is parsed, not after every image, with a skeleton holding the space. Then the Live / Updating / Taking a while / Update failed pill (`liveStatus`, `deployProblem` from `useLiveData`, the same data as the navbar line), "Updated 6 minutes ago" from `/build-info.json`, **View the website**, and **Getting ready to launch**: a bar with "N of M done" and a disclosure listing the open items, each with its button (`launchItems()` in `src/lib/studio-launch.ts`, unit tested; the 12 items are listed there). The launch part disappears once all are done, and for people without Content. A failed deploy turns the card's alert edge on and offers Try again.
- **Needs you**: one list from five sources, merged and ordered by `mergeNeeds()` in `src/lib/studio-needs.ts` (tested in `studio-needs.test.ts`). Tiers, most urgent first, newest first inside a tier: Checkup findings marked Needs doing; open requests and new form messages; changes saved but not published (a draft set to publish by itself is left to Coming up); Worth a look findings, then pages, notices and the sermon list due for a refresh (`staleItems()` in `src/lib/studio-stale.ts`, oldest first); upcoming events with sign-ups (soonest first). Each row has its pill (`NeedPill` in `src/sanity/ui/status.tsx`: Needs a fix, Request, New message, Changes, Draft, Worth a look, Sign-ups), the name, one line on what is wanted with "2 hours ago", and a button that opens the right place. Six show, then "Show all N". The card waits for every source (at most six seconds, then shows what has arrived with "Still checking a few things...") so it never reshuffles under the reader. Its colour edge and icon appear only when a fix, a request or a message is waiting.
- **Coming up**: drafts set to publish by themselves, soonest first, four at most, each with a date chip and a Scheduled pill, and a Calendar link. It reads the same drafts query as Needs you (`DRAFTS_QUERY`, one read for both).
- **Recent edits**: the last five documents changed with a Live, Changes or Draft pill (`useRecentDocsState` in `shell/shellData.ts`, the same live-updating read the sidebar uses).
- **Stats strip**: visits this week against the week before and the most-read page (`/api/studio/visitors/`), clicks from Google over four weeks and the average place (`/api/studio/search/`), and "The full report" when the Report tool is on. One calm line when neither is set up.
- **Foot**: Site Guide, Email Nathan, Show me around, How this screen works, What's new, and the staff view switch (the same as the kit's Home foot).

## Who sees what

Every source checks `useWorkspace().tools`: messages need the Messages tool, requests the Requests tool, sign-ups the RSVPs tool, and drafts, refresh items, launch, Coming up and Recent edits need Content (`structure`). A Helper without them sees fewer rows, never an empty card that cannot load. Personal data stays in D1; nothing is written to Sanity.

## Layout

Container queries on `.ahm` (the pane, not the window): under 760px one column (greeting, the four quick actions as thumb-sized rows, Needs you, Your website, Coming up, Recent edits, stats; a need's pill and button share a line and its words go full width under them); 760 to 1439px two columns (Your website and stats, then Needs you, Coming up and Recent edits); 1440px and up three columns, at most 2200px wide. Every card reserves its height with one skeleton while it loads.

## Tour anchors

Kept so `src/sanity/studio-tours.ts` still finds its stops: `home-banner` the greeting, `home-quick-actions` the four tiles, `home-this-week` the This Sunday tile, `home-is-it-live` the Your website card, `home-fix-it` the Needs you card, `home-pick-up` the Needs you list (present when it has rows), `home-coming-up` Coming up, `home-recent` Recent edits, `home-visitors` the stats strip, `home-help` the foot, `home-ask` the Email link in the foot. Gone: `home-pages` and `home-videos` (no Your pages or videos card on Home any more).

## Changing it

The words and the four quick actions are safe to edit in `AuburnHome.tsx`. A new kind of "Needs you" row goes into `mergeNeeds()` with a test first, then a source hook in `NeedsCard`. Keep new cards quiet: the shared `Card` frame in `AuburnHome.tsx`, `alert` only when something is waiting.
