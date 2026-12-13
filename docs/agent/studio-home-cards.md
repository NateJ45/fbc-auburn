# Studio Home cards: Getting the website ready, At a glance, Waiting to publish

Auburn-only cards in the status rail on Studio Home (under "Is it live?", above the Fix-it list). They use the kit's `homeRail` hook (card 202) set in `src/sanity/kit.config.ts`, and live in `src/sanity/home/`. Nothing here is PORTABLE.

## Getting the website ready (`LaunchCard.tsx`, rules in `src/lib/studio-launch.ts`)

- First card in `homeRail`. A heading, a bar with "N of M done", the next three open items ("Show all N open" reveals the rest), and the done ones folded under "Show done (N)". Rows are tight (the sentence clamps to two lines, and the button sits inline to the right once the card is 520px wide; CSS `.ui-launch` in `shell/shell.css.ts`). Each row says in one plain sentence what is missing and has a button that opens the right document and field (`StudioTarget`, so a field opens its own part).
- One read (`LAUNCH_QUERY`: every published content document, the Checkup's filter minus drafts), then pure rules, unit tests in `studio-launch.test.ts`. Nothing is stored: every item is derived from the data each time, so fixing the thing turns the item done by itself.
- The 12 items (from docs/PENDING.md "Launch gate" and docs/agent/church-data.md): address, service times, phone, email and founding year each confirmed (the `confirmed` flags on Site settings; a value that is empty is open even if its flag is ticked); no `[Jacob: ...]` or `[Placeholder: ...]` text left in any document (`PLACEHOLDER_PATTERN`, opens the first one); every leader has a photo; every page that shows in search has a Google description (`seoDescription`; `hideFromSearch` pages are skipped); YouTube channel id set (UC plus 22 characters); online giving link set (https); a real sermon published (the example sermon, which carries a `[Jacob:` note, does not count); a bulletin published.
- To add or drop an item, edit `launchItems()` and its test; keep the list between 8 and 14, and only things that gate launch.
- The card hides itself once every item is done (launch done), and for people without the Content (`structure`) tool. A failed read shows one calm line.

## At a glance (`GlanceCard.tsx`)

One compact card that replaced the separate Messages, RSVPs and Due for a refresh cards (2026-12-12; the rail was twice as tall as the main column). Three rows, each an icon, a name, a count or "None" and an open link: New messages ("Open inbox"), RSVPs ("See replies") and Due for a refresh ("Open content"). A row with something in it is a button that opens a short list (three at most, the same rows the old cards showed); a row with nothing stays one quiet line.

- Messages reads `/api/studio/messages/` through `studioApi` and keeps status New, newest first. Calm lines: "Forms are not set up yet" (503 or `configured: false`) and "Could not load just now".
- RSVPs uses `useRsvpOverview()`, `isUpcoming()` and `countWords()` from `src/sanity/mail/rsvpData.ts` (the numbers match the RSVPs tool). Calm lines: "No sign-ups yet", "None coming up".
- Due for a refresh uses `useQueue`, `STALE_QUERY` and `staleItems()` (`src/lib/studio-stale.ts`; the rules: published pages untouched for six months with no draft waiting, notices and popups still on after their "Hide after" date, a newest sermon over three months old; events and series left out on purpose; Eastern time).
- Permission gating is per row: Messages needs the `messages` tool, RSVPs the `rsvps` tool, Due for a refresh the Content (`structure`) tool. The card renders nothing when a person has none of them.

## Waiting to publish (`DraftsCard.tsx`)

- One GROQ read of every draft (ids under `drafts.**`), leaving out system records, release versions and kit bookkeeping (the same filter idea as the sidebar's Content badge in `shell/shellData.ts`), newest first.
- A row shows the name (singletons by their type title), the type title, "changed 2 hours ago" (`timeAgo`) and a tag: "New" when the document was never published, "Changes" when a published copy exists. Rows open the document. Five show, then "Show all N" expands the rest; the count sits in the card title.
- Calm states: loading, "Nothing waiting", "could not load".

## Refreshing

The cards read once when they appear, again when the browser tab regains focus, and a few seconds after a Publish (`PUBLISHED_EVENT`), through `useQueue.ts`. They need the Content (`structure`) tool (the At a glance rows their own tools) and render nothing without it.

## Who sees them

Each card (and each At a glance row) checks `useWorkspace().tools` for its tool and renders nothing without it, so Helpers who lack those tools see no empty card. The link to the tool sits at the foot of the card, not beside the title, so the title never collides with it on a 320px phone.

## Changing them

The kit draws the rail in `homeRail` order. Add another card by writing a component in `src/sanity/home/` and listing it there. Use `Panel` and `Quiet` from `kit/HomeCards.tsx` and `ArtRow`, `KitAction` from `kit/ui` so it matches the others. Personal data stays in D1; nothing is written to Sanity.

## Layout on wide panes

`shell/shell.css.ts` (Auburn's overrides; the kit's own CSS is PORTABLE) changes the dashboard grid by container width, measured on `.ui-dash-wrap`: from 1400px the rail is two CSS columns (`columns:2`, cards `break-inside:avoid`) and no longer sticky (it is taller than the screen), the dashboard's max-width goes from 1760px to 2240px, and the main column stays single; from 1800px the rail column widens to 700 to 820px and the main column returns to two. Below 1400px nothing changes. The rail cannot get shorter than its tallest kit card (Fix-it list, Sunday checklist, about 900px each), so on a short main column the ratio stays above 1.
