-- The Studio's Requests tool (FBC Auburn, 2026-12-12): to-dos left on a page and
-- "ask to publish" requests from Helpers. Copied from REQUESTS_DDL in
-- src/lib/studio-requests.ts; studio-requests.test.ts fails if the two differ,
-- so edit the DDL there first.
--
-- Apply it to the same CONTACT_DB database as 0001 to 0005:
--   npx wrangler d1 migrations apply fbc-auburn-contact --remote
-- (locally: --local -c dist/server/wrangler.json, see wrangler.jsonc)

CREATE TABLE IF NOT EXISTS studio_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL,
  doc_id TEXT NOT NULL,
  doc_type TEXT NOT NULL,
  doc_title TEXT NOT NULL,
  note TEXT NOT NULL,
  asked_by_id TEXT NOT NULL,
  asked_by_name TEXT NOT NULL,
  assigned_to_id TEXT,
  assigned_to_name TEXT,
  status TEXT NOT NULL DEFAULT 'open',
  created_at TEXT NOT NULL,
  done_at TEXT,
  done_by_name TEXT,
  closed_note TEXT
);
CREATE INDEX IF NOT EXISTS studio_requests_status ON studio_requests (status, created_at);
