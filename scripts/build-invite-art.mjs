// Safe to edit by hand
// =============================================================================
// build-invite-art.mjs - the church pictures on the invitations
// =============================================================================
// FBC Auburn only. Writes the four files in src/assets/brand/invite/ from the drawing's own parts
// (scripts/lib/church-scene.mjs):
//
//   card-morning.svg, card-evening.svg   the card a member makes at /invite/ (src/lib/invite-card.ts)
//   wide-morning.svg, wide-evening.svg   the page a friend opens, /come/ and /come/wednesday/
//
//   node scripts/build-invite-art.mjs           write them
//   node scripts/build-invite-art.mjs --check   say whether they are up to date (exit 1 if not)
//
// Run it after changing a part in src/assets/brand/history/ or the scene. scripts/lib/church-scene.test.mjs
// runs the check, so a changed part cannot leave an old church on the cards.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ROAD_FOOT, STEEPLE_TOP, churchSvg } from './lib/church-scene.mjs';

const OUT = resolve(dirname(fileURLToPath(import.meta.url)), '../src/assets/brand/invite');

/** The pieces of the scene each picture shows, in its own units. */
export const CARD_VIEW = { x0: 520, x1: 1720, y0: ROAD_FOOT, y1: 530 };
export const WIDE_VIEW = { x0: -340, x1: 2660, y0: ROAD_FOOT, y1: 530 };

/** What src/lib/invite-card.ts calls ART: the card picture's size and where its steeple is. */
export const CARD_ART = {
  w: CARD_VIEW.x1 - CARD_VIEW.x0,
  h: CARD_VIEW.y1 - CARD_VIEW.y0,
  steeple: 1280 - CARD_VIEW.x0,
  tall: STEEPLE_TOP - ROAD_FOOT,
};

/** The four files, as { name, svg }. */
export function inviteArt() {
  return [
    { name: 'card-morning.svg', svg: churchSvg(CARD_VIEW) },
    { name: 'card-evening.svg', svg: churchSvg({ ...CARD_VIEW, evening: true }) },
    { name: 'wide-morning.svg', svg: churchSvg(WIDE_VIEW) },
    { name: 'wide-evening.svg', svg: churchSvg({ ...WIDE_VIEW, evening: true }) },
  ].map((f) => ({ ...f, svg: `${f.svg}\n` }));
}

/** The names of files that are missing or out of date. */
export function staleArt() {
  return inviteArt()
    .filter(({ name, svg }) => {
      const file = join(OUT, name);
      return !existsSync(file) || readFileSync(file, 'utf8').replace(/\r\n/g, '\n') !== svg;
    })
    .map((f) => f.name);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv.includes('--check')) {
    const stale = staleArt();
    if (stale.length) {
      console.error(
        `[invite-art] out of date: ${stale.join(', ')}. Run node scripts/build-invite-art.mjs`,
      );
      process.exit(1);
    }
    console.log('[invite-art] up to date');
  } else {
    mkdirSync(OUT, { recursive: true });
    for (const { name, svg } of inviteArt()) {
      writeFileSync(join(OUT, name), svg);
      console.log(`[invite-art] ${name} ${Math.round(svg.length / 1024)} KB`);
    }
  }
}
