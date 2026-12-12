// Home loses the "Your first Sunday, planned in a minute" planner (2026-12-12).
//
// The hero already gives this Sunday's two times and the "This week" band right under it lists
// Sunday 9:45 and 11:00 again, so the planner was the third telling of a two-item morning, and it
// asked a visitor to tick boxes to read it. The full planner stays on Plan your visit
// (pyv-planner), which the hero's "Plan your first visit" button leads to.
//
// The Home document is first written whole to <backup-folder>. Dry by default.
//   node scripts/content/home-no-planner.mjs <backup-folder>
//   NCS_PRODUCTION_WRITE=yes node scripts/content/home-no-planner.mjs <backup-folder> --apply
// Idempotent: with no home-planner block there is nothing to do.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { client, apply, done } from '../lib/sanity-lib.mjs';

const KEY = 'home-planner';

const dir = process.argv[2];
if (!dir || dir.startsWith('--')) {
  console.error('Usage: node scripts/content/home-no-planner.mjs <backup-folder> [--apply]');
  process.exit(1);
}

const doc = await client.getDocument('homePage');
if (!doc) {
  console.error('No homePage document found.');
  process.exit(1);
}
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, 'homePage.json'), JSON.stringify(doc, null, 2));

const blocks = doc.pageBuilder ?? [];
const hit = blocks.find((b) => b._key === KEY && b._type === 'plannerSection');
let n = 0;
if (hit) {
  n = 1;
  console.log(`homePage: remove ${KEY} (${blocks.length} blocks -> ${blocks.length - 1})`);
  await apply('homePage without the planner', () =>
    client
      .patch('homePage')
      .unset([`pageBuilder[_key=="${KEY}"]`])
      .commit(),
  );
} else {
  console.log(`homePage: no ${KEY} block, nothing to do`);
}
done(n);
