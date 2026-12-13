# The Studio's serving rota (this site only, 2026-12-13)

Who is serving each Sunday: greeters, sound, slides, nursery, coffee, readers. Design references: the schedule grids of Deputy, 7shifts and Square. Volunteers are contacts (`studio-contacts.md`); a "Can't make it" lands in the Inbox (`studio-inbox.md`) and the bell.

Out of scope on purpose: availability calendars, swaps between volunteers, text messages, more than one person per role (a church that wants two greeters adds "Greeter 2", which keeps the grid a plain table and every cell one answer).

## Where things live

| Piece                     | File                                                                                                                                                                                    |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The screen                | `src/sanity/rota/RotaTool.tsx` (CSS `rota.css.ts`, client calls `api.ts`, plugin `index.tsx`, registered in `sanity.config.ts` before the kit)                                          |
| Pure rules                | `src/lib/church-rota.ts` (tests: `church-rota.test.ts`): `ROTA_DDL`, Sundays, `buildGrid`, `byDate`, `copyWeekPlan`, `planStudioChange`, `planRespond`, `reminderTargets`, signed links |
| D1 store, route, sending  | `src/lib/studio-rota.ts` (tests: `studio-rota.test.ts`, real SQLite with every migration): `handleRota`, `sendReminders`, `rotaDeclines`, `cronSunday`                                  |
| Studio route              | `src/pages/api/studio/rota.ts`, same guard as Contacts (same origin, then a signed-in Studio member, on every method)                                                                   |
| Public answer page        | `src/pages/api/rota/respond.ts` with `src/lib/rota-respond.ts`                                                                                                                          |
| Reminder email            | `renderRotaReminder` in `src/lib/auburn-mail.ts`; previewed at `/styleguide/emails/#rota` (`src/lib/mail-preview.ts`)                                                                   |
| Worker settings, cron run | `src/lib/rota-server.ts` (`reminderDeps`, `runScheduledReminders`), `src/auburn-worker.ts` (the Worker entry), `triggers` in `wrangler.jsonc`                                           |
| Migration                 | `migrations/0008_rota.sql` (copied from `ROTA_DDL`; the test fails if they differ)                                                                                                      |

## The data (D1 only, never the Sanity dataset)

- `rota_roles`: id, name, sort, active. Seeded with Greeter, Sound, Slides, Nursery, Coffee, Reader (fixed ids, `INSERT OR IGNORE`). Roles are renamed, moved and hidden in the tool, never deleted, so who served in a hidden role is kept.
- `rota_slots`: id, service_date (YYYY-MM-DD, a Sunday), role_id, contact_id (NULL while open), status (`open`, `asked`, `accepted`, `declined`), token_nonce, reminded_at, updated_at. `UNIQUE(service_date, role_id)`.
- Assigning someone sets Asked, a new nonce and clears reminded_at (the new person gets their own reminder; the old person's link stops working). A Studio status change keeps the nonce. Taking someone off sets the cell back to open and clears the nonce.
- Removing a contact (Contacts, "Remove this person") puts their slots back to open.

## The screen

- **Wide pane** (760px and up, a container query on the tool): four Sundays across, roles down, the role names sticky on the left. Each cell shows the person and a status dot (hollow for open, amber Asked, green Confirmed, brick Can't make it); an open or declined cell is dashed and brick-tinted. Each column says how many spots are still to fill, marks the next Sunday, and offers **Copy last week** when the Sunday before has people and this one has gaps.
- **Narrow pane**: one card per Sunday, a row per role, the same cells and the same Copy last week.
- **Assign popover** (a bottom sheet on a narrow pane): the person and their answer (Asked, Confirmed, Can't make it), **Take off the rota**, a search over Contacts (volunteers first, every word must match name or email), and **Add a new volunteer** (name and email: creates or finds the contact and tags it `volunteer`, then asks them). Escape and the Close button return focus to the cell; Tab stays inside.
- **Roles** (top right) opens a dialog: rename, move up or down, Hide or Show, add a role.
- Week arrows move four Sundays at a time; **Next Sunday** jumps back. The Inbox's "Open the rota" and a contact timeline's rota row open the tool on that week (`openRotaWith` in `src/sanity/inbox/api.ts`).
- **Reminders bar**: with a sender and `MAIL_SECRET` set, "Reminders go out Thursday before each Sunday" and **Send reminders now for <next Sunday>**; otherwise "Reminders are off" and everything else still works.

## Reminders

- **When**: a Worker cron, Thursday 14:00 UTC (9 or 10 am in Ohio), `"triggers": { "crons": ["0 14 * * THU"] }` in `wrangler.jsonc`. The coming Sunday only (`cronSunday`). Write the day as a name: Cloudflare counts weekdays from Sunday = 1, so a bare `4` is Wednesday (it ran as Wednesday until 2026-12-13).
- **How the cron is wired**: the Astro Cloudflare adapter (v14) builds from the `main` named in `wrangler.jsonc` and copies `main` and `triggers` into `dist/server/wrangler.json`, so a `scheduled` export on the entry is the supported way. The shared entry `src/worker.ts` is PORTABLE (video byte ranges, PORTS.md card 222), so Auburn's own `src/auburn-worker.ts` imports it untouched, passes `fetch` through and adds `scheduled`. Checked after a build: `dist/server/wrangler.json` carries the trigger and, under `wrangler dev --test-scheduled`, `/cdn-cgi/handler/scheduled?cron=0+14+*+*+THU&time=<ms>` runs it (wrangler 4 moved the old `/__scheduled` path; `time` is epoch milliseconds).
- **Who**: everyone on that Sunday who is Asked or Confirmed and has not had one (`reminderTargets`). Never a person who said no.
- **Never twice**: each slot is claimed with `UPDATE ... SET reminded_at = ? WHERE id = ? AND reminded_at IS NULL` before its email is sent, so the cron and "Send reminders now" at the same moment still send one each. A failed send gives the claim back.
- **The email** (the #417 look): the role, the date, the service times from Church facts for that date (`dayPlan`, so "A different Sunday" changes show), one brick button **Yes, I'll be there** and a plain link **Tell us here** for can't make it. Replies go to `MAIL_REPLY_TO`, else `CONTACT_TO`. Sent through `pickMailer` (`mail-send.ts`), the same sender as the newsletter. Logs carry counts only.
- **The links**: signed with `MAIL_SECRET` through `mail-token.ts` under the purpose `rota` (so they can never be replayed as a newsletter link), carrying the slot id and nonce, expiring at the end of the service day.

## The answer page (`/api/rota/respond/`)

No sign-in. GET shows the volunteer's own first name, role and date with two buttons and changes nothing (a mail scanner that opens the link answers for nobody). The buttons POST the same link. An expired link, a forged one, or one for a slot that has since been given to someone else shows "This link no longer works" (410). The page never shows anyone else on the rota. A volunteer may change their answer until the link expires.

A "Can't make it" clears the Inbox's status for that slot so it arrives as **New**, under the Inbox kind **Rota** (one item per declined slot for a Sunday still to come; Reply by email and Open the rota), and as a bell row "Ann can't make it (Greeter)" (`studio-notifications.ts`, read from `/api/studio/rota/?declines=1`). Once someone else is put on the slot, the item leaves the Inbox.

## Access

Everyone signed in to the Studio sees the Rota (`staffTools` in `kit.config.ts`), like the Inbox and Contacts.

## Setting it up and testing safely

`OPERATIONS.md`, "Serving rota": the remote migration (Nathan runs it), and how to try the cron and the answer page on local D1 without sending real email.
