// The brick church as one picture (church-scene.mjs) and the four files made from it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { churchSvg } from './church-scene.mjs';
import { staleArt } from '../build-invite-art.mjs';

test('the pictures on the invitations are up to date with the drawing', () => {
  assert.deepEqual(staleArt(), [], 'run: node scripts/build-invite-art.mjs');
});

test('the lights are on in the evening and off by day', () => {
  const view = { x0: 715, x1: 1579 };
  const day = churchSvg(view);
  const evening = churchSvg({ ...view, evening: true });
  assert.ok(!day.includes('#F6D08A'));
  assert.ok((evening.match(/#F6D08A/g) ?? []).length >= 2, 'the windows and the front doors');
  assert.ok(!evening.includes('#FBF6EF'), 'nothing in the night picture stays daylight cream');
});

test('a part can be left out, and a sky put in', () => {
  const svg = churchSvg({ x0: 715, x1: 1579, sky: '#FBF6EF', leave: ['cross', 'sign'] });
  assert.match(
    svg,
    /^<svg [^>]*viewBox="0 0 864 602"[^>]*><rect width="864" height="602" fill="#FBF6EF"\/>/,
  );
  assert.ok(svg.length < churchSvg({ x0: 715, x1: 1579 }).length);
});
