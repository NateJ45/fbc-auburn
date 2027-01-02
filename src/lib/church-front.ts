// Safe to edit by hand
// The church as it stands on Hamilton-Scipio Road, drawn flat: the long brick side, the porch with its
// ramp, the steeple, and a window for each group on the Ministries page (ChurchWindows.astro). Four
// windows along the side and one each side of the porch is how the building is, which is why six
// groups fit it exactly; fewer or more are spread along the side wall. This file holds the
// measurements and the parts worth testing; the component holds the drawing.
import { fypIds, keptGroups, type FypShape } from './gatherings.ts';
import { plain } from './church-facts.ts';

/** Who can stand in a group's window: the Studio's list, and what ChurchWindows.astro can draw. */
export const WINDOW_SCENES = [
  { title: 'Two people', value: 'people' },
  { title: 'Children', value: 'children' },
  { title: 'A family at the table', value: 'table' },
  { title: 'Two people with an open Bible', value: 'bible' },
  { title: 'Someone carrying a box', value: 'box' },
  { title: 'Two friends and a heart', value: 'heart' },
  { title: 'Coffee together', value: 'coffee' },
] as const;
export type WindowScene = (typeof WINDOW_SCENES)[number]['value'];

export interface GroupWindow {
  /** The group's anchor on the page. */
  id: string;
  title: string;
  /** `empty`: a light that is on, with nobody in the window (roomsAtDusk). */
  scene: WindowScene | 'empty';
}

/** The drawing's own measurements, in the units of its viewBox. */
export const FRONT = {
  width: 860,
  /** The steeple's tip is above zero. */
  top: -50,
  left: 40,
  /** Where the long side meets the front. */
  corner: 436,
  right: 732,
  eaves: 200,
  floor: 332,
  ground: 394,
  ridge: 106,
  door: 584,
  window: { width: 52, height: 88, top: 214 },
} as const;

/** The fewest and the most groups the building has room for. */
export const WINDOWS_MIN = 3;
export const WINDOWS_MAX = 7;

/** The middle of each window, left to right: one each side of the porch, the rest along the side. */
export function windowsAt(count: number): number[] {
  const side = count - 2;
  const wall = FRONT.corner - FRONT.left;
  return [
    ...Array.from({ length: side }, (_, i) => Math.round(FRONT.left + (wall * (i + 0.5)) / side)),
    FRONT.door - 109,
    FRONT.door + 109,
  ];
}

/**
 * The windows for a Find your place section, or none when its groups do not fit the building. The ids
 * are the ones the section gives its groups, so a window goes to its group.
 */
export function groupWindows(
  groups: (FypShape & { windowScene?: string | null })[] | null | undefined,
): GroupWindow[] {
  const kept = keptGroups(groups ?? []);
  if (kept.length < WINDOWS_MIN || kept.length > WINDOWS_MAX) return [];
  const ids = fypIds(kept);
  return kept.map((g, i) => ({
    id: ids[i].group,
    title: plain(g.title),
    scene: WINDOW_SCENES.find((s) => s.value === g.windowScene)?.value ?? 'people',
  }));
}

/**
 * The lit rooms of the church at dusk, behind Home's welcome: the groups of the Ministries page in the
 * same windows as over there, or six plain lights when that page has no groups the building can hold.
 */
export function roomsAtDusk(groups: Parameters<typeof groupWindows>[0]): GroupWindow[] {
  const rooms = groupWindows(groups);
  if (rooms.length) return rooms;
  return Array.from({ length: 6 }, (_, i) => ({ id: `light-${i + 1}`, title: '', scene: 'empty' }));
}

/** The same "random" numbers every time, so a tree is the same tree in every build. */
function dice(seed: number): () => number {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

/** A tree's crown in leaves, as one path for each of five colours. `blobs` are the circles it fills
 *  (x, y, radius, from the foot of the trunk); `seen` says which leaves are not behind the building. */
export function leaves(
  foot: [number, number],
  size: number,
  seed: number,
  blobs: [number, number, number][],
  seen: (x: number, y: number) => boolean,
): string[] {
  const roll = dice(seed);
  const tones = [0, 1, 1, 2, 3, 3, 4];
  const out = ['', '', '', '', ''];
  const gap = 10.5;
  for (let row = 0; row < 14; row++) {
    for (let col = 0; col < 16; col++) {
      const x = -80 + col * gap + (row % 2 ? gap / 2 : 0) + (roll() - 0.5) * 5;
      const y = -140 + row * gap + (roll() - 0.5) * 5;
      const turn = roll() * Math.PI;
      const long = (5.6 + roll() * 2.6) * size;
      const wide = (4.1 + roll() * 2.2) * size;
      const tone = tones[Math.floor(roll() * tones.length)];
      const at = [foot[0] + x * size, foot[1] + y * size];
      if (!blobs.some(([bx, by, r]) => Math.hypot(x - bx, y - by) < r) || !seen(at[0], at[1]))
        continue;
      const [ux, uy] = [Math.cos(turn), Math.sin(turn)];
      // Tip to tip, bowed out on one side and back on the other, to the nearest tenth.
      const t = (v: number) => Math.round(v * 10) / 10;
      const to = (s: number, w: number) => `${t(ux * s - uy * w)} ${t(uy * s + ux * w)}`;
      out[tone] +=
        `M${t(at[0] - ux * long)} ${t(at[1] - uy * long)}` +
        `q${to(long, -wide)} ${to(2 * long, 0)}q${to(-long, wide)} ${to(-2 * long, 0)}`;
    }
  }
  return out;
}

/** A far row of trees on the horizon, round tops of different heights, `width` long. It ends as it
 *  starts, so it can be set down again beside itself and the join cannot be seen. */
export function treeline(width: number, seed: number, low: number, high: number): string {
  const roll = dice(seed);
  const tops: [number, number][] = [];
  let x = 0;
  while (x < width) {
    const w = Math.min(Math.round(24 + roll() * 40), width - x);
    // A sliver left over at the end goes to the tree before it.
    if (width - x - w < 20) tops.push([width - x, Math.round(low + roll() * (high - low))]);
    else tops.push([w, Math.round(low + roll() * (high - low))]);
    x += tops[tops.length - 1][0];
  }
  const crowns = tops.map(([w, h]) => `a${w / 2} ${h} 0 0 1 ${w} 0`).join('');
  return `M0 ${FRONT.ground}v${-Math.round(low / 2)}${crowns}v${Math.round(low / 2)}z`;
}
