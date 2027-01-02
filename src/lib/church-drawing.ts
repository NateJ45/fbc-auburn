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

/** Someone coming along with a walker, facing right, feet at (x, y). */
export function walker(x: number, y: number): string {
  const p = person(x, y, true, 1.75);
  return (
    `<path class="fill" d="${p.body}"/><circle class="fill" cx="${p.cx}" cy="${p.cy}" r="${p.r}"/>` +
    `<path class="line" d="M${n(x + 17)} ${n(y - 7)}l2-14h12l4 9M${n(x + 6)} ${n(y - 17)}l13-4"/>`
  );
}

/** Someone in a wheelchair, facing left, wheels on the ground at (x, y). */
export function rider(x: number, y: number): string {
  return (
    `<path class="fill" d="M${n(x - 2)} ${n(y - 11)}v-12a8 8 0 0 1 14 0v12zM${n(x - 15)} ${n(y - 17)}h17v6H${n(x - 9)}v8h-6z"/>` +
    `<circle class="fill" cx="${n(x + 5)}" cy="${n(y - 36)}" r="7"/>` +
    `<path class="line" d="M${n(x + 20)} ${n(y - 29)}l-4 1v15H${n(x - 2)}"/>` +
    `<circle class="line" cx="${n(x + 5)}" cy="${n(y - 11)}" r="10"/><circle class="line" cx="${n(x - 13)}" cy="${n(y - 3)}" r="2.500"/>`
  );
}
