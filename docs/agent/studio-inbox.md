# The Studio's Inbox (this site only, 2026-12-13)

One screen for everything that needs a person: contact-form messages, form replies, prayer requests, RSVPs and the team's own requests (to-dos and "Ask to publish"). It replaced the separate Messages, RSVPs and Requests entries in the sidebar. Design references: the Plain, HubSpot and Front inboxes. Contacts, the people behind the items, are in `studio-contacts.md`.

## Where things live

| Piece                                  | File                                                                                                               |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| The screen                             | `src/sanity/inbox/InboxTool.tsx` (CSS `inbox.css.ts`, shared with Contacts)                                        |
| Plugin, doorways for the old tools     | `src/sanity/inbox/index.tsx` (`auburnInbox`, registered in `sanity.config.ts` after `ncsRequests`, before the kit) |
| Client calls, hand-offs, sidebar count | `src/sanity/inbox/api.ts`                                                                                          |
| Rules, D1 store, route handler         | `src/lib/studio-inbox.ts` (tests: `studio-inbox.test.ts`, real SQLite with every migration)                        |
| Route                                  | `src/pages/api/studio/inbox.ts` (`GET`, `GET ?count=1`, `POST`)                                                    |
| Table                                  | `inbox_state` in `migrations/0007_contacts.sql`                                                                    |

## What it does

- **Three panes on a wide pane** (900px and up, a container query on the tool, not the window): views and kinds on the left (New, Mine, Done, All; then Everything, Messages, Prayer requests, RSVPs, Forms, Team requests, Rota, each with its New count), the list in the middle, the open item on the right. **One column on a phone**: the views become chips over the list, and an open item replaces the list with a "Back to the list" button.
- **Each item**: status (New, In progress, Done), **Assigned to** (the Studio's editors, from `src/lib/studio-assignees.ts`, the same members key as People; without it the list offers only "me"), a **private note**, **Reply by email** (a `mailto:` with "Re: subject" and their words quoted, built by `replyMailto`; the server never sends), **Contact card** (opens Contacts on that person) and, for a team request, **Open the page**.
- **Keyboard**: `j` and `k` move down and up (opening the item), `e` marks the open item Done, `Escape` goes back and returns focus to the row. Never while typing in a box or with a dialog open. The hint under the views ("j k move, e done, Esc back") keeps each pair on one line (`.aib-key` is nowrap), so it breaks between hints, never inside one.
- **Reply by email** also moves a New item to In progress and a New contact to Contacted (`stageAfterReply`).
- **RSVPs**: picking the RSVPs kind shows each event's count with a **Spreadsheet** link (the existing `/api/studio/rsvps/?event=...&format=csv`, fetched with the session token).

## Round 2 (2026-12-13): time headings, row actions, Undo

- **Time headings**: the list sits under Today, Last 7 days, Earlier this month and Older (calendar days in church time, `groupByTime` in `src/lib/studio-time-groups.ts`, tested; the bell uses the same headings). The headings stick to the top of the list while it scrolls. `j` and `k` still walk the whole list in order.
- **Row actions**: hovering a row, or tabbing from it, shows **Reply** (the same `mailto:` as the open item, and the same move to In progress) and **Done**, each with its words and a 44px target. A touch screen has no hover, so there the open item carries them as before. No new actions: only what the open item already offers.
- **Undo**: Mark done (the row's Done, the open item's Mark done or Status Done, and `e`) takes the item out of the list at once and shows "Marked done: <title>" with **Undo** for five seconds (paused while the pointer or keyboard is on it). The write waits until the toast goes, so Undo puts back exactly what was there, reopening it if it was open, and focus returns to its row; nothing in `studio_requests` or `message_status` ever moved. Leaving the Inbox, hiding the tab or a second Mark done saves the waiting one at once. A failed save brings the item back and says so in the toast.
- **Empty**: New and Mine with nothing in them say "Nothing waiting" with the plain line under it; no jokes, no confetti.

## Rota (2026-12-13)

A volunteer's "Can't make it" on the serving rota is one Inbox item of the kind **Rota** (source `rota`, key `rota:<slot id>`), for Sundays still to come only. It arrives as New (the answer clears its status), offers Reply by email and **Open the rota** on that week, and leaves the Inbox once someone else is put on the spot. Read from `rota_slots` by `readInbox`; `docs/agent/studio-rota.md`.

## Statuses, and staying in step with the older tables

- Status, assignee and note live in `inbox_state (source, item_id)`. With no row yet, a contact or form message takes its status from the old `message_status` (replied or spam is Done, needs a person is In progress); RSVPs start New; a team request is Done when `studio_requests.status` is not `open`.
- Setting a contact or form message's status also writes `message_status` (Done as `replied`), so Home's new-message card agrees.
- Done on a team request closes it in `studio_requests` (with the signed-in person's name); moving it back reopens it; assigning it writes `assigned_to_*`, so "Ask to publish" and the Requests count agree.

## Prayer requests

The SQL reads NULL for a prayer or private form's name, email, answers and contact link, so the Studio never holds them. A prayer item says only that one arrived, when, and whether the email went out, has no Reply by email, and never links to a contact. Everyone signed in to the Studio sees that it arrived (Nathan, 2026-12-13: no extra roles).

## The old addresses

`messages`, `rsvps` and `requests` stay registered (so a saved link, a guide link, a Home card or the bell's "has this tool" check still works) but their screens are doorways: they store the kind (Messages, RSVPs, Team requests) for the Inbox through `sessionStorage` and move to `/studio/inbox`. `SHELL_HIDDEN` keeps them out of the sidebar and the command palette. The bell's message, request and RSVP rows open the Inbox on the matching kind (`inboxKind` in `src/lib/studio-notifications.ts`).

The PORTABLE Messages tool (`src/sanity/workflow/MessagesTool.tsx`), RSVPs tool (`src/sanity/mail/RsvpTool.tsx`) and their routes are untouched; the Requests tool component still exists and is simply no longer shown.

## Not set up

Before migration 0007 is applied, the route answers 503 `{ configured: false }` and the screen says "This is not switched on for the website yet". Migration and backfill steps: `OPERATIONS.md`, "Inbox and Contacts".
