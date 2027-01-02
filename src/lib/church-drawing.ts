// Safe to edit by hand
// scaffold-file: porch-pages
// The people and the brickwork in the church's small drawings (ChurchFloors.astro, ChurchRooms.astro),
// in one place so a family looks the same in each.

export interface DrawnPerson {
  body: string;
  cx: number;
  cy: number;
  r: number;
}

const n = (v: number) => Math.round(v * 100) / 100;

/** One person standing at x on a floor at y: a grown-up, or a child a head shorter. */
export function person(x: number, y: number, grown: boolean, scale = 1): DrawnPerson {
  const w = (grown ? 6.5 : 5) * scale;
  const h = (grown ? 13 : 8.5) * scale;
  const r = (grown ? 4.1 : 3.5) * scale;
  return {
    body: `M${n(x - w)} ${n(y)}V${n(y - h + w)}a${n(w)} ${n(w)} 0 0 1 ${n(2 * w)} 0V${n(y)}z`,
    cx: n(x),
    cy: n(y - h - r + scale),
    r: n(r),
  };
}

/** The mortar lines of a brick wall: whole courses, every other one half a brick along. */
export function mortar(width: number, height: number, course: number, brick: number): string {
  const rows = Math.round(height / course);
  let d = '';
  for (let r = 0; r < rows; r++) {
    const y = n(r * course);
    if (r) d += `M0 ${y}h${n(width)}`;
    for (let x = r % 2 ? brick / 2 : brick; x < width - 1; x += brick)
      d += `M${n(x)} ${y}v${n(course)}`;
  }
  return d;
}
