// The church's public email (2026-12-12): the address on the church's own domain, which forwards
// to the pastor's inbox through Cloudflare Email Routing. Sets Site settings > Public email and
// ticks its "confirmed" box, so the site's Church facts show it (docs/agent/church-data.md).
//
// The Site settings document is first written whole to <backup-folder>. Dry by default.
//   node scripts/content/public-email.mjs <backup-folder>
//   NCS_PRODUCTION_WRITE=yes node scripts/content/public-email.mjs <backup-folder> --apply
// Idempotent: a field already holding the new value is skipped.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { client, apply, done, APPLY } from '../lib/sanity-lib.mjs';

const EMAIL = 'jacob@firstauburn.org';

const dir = process.argv[2];
if (!dir || dir.startsWith('--')) {
  console.error('Usage: node scripts/content/public-email.mjs <backup-folder> [--apply]');
  process.exit(1);
}

const doc = await client.getDocument('siteSettings');
if (!doc) {
  console.error('No siteSettings document found.');
  process.exit(1);
}
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, 'siteSettings.json'), JSON.stringify(doc, null, 2));

const set = {};
if (doc.email !== EMAIL) set.email = EMAIL;
if (doc.emailConfirmed !== true) set.emailConfirmed = true;

let n = 0;
if (Object.keys(set).length) {
  n = 1;
  console.log(
    `siteSettings: ${JSON.stringify({ email: doc.email ?? null, emailConfirmed: doc.emailConfirmed ?? null })} -> ${JSON.stringify(set)}`,
  );
  await apply('siteSettings public email', () => client.patch('siteSettings').set(set).commit());
}
console.log(APPLY ? 'Applied.' : 'Dry run.');
done(n);
