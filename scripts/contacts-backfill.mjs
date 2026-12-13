// Foundation, edit with care
// =============================================================================
// contacts-backfill.mjs - link the messages, forms, RSVPs and subscribers that
// were already in D1 before migration 0007 to a contact card each (by email)
// =============================================================================
// DRY BY DEFAULT. A bare run reads and prints the plan (counts only: never a
// name or an email) and writes nothing.
//
//   node scripts/contacts-backfill.mjs                    # local D1, dry run
//   node scripts/contacts-backfill.mjs --apply            # local D1, writes
//   node scripts/contacts-backfill.mjs --remote           # the live D1, dry run
//   NCS_PRODUCTION_WRITE=yes node scripts/contacts-backfill.mjs --remote --apply
//   (PowerShell: $env:NCS_PRODUCTION_WRITE='yes'; node scripts/contacts-backfill.mjs --remote --apply;
//    Remove-Item Env:NCS_PRODUCTION_WRITE)
//
// The live database is production: --apply there also needs NCS_PRODUCTION_WRITE=yes
// in the same command (.claude/rules/data-scripts.md). The write is a SQL file of
// INSERT OR IGNORE and "WHERE contact_id IS NULL" updates, so running it twice
// changes nothing the second time. Prayer and private form rows and unconfirmed
// newsletter sign-ups are never linked (linkable() in src/lib/church-contacts.ts).
// It only adds and links: nothing is deleted, so no backup step is needed, though
// `npx wrangler d1 export fbc-auburn-contact --remote --output <file>` (saved
// outside the repo) before a first live run costs nothing.
//
// After the backfill the Studio's Inbox and Contacts routes keep new rows linked
// on their own (linkUnlinked in src/lib/studio-contacts.ts).
// =============================================================================
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { backfillSql, planBackfill } from '../src/lib/church-contacts.ts';
import { UNLINKED_SQL } from '../src/lib/studio-contacts.ts';

const DB = 'fbc-auburn-contact';
const args = new Set(process.argv.slice(2));
const remote = args.has('--remote');
const apply = args.has('--apply') && !args.has('--dry-run');

if (remote && apply && process.env.NCS_PRODUCTION_WRITE !== 'yes') {
  console.error(
    'Refusing to write to the live database: add NCS_PRODUCTION_WRITE=yes to the same command (see the header).',
  );
  process.exit(2);
}

// Local runs use the built config, the same one `npm run preview` reads, so the
// backfill lands in the database the preview serves (OPERATIONS.md, D1).
const where = remote ? ['--remote'] : ['--local', '-c', 'dist/server/wrangler.json'];
// Run the project's own wrangler through node, so arguments with spaces survive on Windows.
const WRANGLER = fileURLToPath(
  new URL('../node_modules/wrangler/bin/wrangler.js', import.meta.url),
);

function wrangler(extra) {
  return execFileSync(process.execPath, [WRANGLER, 'd1', 'execute', DB, ...where, ...extra], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
    maxBuffer: 64 * 1024 * 1024,
  });
}

function query(sql) {
  const out = wrangler(['--json', '--command', sql]);
  const parsed = JSON.parse(out.slice(out.indexOf('[')));
  return parsed[0]?.results ?? [];
}

const rows = [];
for (const [source, sql] of Object.entries(UNLINKED_SQL)) {
  for (const r of query(sql)) rows.push({ ...r, source });
}
const existing = query('SELECT id, email, name FROM contacts');
const plan = planBackfill(rows, existing);

const bySource = {};
for (const l of plan.links) bySource[l.source] = (bySource[l.source] ?? 0) + 1;
console.log(`Database: ${DB} (${remote ? 'LIVE' : 'local'})`);
console.log(`Unlinked rows read: ${rows.length}`);
console.log(`New contacts to create: ${plan.creates.length}`);
console.log(`Existing contacts gaining a name: ${plan.names.length}`);
console.log(`Rows to link: ${plan.links.length} ${JSON.stringify(bySource)}`);
console.log(`Rows left alone (prayer or private, no email, unconfirmed): ${plan.skipped}`);

if (!apply) {
  console.log('\nDry run: nothing was written. Add --apply to write.');
  process.exit(0);
}
if (!plan.links.length) {
  console.log('\nNothing to write.');
  process.exit(0);
}

const dir = mkdtempSync(join(tmpdir(), 'contacts-backfill-'));
const file = join(dir, 'backfill.sql');
try {
  writeFileSync(file, `${backfillSql(plan, new Date().toISOString()).join('\n')}\n`);
  wrangler(['--file', file, ...(remote ? ['--yes'] : [])]);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
const left = query(
  'SELECT (SELECT COUNT(*) FROM contacts) AS contacts, ' +
    '(SELECT COUNT(*) FROM contact_submissions WHERE contact_id IS NULL) AS unlinked_messages',
);
console.log(`\nWritten. Now: ${JSON.stringify(left[0] ?? {})}`);
