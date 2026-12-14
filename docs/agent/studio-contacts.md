# The Studio's Contacts (this site only, 2026-12-13)

A light church CRM, decided by Nathan on 2026-12-13: one card per person who has reached the church through the website, keyed by email. Named Contacts because "People" is the Studio's logins. The items themselves are in the Inbox (`studio-inbox.md`).

Out of scope on purpose: giving history, a member directory, member logins, bulk email.

## Where things live

| Piece                      | File                                                                                                                                                                                                               |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| The screen                 | `src/sanity/inbox/ContactsTool.tsx` (CSS `inbox.css.ts`)                                                                                                                                                           |
| Pure rules                 | `src/lib/church-contacts.ts` (tests: `church-contacts.test.ts`): `CONTACTS_DDL`, `normalizeEmail`, `upsertPlan`, stages and tags, `buildTimeline`, `filterContacts`, `planBackfill`, `backfillSql`, `removalWords` |
| D1 store and route handler | `src/lib/studio-contacts.ts` (tests in `studio-inbox.test.ts`): `upsertContact`, `linkUnlinked`, `listContacts`, `readContact`, `patchContact`, `removeContact`, `handleContacts`                                  |
| Route                      | `src/pages/api/studio/contacts.ts`, same guard as `requests.ts` (same origin, then a signed-in Studio member, on every method)                                                                                     |
| Migration                  | `migrations/0007_contacts.sql` (copied from `CONTACTS_DDL`; the test fails if they differ)                                                                                                                         |
| Backfill                   | `scripts/contacts-backfill.mjs` (dry by default)                                                                                                                                                                   |

## The data

`contacts`: id, email (unique, trimmed and lowercased), name, phone, stage (`new`, `contacted`, `visited`, `connected`), tags (a JSON list: visitor, member, volunteer or anything typed, lowercase, at most 12), notes, assignee (Sanity project user id and name), created and updated times. `contact_id` was added to `contact_submissions`, `form_submissions`, `rsvps` and `subscribers`. **D1 only, never the Sanity dataset** (it is public).

## How rows get linked

- **`/api/form/`** (Auburn's own) upserts the contact right after storing a non-prayer reply with an email.
- **`/api/contact/`, `/api/rsvp/` and the newsletter confirm** are PORTABLE starter files, so they do not call `upsertContact`. Instead the Inbox and Contacts routes run `linkUnlinked` (at most 100 rows per table, idempotent) on every read, so a new message has its card by the time anyone looks.
- **Never linked**: prayer or private forms (named or anonymous), rows with no usable email, newsletter sign-ups still pending confirmation.
- An upsert only fills a missing name or phone. Stage, tags, notes and a name the team corrected are never overwritten by a form.

## The screen

- **Stat grid** (2026-12-14): under the heading, three figures on ink rules, then one sentence of what to do next: **New this month** (cards made since the first, church clock), **Waiting for a reply** (cards still at New) and **Followed up** (this month's new cards that moved past New); "2 people are waiting for a reply." or "Nobody is waiting for a reply." Counts that prompt action only, no totals or charts. Rules in `src/lib/church-contact-stats.ts` (tested); CSS `.aib-stats` in `inbox.css.ts`.
- Wide pane: the list (search on every word across name, email, phone and tags; stage chips with counts; tag chips) beside the open card. Phone: list, then the card with "Back to contacts". The line "Everyone you add to the Studio can see contacts and prayer requests." sits over the list (`ACCESS_LINE`); the People screen's lead says the same (`kitConfig.people.lead`).
- The card: stage buttons, tag chips plus "Add a tag", name, phone, Following up (assignee), notes (Save details), "Email" (`mailto:`), and a **timeline** of messages, forms, RSVPs and newsletter joins and leaves, and serving rota spots (job, service, date and answer, since 2026-12-13), newest first. A rota row opens the Rota on that week; removing a person puts their rota spots back to "Needs someone" and deletes their rota skills, away dates and pause (`docs/agent/studio-rota.md`). A volunteer added from the Rota with no email has a placeholder address on the reserved `.invalid` domain; the list and the card show "No email" and the card has no Email button (`isPlaceholderEmail` in `church-contacts.ts`). A message, form or RSVP row opens that item in the Inbox.
- **Remove this person** opens a dialog that names what goes (`removalWords`: "their contact card, 2 messages, 1 RSVP and their newsletter subscription") and that it cannot be undone. It deletes the contact, every linked row, their Inbox notes, their old message statuses and newsletter delivery rows. The log line carries counts only, never a name or an email. Prayer requests are never linked, so none are touched.

## Access

Everyone signed in to the Studio sees Contacts and prayer requests, Helpers included (`staffTools` in `kit.config.ts`; Nathan, 2026-12-13: no extra roles).
