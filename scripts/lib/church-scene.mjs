// Safe to edit by hand
// =============================================================================
// church-scene.mjs - the brick church, as one picture
// =============================================================================
// FBC Auburn only. Puts the "today" drawing of About's history scene together from its parts
// (src/assets/brand/history/*.svg, placed as src/lib/history-scene.ts places them) as one SVG, cropped
// to whatever a card needs. The invitation cards (scripts/build-invite-art.mjs) and the share cards
// (scripts/lib/og-card.mjs) both draw from here, so a text from a friend and a shared page show the
// same building.
//
// Nothing is redrawn. The evening picture is the same bricks in night colours with the glass lit, the
// way the building looks on a Wednesday night.
//
// Units are the history scene's own: x to the right, y up from the lawn, the church's left wall at 1040.

import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const PARTS = join(ROOT, 'src/assets/brand/history');
const CHURCH = 1040;

/** [part, x, y], back to front. The same places as the last year of src/lib/history-scene.ts. */
export const TODAY = [
  ['cloud-big', 830, 318],
  ['cloud-small', 1690, 300],
  ['far-land', -1400, 0],
  ['far-land', 0, 0],
  ['far-land', 1400, 0],
  ['ground', -1400, 0],
  ['ground', 0, 0],
  ['ground', 1400, 0],
  ['road', -1400, -38],
  ['road', 0, -38],
  ['road', 1400, -38],
  ['plot', CHURCH - 110, 0],
  ['hall', CHURCH + 440, 16],
  ['basement', CHURCH, 12],
  ['steeple', CHURCH, 12],
  ['walls', CHURCH, 12],
  ['roof', CHURCH, 12],
  ['porch', CHURCH, 12],
  ['ramp', CHURCH, 6],
  ['cross', CHURCH - 238, -8],
  ['sign', CHURCH - 210, -8],
];

/** The middle of the front doors, and the top of the glass in them. */
export const DOORS = { x: 1280, top: 200, foot: 64 };
/** The lower edge of the road: what sits under it carries the words. */
export const ROAD_FOOT = -72;
/** The top of the steeple. */
export const STEEPLE_TOP = 508;

let boxes = null;
/** The drawn box of each part, from the generated list. */
function partBoxes() {
  if (!boxes) {
    const src = readFileSync(join(ROOT, 'src/lib/history-parts.generated.ts'), 'utf8');
    boxes = {};
    for (const m of src.matchAll(/^\s*'?([a-z-]+)'?: \[([^\]]+)\]/gm))
      boxes[m[1]] = m[2].split(',').map(Number);
  }
  return boxes;
}

// The brick colours by night: every colour goes down a few steps and stays warm.
const NIGHT = {
  '#FBF6EF': '#C9A78F',
  '#F0DFD0': '#B08D77',
  '#E3BFA6': '#9A705A',
  '#D9A58A': '#855844',
  '#D6BBA4': '#8A6855',
  '#C49C80': '#74503E',
  '#B98464': '#66422F',
  '#EFE3D6': '#4A2618',
  '#E9DACA': '#432114',
  '#DECBB8': '#6E4D3B',
  '#B5503A': '#7E3423',
  '#863b2b': '#5A2115',
  '#8E3519': '#672611',
  '#692713': '#46180A',
  '#6B3A26': '#4F2818',
  '#4f2b1c': '#351A0F',
};
/** Glass with the lights on. In the walls the darkest colour is the windows and the front doors. */
const LIT = '#F6D08A';
const GLASS = { '#33170E': LIT, '#26110a': '#D99B4E' };
/** The clouds and the far trees by night: only just there. */
const FAR = { '#EFE3D6': '#2E150C', '#E9DACA': '#351A10' };
const FAR_LINE = '#1F0D07';
/** The lower half of the left-hand door is a brown brick by day; by night its glass is lit too. */
const DOOR_GLASS = { x: 1244, y: 93, w: 29, h: 54 };

const hexes = (svg, map) =>
  svg.replace(/#[0-9a-fA-F]{6}/g, (h) => map[h] ?? map[h.toUpperCase()] ?? h);

/** One part's SVG, recoloured for the evening when asked. */
function partSvg(name, evening) {
  const svg = readFileSync(join(PARTS, `${name}.svg`), 'utf8').replace(/<\?xml[^>]*>/, '');
  if (!evening) return svg;
  if (/^(cloud|far)-/.test(name))
    return hexes(svg, FAR).replace(/stroke="#[0-9a-fA-F]{6}"/g, `stroke="${FAR_LINE}"`);
  return hexes(svg, name === 'walls' ? { ...NIGHT, ...GLASS } : NIGHT);
}

/**
 * The church as one SVG.
 * @param {{ x0: number, x1: number, y0?: number, y1?: number, evening?: boolean, leave?: string[],
 *           sky?: string }} view the piece of the scene to show, in its own units; `leave` names parts
 *           to leave out and `sky` fills behind (none = see through).
 */
export function churchSvg({ x0, x1, y0 = ROAD_FOOT, y1 = 530, evening = false, leave = [], sky }) {
  const box = partBoxes();
  const w = x1 - x0;
  const h = y1 - y0;
  let out = sky ? `<rect width="${w}" height="${h}" fill="${sky}"/>` : '';
  const drawn = new Set();
  for (const [name, x, y] of TODAY) {
    if (leave.includes(name)) continue;
    const [px, py, pw, ph] = box[name];
    const left = x + px - x0;
    if (left > w || left + pw < 0) continue;
    const top = y1 - (y + py + ph);
    // A part that is there more than once (the road, the lawn, the far trees) is drawn once and repeated.
    const times = TODAY.filter((p) => p[0] === name).length;
    if (drawn.has(name)) {
      out += `<use href="#${name}" x="${left}" y="${top}"/>`;
      continue;
    }
    drawn.add(name);
    const sized = partSvg(name, evening)
      .trim()
      .replace(/ width="[^"]*"/, ` width="${pw}"`)
      .replace(/ height="[^"]*"/, ` height="${ph}"`);
    out +=
      times > 1
        ? `<defs>${sized.replace(/<svg /, `<svg id="${name}" `)}</defs><use href="#${name}" x="${left}" y="${top}"/>`
        : sized.replace(/<svg /, `<svg x="${left}" y="${top}" `);
    if (evening && name === 'walls') {
      const d = DOOR_GLASS;
      out += `<rect x="${d.x - x0}" y="${y1 - d.y - d.h}" width="${d.w}" height="${d.h}" fill="${LIT}"/>`;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${out}</svg>`;
}
