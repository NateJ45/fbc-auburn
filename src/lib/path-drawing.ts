// Safe to edit by hand
// scaffold-file: porch-pages
// The drawn path on Next steps (src/components/porch/PathToTheDoor.astro): one brick path that winds up to the
// church door, with a stop for each step. It is straight runs joined by half circles, so where a stop or a
// person stands is plain arithmetic, and the page as it is built and the script that walks along it agree.

/** Half the distance between two runs. */
const R = 66;
const START = 44;
const RIGHT = 470;
const LEFT = 128;
const DOOR = 590;
const [LOW, MIDDLE, HIGH] = [340, 340 - 2 * R, 340 - 4 * R];
const TURN = Math.PI * R;

const round = (v: number) => Math.round(v * 10) / 10;

export const PATH_D = `M${START} ${LOW}H${RIGHT}A${R} ${R} 0 0 0 ${RIGHT} ${MIDDLE}H${LEFT}A${R} ${R} 0 0 1 ${LEFT} ${HIGH}H${DOOR}`;
export const PATH_LENGTH = round(RIGHT - START + TURN + (RIGHT - LEFT) + TURN + (DOOR - LEFT));
/** Where the church stands: over the end of the path, its door at the end. */
export const CHURCH = { x: DOOR - 96, y: HIGH - 138, size: 132 };

export interface PathPoint {
  x: number;
  y: number;
  /** In a turn there is path above and below, so a name goes beside the stop, inside the bend. */
  bend: 'left' | 'right' | null;
}

/** The point so far along the path, from its near end. */
export function pointAt(along: number): PathPoint {
  let d = Math.min(Math.max(along, 0), PATH_LENGTH);
  if (d <= RIGHT - START) return { x: round(START + d), y: LOW, bend: null };
  d -= RIGHT - START;
  if (d <= TURN) {
    const a = Math.PI / 2 - d / R;
    return {
      x: round(RIGHT + R * Math.cos(a)),
      y: round(LOW - R + R * Math.sin(a)),
      bend: 'right',
    };
  }
  d -= TURN;
  if (d <= RIGHT - LEFT) return { x: round(RIGHT - d), y: MIDDLE, bend: null };
  d -= RIGHT - LEFT;
  if (d <= TURN) {
    const a = Math.PI / 2 + d / R;
    return {
      x: round(LEFT + R * Math.cos(a)),
      y: round(MIDDLE - R + R * Math.sin(a)),
      bend: 'left',
    };
  }
  return { x: round(LEFT + d - TURN), y: HIGH, bend: null };
}

/** How far along each of n stops stands: evenly, with room to set out and room to arrive. */
export const stopsAlong = (n: number): number[] =>
  Array.from({ length: n }, (_, i) => round((PATH_LENGTH * (i + 0.8)) / (n + 0.7)));

/** A name on one line, or on two of about the same length when it is a long one. */
export function nameLines(name: string, most = 15): string[] {
  const words = name.trim().split(/\s+/);
  if (name.trim().length <= most || words.length < 2) return [name.trim()];
  let best: string[] = [];
  for (let i = 1; i < words.length; i++) {
    const pair = [words.slice(0, i).join(' '), words.slice(i).join(' ')];
    const longest = Math.max(...pair.map((l) => l.length));
    if (!best.length || longest < Math.max(...best.map((l) => l.length))) best = pair;
  }
  return best;
}
