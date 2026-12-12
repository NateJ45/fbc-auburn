# Studio Home cards: Messages and RSVPs

Auburn-only cards in the status rail on Studio Home (under "Is it live?", above the Fix-it list). They use the kit's `homeRail` hook (card 202) set in `src/sanity/kit.config.ts`, and live in `src/sanity/home/`. Nothing here is PORTABLE.

## Messages (`MessagesCard.tsx`)

- Reads `/api/studio/messages/` through `studioApi`, the same list the Messages tool uses.
- Keeps messages whose status is New, newest first, and shows three with the form name and "5 hours ago". The count of New sits above them, with "N more in the inbox" when there are extras.
- "Open the inbox" goes to the `messages` tool. Rows go there too.
- Calm states: loading, "Nothing new" (all clear), "Forms are not set up yet" (503 or `configured: false`), and "could not load just now" for any other failure.

## RSVPs (`RsvpsCard.tsx`)

- Uses `useRsvpOverview()`, `isUpcoming()` and `countWords()` from `src/sanity/mail/rsvpData.ts`, so the numbers match the RSVPs tool ("3 coming of 40, 2 waiting").
- Shows the next three upcoming events. Each row opens the document holding the sign-up block; "See all replies" opens the `rsvps` tool.
- Calm states: loading, no sign-ups at all, nothing coming up, and "could not load".

## Who sees them

Each card checks `useWorkspace().tools` for its tool (`messages`, `rsvps`) and renders nothing without it, so Helpers who lack those tools see no empty card. The link to the tool sits at the foot of the card, not beside the title, so the title never collides with it on a 320px phone.

## Changing them

The kit draws the rail in `homeRail` order. Add another card by writing a component in `src/sanity/home/` and listing it there. Use `Panel` and `Quiet` from `kit/HomeCards.tsx` and `ArtRow`, `KitAction` from `kit/ui` so it matches the others. Personal data stays in D1; nothing is written to Sanity.
