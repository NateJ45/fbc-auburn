-- The Studio's Inbox and Contacts (FBC Auburn, 2026-12-13): one contact per email,
-- the Inbox's status, assignee and private note per item, and contact_id on every
-- table a person can write to. Copied from CONTACTS_DDL in src/lib/church-contacts.ts;
-- church-contacts.test.ts fails if the two differ, so edit the DDL there first.
--
-- Apply it to the same CONTACT_DB database as 0001 to 0006 (Nathan runs this):
--   npx wrangler d1 migrations apply fbc-auburn-contact --remote
-- (locally: --local -c dist/server/wrangler.json, see wrangler.jsonc)
-- Then link the rows already there: node scripts/contacts-backfill.mjs (OPERATIONS.md).

CREATE TABLE IF NOT EXISTS contacts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  -- Lowercased and trimmed (normalizeEmail), so one person is one row.
  email TEXT NOT NULL UNIQUE,
  name TEXT,
  phone TEXT,
  stage TEXT NOT NULL DEFAULT 'new',
  -- A JSON array of short words: visitor, member, volunteer or anything typed.
  tags TEXT NOT NULL DEFAULT '[]',
  notes TEXT,
  -- The Sanity project user id and display name of the Studio person following up.
  assignee_id TEXT,
  assignee_name TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS contacts_updated_at ON contacts (updated_at DESC);

CREATE TABLE IF NOT EXISTS inbox_state (
  -- contact | form | rsvp | request, and that table's row id.
  source TEXT NOT NULL,
  item_id INTEGER NOT NULL,
  -- new | in-progress | done
  status TEXT NOT NULL,
  assignee_id TEXT,
  assignee_name TEXT,
  -- A private note for the team. Never shown on the website.
  note TEXT,
  updated_at TEXT NOT NULL,
  -- The Sanity user id of whoever changed it. Never a name or an email.
  updated_by TEXT,
  PRIMARY KEY (source, item_id)
);

ALTER TABLE contact_submissions ADD COLUMN contact_id INTEGER;
ALTER TABLE form_submissions ADD COLUMN contact_id INTEGER;
ALTER TABLE rsvps ADD COLUMN contact_id INTEGER;
ALTER TABLE subscribers ADD COLUMN contact_id INTEGER;
CREATE INDEX IF NOT EXISTS contact_submissions_contact ON contact_submissions (contact_id);
CREATE INDEX IF NOT EXISTS form_submissions_contact ON form_submissions (contact_id);
CREATE INDEX IF NOT EXISTS rsvps_contact ON rsvps (contact_id);
CREATE INDEX IF NOT EXISTS subscribers_contact ON subscribers (contact_id);
