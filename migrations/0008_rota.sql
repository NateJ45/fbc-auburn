-- The Studio's serving rota (FBC Auburn, 2026-12-13): the roles (Greeter, Sound...)
-- and one slot per Sunday and role, pointing at a contact (0007). Copied from ROTA_DDL in
-- src/lib/church-rota.ts; church-rota.test.ts fails if the two differ, so edit the DDL there first.
--
-- Apply it to the same CONTACT_DB database as 0001 to 0007 (Nathan runs this):
--   npx wrangler d1 migrations apply fbc-auburn-contact --remote
-- (locally: --local -c dist/server/wrangler.json, see wrangler.jsonc)
-- D1 only, never the Sanity dataset (it is public). docs/agent/studio-rota.md.

CREATE TABLE IF NOT EXISTS rota_roles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  -- Rows in the grid go by sort, then id.
  sort INTEGER NOT NULL DEFAULT 0,
  -- 0 hides a role from the grid; its old slots are kept.
  active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS rota_slots (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  -- The Sunday, YYYY-MM-DD on the church's clock.
  service_date TEXT NOT NULL,
  role_id INTEGER NOT NULL,
  -- A row in contacts (0007), or NULL while the slot is open.
  contact_id INTEGER,
  -- open | asked | accepted | declined
  status TEXT NOT NULL DEFAULT 'open',
  -- Signed into the Accept / Can't make it links; changes when the slot changes hands.
  token_nonce TEXT,
  -- When the reminder email went out. Set before sending, so a second run never sends twice.
  reminded_at TEXT,
  updated_at TEXT NOT NULL,
  UNIQUE (service_date, role_id)
);
CREATE INDEX IF NOT EXISTS rota_slots_contact ON rota_slots (contact_id);
CREATE INDEX IF NOT EXISTS rota_slots_status ON rota_slots (status, service_date);

-- The starter roles, renamed, reordered or hidden in the Rota tool. Fixed ids, so a second
-- apply (or a hand re-run) adds nothing.
INSERT OR IGNORE INTO rota_roles (id, name, sort, active) VALUES
  (1, 'Greeter', 10, 1),
  (2, 'Sound', 20, 1),
  (3, 'Slides', 30, 1),
  (4, 'Nursery', 40, 1),
  (5, 'Coffee', 50, 1),
  (6, 'Reader', 60, 1);
