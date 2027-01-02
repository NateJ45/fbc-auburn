# The porch modals (2026-12-13)

Four things open in a window over the page instead of a new page, and a small label follows a
desktop mouse over anything that opens one. All of it is in the "Letters from the porch" look:
cream paper, brown ink, one brick.

| What                   | Opens from                                                                                                                         | The window                                                                                                                                                        | Reference (Details)                                                               |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| A sermon (watch room)  | The Sermons panel and shelf (`WatchCinemaBlock.astro`, `SermonShelfBlock.astro`) and sermon lists (`SermonRow.astro`)              | A dark stage with the YouTube player, or the sermon's cover over its recording's controls, the paper panel beside it (stacked on a phone) with a link to the page | Mario Roudil: the info panel slides in from the right while the video steps aside |
| An event (quick panel) | The events list (`EventsBlock.astro`), the Events page noticeboard (`NoticeboardBlock.astro`) and This week (`ThisWeekList.astro`) | When, time, where, what it is, Sign up (the page's form or the outside link), "Add this event" and "See the full event page"; a sheet on a phone                  | OH Architecture: a drawer wiping in from the right edge, lines rising             |
| A person (their story) | People cards (`PersonCard.astro`)                                                                                                  | The photo large (or initials), the role, the name, "Their story", email or place when shown                                                                       | dhk Architects: portrait left, biography right, fading in together                |
| A photo                | Galleries and photo blocks (the starter's PORTABLE `Lightbox.astro`, not changed here)                                             | The viewer, restyled to cream paper with brown controls and the count at the bottom right; a step reveals from its side                                           | Tengile MalaMala: a gallery whose photo sweeps in from the side it came from      |
| The cursor label       | Anything with `data-cursor-label`, and every gallery photo                                                                         | A small round brown label ("Play", "Open", "Read", "View", "Previous", "Next") trailing beside the pointer                                                        | Studio Namma: a follower that becomes a tilted badge over a link                  |

## Files

- `src/scripts/porch-modal.ts`: the runtime (one shared `<dialog>`, history, scroll lock, the photo
  viewer's extras, the cursor label).
- `src/lib/porch-modal.ts` and its test: the decisions (`personOpensModal`, `storyParagraphs`,
  `modalHash`, `stepDirection`, `followStep`, `trapIndex`).
- `src/components/porch/`: `SermonWatch.astro`, `EventPanel.astro`, `PersonStory.astro` (the
  windows' contents, each in a `<template>`), and `PorchModals.astro` (loads the script and
  `src/styles/porch-modal.css` once per page).
- `src/pages/styleguide/modals.astro`: every modal with fixed data. `tests/porch-modals.spec.ts`
  drives it.

## How an opener works

The opener is a real link first: the sermon's page, the event's page, the photo file. With script,
a plain click on `[data-porch-open="<template id>"]` clones that `<template>` into the shared
dialog instead. A click with a modifier key (new tab) is left to the browser. A person card has no
page of its own, so its opener is a button, hidden until the script runs.

Rules the runtime keeps for every window:

- Native `<dialog>` opened with `showModal()`; Tab and Shift+Tab stay inside and reach every link,
  button and form field; the close button (44px) takes focus; closing gives focus back to the opener.
- Escape, the close button or a click on the dimmed surround closes it.
- The page behind does not scroll and does not move sideways (`html.porch-locked`, plus
  `scrollbar-gutter: stable` when the page has a scrollbar).
- The dialog is labelled by the window's title (`[data-porch-title]`).
- The address gains `?open=watch-…`, `?open=event-…`, `?open=person-…` or `?open=photo`, so Back closes the window.
  Closing it any other way steps that entry back off. These history steps are kept from Astro's
  page router (an inline guard in `BaseLayout.astro`, registered before the router, stops them and hands them on as `porch:popstate`), which would otherwise fetch and
  swap the whole page on a Back off an address it did not write. A query, not a #fragment: a Back from a fragment to none makes the browser scroll to the top and drop focus.
- Closing empties the window, so a playing sermon stops.
- Reduced motion: no entrance or exit animation (every animation is inside
  `prefers-reduced-motion: no-preference`), and no cursor label.

- A window that holds a form (the contact panel, 2026-12-14) is wired after the clone: `porch-modal.ts` fires `porch:modal-ready` and `church-form.ts` runs `wireForms` again (a form already wired is skipped).

## Who opens what

- **Sermons:** only a sermon that `playsInPlace()` (`src/lib/sermons.ts`): a YouTube video or an
  audio file. A Facebook, TikTok or other link opens there, so that sermon's link goes to its page.
  A recording's controls (`SermonListen.astro`) start when `src/scripts/sermon-listen.ts` loads, and
  `porch-modal.ts` fetches it only when the window that opened holds one.
- **Events:** only a row with its own event page. A row without one keeps "Ask about it". The
  sign-up comes from the event's Sign-up setting: `signup` and `signupUrl` are now in
  `EVENTS_QUERY`, and `CalendarEvent.signup` is `{ kind: 'form', url: '/events/<slug>/#signup' }`
  or `{ kind: 'link', url }`.
- **Contact panel** (`contactPanelSection`): a button, always a real link to `/contact/` first; its window is the quick panel's drawer (`data-kind="event"`) holding a church form (`ContactPanelForm.astro`).
- **People:** a card opens only when the person has "Their story" or a photo
  (`personOpensModal`). Anyone else's card is exactly as before. Leadership opens no window since
  2027-01-02: the rest of a long note, and the story, open under that person's line (a native
  `<details>` in `LeaderLetterBlock.astro`).

## Their story (Studio)

People > a person > **Their story (optional)** (`story`): portable text, plain paragraphs only (no
headings, lists, links or bold). It is projected in `PERSON_FIELDS` (`src/lib/collection-arms.ts`)
as blocks with their text only. No new dropdown, so nothing is added to `NON_STEGA_FIELDS`.

## The photo viewer

The viewer is the starter's PORTABLE copy and is not edited here. `porch-modal.css` restyles it
(`dialog.lightbox …`, with `!important` on the room colour, which beats the viewer's own dark
fade, a Web Animation), and the runtime watches it: a MutationObserver on its `open` attribute
writes `?open=photo` and locks scroll, and on its "3 of 8" counter adds `is-step-next` or
`is-step-prev`. On a desktop mouse a click on the left or right half of the photo presses the
viewer's own Previous or Next button.

## The cursor label

Only for a fine pointer that can hover, and not under reduced motion. It is a `div.porch-cursor`
(aria-hidden, `pointer-events: none`) placed 18px right of and below the pointer, closing 30% of the
distance each frame. It never sets `cursor: none`, so the system cursor stays. Inside an open
dialog it moves into the dialog (the top layer) and only labels the viewer's photo halves.
