# Requests (to-dos and "Ask to publish")

> Since 2026-12-13 the Requests screen is a doorway: requests are listed, assigned and closed in the Inbox under "Team requests" (`docs/agent/studio-inbox.md`). Creating them ("Leave a to-do", "Ask to publish") is unchanged.

Sanity's Comments, Tasks and approval features are paid. On the Free plan the Studio has its own small version, built here.
Added 2026-12-12.

## What editors get

- **Leave a to-do** in the menu of every content document: a note, and optionally a person. It lands in Requests.
- **Ask to publish** replaces **Publish** for anyone in the staff view (Helpers, and accounts marked "Simple view"). It
  makes a publish request with an optional note. Administrators in the full view keep Publish.
- **Requests** tool (`requests`): tabs Open and Done, an "Assigned to me" switch. Each row opens the page, shows the
  note, who asked, when, and who it is for. Buttons: **Done**; on publish requests **Open to publish** (opens the page; the administrator uses the normal Publish button there) and **Decline** with a note. A publish request closes itself as done, with the note "Published", when the tool loads or refreshes and the page has been published since the request with no newer draft (the name shown is whoever was looking).
- `useOpenRequestCount()` (`src/sanity/requests/count.ts`) returns the number of open requests, or `null` when it
  cannot be known. The shell uses it for a sidebar badge.

## It is a guide rail, not a lock

On the Free plan Sanity has only Administrator and Viewer, so a Helper is an Administrator with the simple view, and
Sanity itself would let them publish. "Ask to publish" removes the Publish button from the simple view, no more. An
administrator can switch to the full Studio for a tab (`docs/agent/studio-kit.md`, "The staff view"). On a paid plan,
give Helpers Sanity's Editor role and the lock becomes real.

Publishing always happens through the normal Publish button, so the slug-redirect step and any other publish-time work still run.

## Where it lives

- **D1, never Sanity.** Table `studio_requests` in the forms database (`CONTACT_DB`), `migrations/0006_requests.sql`.
  The dataset is public, and names and notes are people's own words.
- **Route** `src/pages/api/studio/requests.ts`, guarded like Messages: same origin, then a Sanity session
  (`src/lib/studio-auth.ts`), on every method. The asker's id and name come from the verified session, never the body.
  `GET` lists open and recent closed requests; `GET ?count=1` counts the open ones; `POST` creates; `POST {id, status}`
  closes (done or declined) and answers 409 if it was already closed. No binding or no table is 503
  `{ configured: false }`, and the tool shows "Requests are not set up yet".
- **Rules** (validation, shaping, the handler) in `src/lib/studio-requests.ts`, tested in `studio-requests.test.ts`
  (also checks the migration matches `REQUESTS_DDL`).
- **Studio** in `src/sanity/requests/`: `RequestDialog.tsx` (the two actions), `RequestsTool.tsx`, `count.ts`, `api.ts`,
  `index.tsx` (the plugin, registered before the kit in `sanity.config.ts`; `requests` is in `staffTools` and
  `toolOrder` in `kit.config.ts`).
- **Who can be assigned**: project members (not viewers), by project user id, from Sanity's Access API with the same
  `SANITY_MEMBERS_TOKEN` People uses. Names only, never emails. Without the key the list is empty and to-dos go to
  "anyone".

## Turning it on

`npx wrangler d1 migrations apply fbc-auburn-contact --remote` (OPERATIONS.md, Studio plan section). Migrations are not
applied by the deploy.
