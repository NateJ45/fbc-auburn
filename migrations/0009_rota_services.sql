-- The serving rota, second step (FBC Auburn, 2026-12-13): services (Sunday worship is
-- seeded; weekly and one-off services are added in the Rota tool), jobs that need more
-- than one person, which jobs a service needs, volunteers' skills, away dates and pauses,
-- and two settings. rota_slots is rebuilt with a service and a position, keeping every
-- row and id (each one goes on Sunday worship, position 1); safe on an empty table.
-- Copied from ROTA_SERVICES_DDL in src/lib/church-rota.ts; church-rota.test.ts fails if
-- the two differ, so edit the DDL there first.
--
-- Apply it to the same CONTACT_DB database as 0001 to 0008 (Nathan runs this):
--   npx wrangler d1 migrations apply fbc-auburn-contact --remote
-- (locally: --local -c dist/server/wrangler.json, see wrangler.jsonc)
-- D1 only, never the Sanity dataset (it is public). docs/agent/studio-rota.md.

CREATE TABLE IF NOT EXISTS rota_services (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  -- weekly | once
  kind TEXT NOT NULL DEFAULT 'weekly',
  -- Weekly: 0 Sunday to 6 Saturday. NULL for a one-off.
  weekday INTEGER,
  -- A one-off: YYYY-MM-DD. NULL for a weekly service.
  date TEXT,
  -- HH:MM on the church's clock.
  time TEXT NOT NULL DEFAULT '11:00',
  -- 0 pauses it: off the grid, kept in the Services list.
  active INTEGER NOT NULL DEFAULT 1,
  -- 1 removes it from the tool but keeps who served (a service with history is never deleted).
  hidden INTEGER NOT NULL DEFAULT 0,
  sort INTEGER NOT NULL DEFAULT 0
);

-- The jobs a service does not need (enabled 0). No row means the job is on.
CREATE TABLE IF NOT EXISTS rota_service_roles (
  service_id INTEGER NOT NULL,
  role_id INTEGER NOT NULL,
  enabled INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (service_id, role_id)
);

-- Which jobs a volunteer (a contact) can do.
CREATE TABLE IF NOT EXISTS rota_skills (
  contact_id INTEGER NOT NULL,
  role_id INTEGER NOT NULL,
  PRIMARY KEY (contact_id, role_id)
);

-- Dates a volunteer is away, inclusive. The note is for the team only.
CREATE TABLE IF NOT EXISTS rota_away (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  contact_id INTEGER NOT NULL,
  from_date TEXT NOT NULL,
  to_date TEXT NOT NULL,
  note TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS rota_away_contact ON rota_away (contact_id, to_date);

-- A volunteer who is not serving for now (paused 1).
CREATE TABLE IF NOT EXISTS rota_people (
  contact_id INTEGER PRIMARY KEY,
  paused INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);

-- monthly_limit and remind_days. No row: the defaults in church-rota.ts.
CREATE TABLE IF NOT EXISTS rota_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

-- People per service for each job (1 to 10).
ALTER TABLE rota_roles ADD COLUMN needed INTEGER NOT NULL DEFAULT 1;

-- rota_slots gains the service and a position: rebuilt, keeping every row and id.
CREATE TABLE rota_slots_next (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  -- The date of the service, YYYY-MM-DD on the church's clock.
  service_date TEXT NOT NULL,
  -- A row in rota_services. Rows from 0008 belong to the seeded Sunday service (1).
  service_id INTEGER NOT NULL DEFAULT 1,
  role_id INTEGER NOT NULL,
  -- 1 to the job's needed. A filled position past it is kept ("more than needed").
  position INTEGER NOT NULL DEFAULT 1,
  -- A row in contacts (0007), or NULL while the slot is open.
  contact_id INTEGER,
  -- open | asked | accepted | declined
  status TEXT NOT NULL DEFAULT 'open',
  -- Signed into the Accept / Can't make it links; changes when the slot changes hands.
  token_nonce TEXT,
  -- When the reminder email went out. Set before sending, so a second run never sends twice.
  reminded_at TEXT,
  updated_at TEXT NOT NULL,
  UNIQUE (service_date, service_id, role_id, position)
);
INSERT INTO rota_slots_next (id, service_date, service_id, role_id, position, contact_id, status, token_nonce, reminded_at, updated_at)
  SELECT id, service_date, 1, role_id, 1, contact_id, status, token_nonce, reminded_at, updated_at FROM rota_slots;
DROP TABLE rota_slots;
ALTER TABLE rota_slots_next RENAME TO rota_slots;
CREATE INDEX IF NOT EXISTS rota_slots_contact ON rota_slots (contact_id);
CREATE INDEX IF NOT EXISTS rota_slots_status ON rota_slots (status, service_date);
CREATE INDEX IF NOT EXISTS rota_slots_service ON rota_slots (service_id, service_date);

-- The Sunday service every 0008 row belongs to. 11:00 is Church facts' worship time
-- (FALLBACK_FACTS in church-facts.ts; the test checks they agree). Fixed id, so a
-- second apply adds nothing.
INSERT OR IGNORE INTO rota_services (id, name, kind, weekday, date, time, active, hidden, sort) VALUES
  (1, 'Sunday worship', 'weekly', 0, NULL, '11:00', 1, 0, 10);
