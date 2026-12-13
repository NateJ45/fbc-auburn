# Studio Home cards: Getting the website ready, Messages, RSVPs, Waiting to publish, Due for a refresh

Auburn-only cards in the status rail on Studio Home (under "Is it live?", above the Fix-it list). They use the kit's `homeRail` hook (card 202) set in `src/sanity/kit.config.ts`, and live in `src/sanity/home/`. Nothing here is PORTABLE.

## Getting the website ready (`LaunchCard.tsx`, rules in `src/lib/studio-launch.ts`)

- First card in `homeRail`. A heading, a bar with "N of M done", the open items, and the done ones folded under "Show done (N)". Each row says in one plain sentence what is missing and has a button that opens the right document and field (`StudioTarget`, so a field opens its own part).
- One read (`LAUNCH_QUERY`: every published content document, the Checkup's filter minus drafts), then pure rules, unit tests in `studio-launch.test.ts`. Nothing is stored: every item is derived from the data each time, so fixing the thing turns the item done by itself.
- The 12 items (from docs/PENDING.md "Launch gate" and docs/agent/church-data.md): address, service times, phone, email and founding year each confirmed (the `confirmed` flags on Site settings; a value that is empty is open even if its flag is ticked); no `[Jacob: ...]` or `[Placeholder: ...]` text left in any document (`PLACEHOLDER_PATTERN`, opens the first one); every leader has a photo; every page that shows in search has a Google description (`seoDescription`; `hideFromSearch` pages are skipped); YouTube channel id set (UC plus 22 characters); online giving link set (https); a real sermon published (the example sermon, which carries a `[Jacob:` note, does not count); a bulletin published.
- To add or drop an item, edit `launchItems()` and its test; keep the list between 8 and 14, and only things that gate launch.
- The card hides itself once every item is done (launch done), and for people without the Content (`structure`) tool. A failed read shows one calm line.

## Messages (`MessagesCard.tsx`)

- Reads `/api/studio/messages/` through `studioApi`, the same list the Messages tool uses.
- Keeps messages whose status is New, newest first, and shows three with the form name and "5 hours ago". The count of New sits above them, with "N more in the inbox" when there are extras.
- "Open the inbox" goes to the `messages` tool. Rows go there too.
- Calm states: loading, "Nothing new" (all clear), "Forms are not set up yet" (503 or `configured: false`), and "could not load just now" for any other failure.

## RSVPs (`RsvpsCard.tsx`)

- Uses `useRsvpOverview()`, `isUpcoming()` and `countWords()` from `src/sanity/mail/rsvpData.ts`, so the numbers match the RSVPs tool ("3 coming of 40, 2 waiting").
- Shows the next three upcoming events. Each row opens the document holding the sign-up block; "See all replies" opens the `rsvps` tool.
- Calm states: loading, no sign-ups at all, nothing coming up, and "could not load".

## Waiting to publish (`DraftsCard.tsx`)

- One GROQ read of every draft (ids under `drafts.**`), leaving out system records, release versions and kit bookkeeping (the same filter idea as the sidebar's Content badge in `shell/shellData.ts`), newest first.
- A row shows the name (singletons by their type title), the type title, "changed 2 hours ago" (`timeAgo`) and a tag: "New" when the document was never published, "Changes" when a published copy exists. Rows open the document. Five show, then "N more" expands the rest; the count sits in the card title.
- Calm states: loading, "Nothing waiting", "could not load".

## Due for a refresh (`StaleCard.tsx`, rules in `src/lib/studio-stale.ts`)

- One read, pure rules, unit tests in `studio-stale.test.ts`. A row is due when:
  - a routed page (`page`, home, about, contact, FAQ, journal, sermons) has a published copy untouched for six months and no draft waiting ("Not updated since June");
  - an `announcement` or `popup` is published, not switched off, and past its "Hide after" date ("Ended December 1, still showing");
  - the newest sermon is over three months old ("No new sermon since September"; the row opens that sermon).
- Left out on purpose: events have no featured or pinned field and a finished event drops off the site's lists by itself; a sermon series is an archive, so an old one is normal.
- Notices list first, then pages, oldest first. Months and days are read in Eastern time. "Everything looks fresh" when nothing is due.

## Refreshing

The cards read once when they appear, again when the browser tab regains focus, and a few seconds after a Publish (`PUBLISHED_EVENT`), through `useQueue.ts`. They need the Content (`structure`) tool (Messages and RSVPs their own tools) and render nothing without it.

## Who sees them

Each card checks `useWorkspace().tools` for its tool (`messages`, `rsvps`) and renders nothing without it, so Helpers who lack those tools see no empty card. The link to the tool sits at the foot of the card, not beside the title, so the title never collides with it on a 320px phone.

## Changing them

The kit draws the rail in `homeRail` order. Add another card by writing a component in `src/sanity/home/` and listing it there. Use `Panel` and `Quiet` from `kit/HomeCards.tsx` and `ArtRow`, `KitAction` from `kit/ui` so it matches the others. Personal data stays in D1; nothing is written to Sanity.
