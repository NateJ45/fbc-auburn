// Plan your visit keeps one timeline (2026-12-12).
//
// The page told the morning twice: "Walk in with us" (five fixed steps) and, right under it, the
// tick-box planner ("Who's coming with you?"). They also gave two arrival times without saying
// why. This folds what only the planner said into the walk and takes the planner off the page:
//   - the door step now gives both arrival times (about 9:30 for Life Groups, about 10:45 for
//     worship) in its words, so its own time label goes;
//   - a new step, "Life Groups, if you would like" at 9:45, says it is optional on a first visit
//     and that teens join the adults.
// The notes for little ones and kids already sit in "Your kids" and "By age" further down.
// Home lost its planner the same day (home-no-planner.mjs).
//
// The page document is first written whole to <backup-folder>. Dry by default.
//   node scripts/content/visit-one-timeline.mjs <backup-folder>
//   NCS_PRODUCTION_WRITE=yes node scripts/content/visit-one-timeline.mjs <backup-folder> --apply
// Idempotent: each of the three changes is skipped when it is already in place.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { client, apply, done } from '../lib/sanity-lib.mjs';

const ID = 'page-plan-your-visit';
const DOOR_BODY =
  'A greeter will be at the front doors to say hello, answer any question and show you around. Come about 9:30 for Life Groups, or about 10:45 if you are coming just for worship.';
const GROUPS = {
  _key: 'stop-groups',
  _type: 'walkStop',
  time: '9:45',
  title: 'Life Groups, if you would like',
  // Worded to draw the Bible picture: the walk picks each step's icon from its words
  // (src/lib/walk-stops.ts), and "coffee" or "welcome" would pick another.
  body: 'Our Sunday School: adults open the Bible together in the lower level, and teens join them. It is optional on a first visit, and plenty of people come just for worship.',
};

const dir = process.argv[2];
if (!dir || dir.startsWith('--')) {
  console.error('Usage: node scripts/content/visit-one-timeline.mjs <backup-folder> [--apply]');
  process.exit(1);
}

const doc = await client.getDocument(ID);
if (!doc) {
  console.error(`No ${ID} document found.`);
  process.exit(1);
}
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, `${ID}.json`), JSON.stringify(doc, null, 2));

const blocks = doc.pageBuilder ?? [];
const walk = blocks.find((b) => b._key === 'pyv-walk' && b._type === 'walkSection');
if (!walk) {
  console.error('No pyv-walk section found: nothing changed.');
  process.exit(1);
}
const stops = walk.stops ?? [];
const door = stops.find((s) => s._key === 'stop2');
const groups = stops.find((s) => s._key === GROUPS._key);
const hasPlanner = blocks.some((b) => b._key === 'pyv-planner' && b._type === 'plannerSection');

let patch = client.patch(ID);
let n = 0;
if (door && (door.body !== DOOR_BODY || door.time)) {
  n++;
  console.log('pyv-walk stop2 (the door): both arrival times in its words, time label removed');
  // The whole step is set, without its time: an unset beside a set on the same step did not take.
  const { time: _time, ...rest } = door;
  patch = patch.set({
    'pageBuilder[_key=="pyv-walk"].stops[_key=="stop2"]': { ...rest, body: DOOR_BODY },
  });
}
if (!groups) {
  n++;
  console.log('pyv-walk: add "Life Groups, if you would like" (9:45) after the door');
  patch = patch.insert('after', 'pageBuilder[_key=="pyv-walk"].stops[_key=="stop2"]', [GROUPS]);
} else if (groups.body !== GROUPS.body) {
  n++;
  console.log('pyv-walk: Life Groups step reworded');
  patch = patch.set({
    [`pageBuilder[_key=="pyv-walk"].stops[_key=="${GROUPS._key}"].body`]: GROUPS.body,
  });
}
if (hasPlanner) {
  n++;
  console.log(`${ID}: remove pyv-planner (${blocks.length} blocks -> ${blocks.length - 1})`);
  patch = patch.unset(['pageBuilder[_key=="pyv-planner"]']);
}
if (n) await apply('Plan your visit with one timeline', () => patch.commit());
else console.log('Already in place, nothing to do.');
done(n);
