// Safe to edit by hand
// scaffold-file: porch-pages
// The history drawing on About (YearsBandBlock.astro): what stands where, the year each thing
// arrives, and how much of the drawing is in view at each date. The bricks themselves are laid by
// scripts/gen-history-scene.mjs, one small SVG for each part.
//
// Parts go by YEAR, never by position in the list, so the years stay the church's to edit in the
// Studio: an added 2005 shows the church as it stood after 1987, a removed 1959 only skips its
// paper, and a story with other years altogether still ends on the finished drawing.
//
// Only what the church's own history says is drawn, and "today" adds what its About page says of
// the building now (the ramp, the red cross and the sign). See scripts/lib/history-parts.mjs.
import { HISTORY_PARTS, type HistoryPart } from './history-parts.generated.ts';

/** The last stop, "Today": later than any year anyone will type. */
export const TODAY = 9999;

export interface ScenePart {
  part: HistoryPart;
  /** Where its own zero point stands, in drawing units; y is up from the ground. */
  x: number;
  y: number;
  /** The year it arrives and the last year it shows. Neither means it is always there. */
  from?: number;
  to?: number;
  /** Laid from the ground up, in this many courses. Without it, it rises into place. */
  courses?: number;
  /** Seconds it waits for what it stands on. */
  wait?: number;
  /** Seconds it stays on after its last year, while what replaces it goes up. */
  stay?: number;
}

/** The church's left wall. */
const CHURCH = 1040;

/** Back to front: a later part is drawn over an earlier one. */
export const SCENE: ScenePart[] = [
  { part: 'cloud-big', x: -380, y: 262 },
  { part: 'cloud-small', x: 250, y: 300 },
  { part: 'cloud-big', x: 830, y: 318 },
  { part: 'cloud-small', x: 1690, y: 300 },
  { part: 'cloud-big', x: 2010, y: 236 },
  { part: 'far-land', x: -1400, y: 0 },
  { part: 'far-land', x: 0, y: 0 },
  { part: 'far-land', x: 1400, y: 0 },
  { part: 'fields', x: CHURCH, y: 0, from: 1987, courses: 16 },
  { part: 'field-trees', x: CHURCH, y: 0, from: 1987, wait: 0.6 },
  { part: 'ground', x: -1400, y: 0 },
  { part: 'ground', x: 0, y: 0 },
  { part: 'ground', x: 1400, y: 0 },
  { part: 'road', x: -1400, y: -38 },
  { part: 'road', x: 0, y: -38 },
  { part: 'road', x: 1400, y: -38 },
  { part: 'plot', x: 930, y: 0, from: 1960, courses: 10 },
  { part: 'home-tree', x: -30, y: 0, from: 0, to: 1960 },
  { part: 'home', x: 20, y: 0, from: 0, to: 1960, courses: 21 },
  { part: 'ninety', x: -60, y: -11, from: 0, to: 1960, courses: 3 },
  { part: 'smoke', x: 697, y: 215, from: 1958, to: 1959, wait: 1 },
  { part: 'rented', x: 430, y: 0, from: 1958, to: 1960, courses: 19 },
  { part: 'paper', x: 752, y: 0, from: 1959, to: 1959 },
  { part: 'stakes', x: 930, y: 0, from: 1960, to: 1960, wait: 0.5 },
  { part: 'outline', x: CHURCH, y: 12, from: 1960, to: 1960, wait: 0.9, stay: 2 },
  { part: 'hall', x: 1480, y: 16, from: 1977, courses: 15 },
  { part: 'basement', x: CHURCH, y: 12, from: 1961, courses: 3, wait: 0.1 },
  { part: 'steeple', x: CHURCH, y: 12, from: 1961, courses: 15, wait: 1.6 },
  { part: 'walls', x: CHURCH, y: 12, from: 1961, courses: 22, wait: 0.5 },
  { part: 'roof', x: CHURCH, y: 12, from: 1961, wait: 1.35 },
  { part: 'steps', x: CHURCH, y: 12, from: 1961, to: 1987, courses: 4, wait: 1.4 },
  { part: 'porch', x: CHURCH, y: 12, from: 1961, courses: 12, wait: 0.85 },
  { part: 'flags', x: CHURCH, y: 0, from: 1987, to: 1987, wait: 0.9 },
  { part: 'ramp', x: CHURCH, y: 6, from: TODAY, courses: 10 },
  { part: 'cross', x: 802, y: -8, from: TODAY, courses: 15, wait: 0.3 },
  { part: 'sign', x: 830, y: -8, from: TODAY, courses: 14, wait: 0.5 },
];

/** Whether a part shows in a given year. */
export const isUp = (p: Pick<ScenePart, 'from' | 'to'>, year: number): boolean =>
  year >= (p.from ?? -Infinity) && year <= (p.to ?? Infinity);

/** A part's box on the drawing: left, bottom, width and height in units, for the page to place. */
export function partBox({ part, x, y }: ScenePart) {
  const [px, py, w, h] = HISTORY_PARTS[part];
  return { x: x + px, y: y + py, w, h };
}

/**
 * What is in view: cx is the point of the drawing held in the middle of the picture, z how close.
 * open: the picture runs the whole width of the stage, under the words (the land opening out).
 */
export interface View {
  cx: number;
  z: number;
  open?: boolean;
  /** How long it holds while the page scrolls, against 1 for the others. */
  hold?: number;
}
const VIEWS: (View & { from: number })[] = [
  { from: -Infinity, cx: 120, z: 1.3 }, // the home, its tree and the ninety bricks
  { from: 1958, cx: 585, z: 1.36 }, // the rented building
  { from: 1959, cx: 790, z: 1.36 }, // the paper beside it
  { from: 1960, cx: 1325, z: 0.72 }, // the whole acre, and the church to come in outline
  // The church, as large as it goes, and held while it is built: this is what the story is about.
  { from: 1961, cx: 1280, z: 0.95, hold: 1.75 },
  { from: 1977, cx: 1405, z: 0.74 }, // the church and the hall
  { from: 1987, cx: 1700, z: 0.6, open: true }, // the ten acres
  { from: TODAY, cx: 1235, z: 0.66 }, // the church as it stands, from the sign to the hall
];
export function viewOf(year: number): View {
  let view = VIEWS[0];
  for (const v of VIEWS) if (year >= v.from) view = v;
  return {
    cx: view.cx,
    z: view.z,
    ...(view.open && { open: true }),
    ...(view.hold && { hold: view.hold }),
  };
}

export interface HistoryStop extends View {
  label: string;
  year: number;
}
/**
 * The stops the page makes: one for each year, then "Today" when there are closing words to go
 * with the finished drawing. A label with no year in it ("The early years") keeps the drawing as
 * the stop before it left it.
 */
export function historyStops(labels: string[], today: boolean): HistoryStop[] {
  let year = 0;
  const stops = labels.map((label) => {
    const found = /\d{4}/.exec(label);
    if (found) year = Number(found[0]);
    return { label, year, ...viewOf(year) };
  });
  if (today) stops.push({ label: 'Today', year: TODAY, ...viewOf(TODAY) });
  return stops;
}
