// Safe to edit by hand
// =============================================================================
// The drawn map on Plan your visit: real road shapes, made once (2027-01-02)
// =============================================================================
// Turns one saved answer from OpenStreetMap into the few simplified lines MapBlock.astro draws, so
// the page loads nothing from a map service. Run it again only if a road moves:
//
//   1. Save the answer to the query below (https://overpass-api.de/api/interpreter) as a file.
//   2. node scripts/church-map.mjs <that file>        prints each route, road by road
//      node scripts/church-map.mjs <that file> --write   writes src/data/church-map.ts
//
//   [out:json];
//   ( way["highway"]["ref"~"(^|;) ?SR ?129($|;)"](39.31,-84.85,39.56,-84.48);
//     way["highway"]["ref"~"(^|;) ?US ?27($|;)"](39.31,-84.85,39.56,-84.48);
//     way["highway"]["ref"~"(^|;) ?US ?127($|;)"](39.31,-84.85,39.56,-84.48);
//     way["waterway"="river"]["name"~"Great Miami"](39.31,-84.62,39.56,-84.45); );
//   out tags geom;
//
// Each route is the shortest way along the roads the church's own directions name, so the drawing
// can be checked against the words. The church's pin comes from the county's house numbers along
// Hamilton-Scipio Road. Map data: OpenStreetMap contributors (ODbL); the page says so under the map.
import { readFileSync, writeFileSync } from 'node:fs';

const [file, flag] = process.argv.slice(2);
if (!file) {
  console.error('Usage: node scripts/church-map.mjs <saved answer.json> [--write]');
  process.exit(1);
}
const answer = JSON.parse(readFileSync(file, 'utf8')).elements.filter((e) => e.type === 'way');
const ways = answer.filter((e) => e.tags?.highway);
const rivers = answer.filter((e) => e.tags?.waterway);

// ── Places, and the two pictures they are drawn in ───────────────────────────
const at = (lat, lon) => ({ lat, lon });
const STREET = '4241 Hamilton-Scipio Road';
const CHURCH = at(39.39118, -84.6984);
const TOWNS = {
  oxford: at(39.50735, -84.7306),
  hamilton: at(39.39955, -84.5613),
  fairfield: at(39.3459, -84.5605),
};
const JUNCTION = at(39.3917, -84.6542); // US 27 and 129, by the BP
const TURN = at(39.38763, -84.65534); // the next light: High Street, which is 129 west
const BP = at(39.39148, -84.65463);

const RAD = Math.PI / 180;
const EAST = 6371008.8 * RAD * Math.cos(39.42 * RAD); // metres in one degree of longitude here
const NORTH = 6371008.8 * RAD;
const metres = (a, b) => Math.hypot((b.lon - a.lon) * EAST, (b.lat - a.lat) * NORTH);
/** A picture: its north-west corner, its size in units, and how many metres one unit is. */
const picture = (nw, width, height, unit) => ({
  width,
  height,
  put: (p) => [((p.lon - nw.lon) * EAST) / unit, ((nw.lat - p.lat) * NORTH) / unit],
});
const AREA = picture(at(39.5255, -84.7755), 840, 880, 25);
const CLOSE = picture(at(39.39405, -84.65925), 400, 400, 2);

// ── Roads as a graph, and the shortest way along them ────────────────────────
const key = (p) => `${p.lat.toFixed(7)},${p.lon.toFixed(7)}`;
const refs = (w) => (w.tags.ref ?? '').split(';').map((r) => r.trim());
function graph(...names) {
  const g = new Map();
  const join = (a, b) => {
    if (!g.has(key(a))) g.set(key(a), { p: a, to: [] });
    g.get(key(a)).to.push([key(b), metres(a, b)]);
  };
  for (const w of ways) {
    if (!refs(w).some((r) => names.includes(r))) continue;
    w.geometry.forEach((p, i) => {
      if (!i) return;
      join(w.geometry[i - 1], p);
      join(p, w.geometry[i - 1]);
    });
  }
  return g;
}
function nearest(g, p) {
  return [...g].reduce(
    (best, [k, n]) => (metres(n.p, p) < best[1] ? [k, metres(n.p, p)] : best),
    ['', Infinity],
  )[0];
}
function along(g, from, to) {
  const [start, end] = [nearest(g, from), nearest(g, to)];
  const far = new Map([[start, 0]]);
  const before = new Map();
  const open = new Set([start]);
  while (open.size) {
    const k = [...open].reduce((a, b) => (far.get(b) < far.get(a) ? b : a));
    if (k === end) break;
    open.delete(k);
    for (const [next, m] of g.get(k).to) {
      if (far.get(k) + m >= (far.get(next) ?? Infinity)) continue;
      far.set(next, far.get(k) + m);
      before.set(next, k);
      open.add(next);
    }
  }
  if (!far.has(end)) throw new Error('These roads do not meet.');
  const line = [end];
  while (line[0] !== start) line.unshift(before.get(line[0]));
  return line.map((k) => g.get(k).p);
}

// ── Fewer points, as path data ───────────────────────────────────────────────
function simplify(pts, slack) {
  if (pts.length < 3) return pts;
  const [[ax, ay], [bx, by]] = [pts[0], pts.at(-1)];
  const length = Math.hypot(bx - ax, by - ay) || 1;
  let worst = 0;
  let split = 0;
  pts.forEach(([x, y], i) => {
    const off = Math.abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / length;
    if (off > worst) [worst, split] = [off, i];
  });
  if (worst <= slack) return [pts[0], pts.at(-1)];
  return [
    ...simplify(pts.slice(0, split + 1), slack).slice(0, -1),
    ...simplify(pts.slice(split), slack),
  ];
}
const d = (pic, line, slack) =>
  simplify(line.map(pic.put), slack)
    .map(([x, y], i) => `${i ? 'L' : 'M'}${Math.round(x)} ${Math.round(y)}`)
    .join('');
const close = (line) =>
  d(
    CLOSE,
    line.filter((p) => metres(p, JUNCTION) < 900),
    1.5,
  );
const spot = (pic, p) => pic.put(p).map(Math.round);

const ROUTES = {
  oxford: along(graph('US 27', 'SR 129'), TOWNS.oxford, CHURCH),
  hamilton: along(graph('SR 129'), TOWNS.hamilton, CHURCH),
  fairfield: along(graph('US 127', 'SR 129'), TOWNS.fairfield, CHURCH),
};
const ROADS = {
  27: along(graph('US 27'), at(39.549, -84.7955), at(39.3096, -84.63)),
  // In two pieces: the roundabout north of Seven Mile carries no road number.
  127: [
    ...along(graph('US 127'), at(39.3099, -84.556), at(39.5111, -84.6093)),
    ...along(graph('US 127'), at(39.51138, -84.6092), at(39.5479, -84.642)),
  ],
  129: along(graph('SR 129'), at(39.392, -84.8174), at(39.3885, -84.48)),
};

/** The river as one line, kept to what the picture shows. */
const inArea = ([x, y]) => x > -60 && x < AREA.width + 60 && y > -60 && y < AREA.height + 60;
const river = rivers
  .map((w) => w.geometry.filter((p) => inArea(AREA.put(p))))
  .filter((line) => line.length > 30)
  .map((line) => d(AREA, line, 3))
  .join('');

// ── Road by road, to read against the church's directions ────────────────────
for (const [town, line] of Object.entries(ROUTES)) {
  const legs = [];
  for (let i = 1; i < line.length; i++) {
    const pair = [key(line[i - 1]), key(line[i])];
    const way = ways.find((w) =>
      w.geometry.some((p, j) => {
        const step = j && [key(w.geometry[j - 1]), key(p)];
        return step && pair.every((k) => step.includes(k)) && pair[0] !== pair[1];
      }),
    );
    const name = `${way?.tags.ref} ${way?.tags.name}`;
    if (legs.at(-1)?.name !== name) legs.push({ name, m: 0 });
    legs.at(-1).m += metres(line[i - 1], line[i]);
  }
  console.log(
    `From ${town}: ${legs.map((l) => `${l.name} ${(l.m / 1609.344).toFixed(1)} mi`).join(', ')}`,
  );
}

const quote = (o) =>
  Object.entries(o)
    .map(
      ([k, v]) =>
        `    ${/^\d/.test(k) ? `'${k}'` : k}: ${typeof v === 'string' ? `'${v}'` : `[${v.join(', ')}]`},`,
    )
    .join('\n');
const each = (o, f) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, f(v)]));
const out = `// Generated by scripts/church-map.mjs. Do not edit: run the script again.
// The roads to the church, simplified. Map data: OpenStreetMap contributors (ODbL).

/** The whole drive: Oxford at the top, Fairfield at the bottom right. One unit is 25 metres. */
export const churchMap = {
  width: ${AREA.width},
  height: ${AREA.height},
  /** The address the pin stands for. If Church facts says another, MapRoads.astro draws nothing. */
  street: '${STREET}',
  church: [${spot(AREA, CHURCH).join(', ')}],
  junction: [${spot(AREA, JUNCTION).join(', ')}],
  towns: {
${quote(each(TOWNS, (p) => spot(AREA, p)))}
  },
  river: '${river}',
  roads: {
${quote(each(ROADS, (l) => d(AREA, l, 1)))}
  },
  routes: {
${quote(each(ROUTES, (l) => d(AREA, l, 1)))}
  },
} as const;

/** The one confusing spot, close up: 27 and 129 share a street for two lights. One unit is 2 metres. */
export const churchMapClose = {
  width: ${CLOSE.width},
  height: ${CLOSE.height},
  junction: [${spot(CLOSE, JUNCTION).join(', ')}],
  turn: [${spot(CLOSE, TURN).join(', ')}],
  bp: [${spot(CLOSE, BP).join(', ')}],
  roads: {
${quote(each({ 27: ROADS[27], 129: ROADS[129] }, close))}
  },
  routes: {
${quote(each(ROUTES, close))}
  },
} as const;

export type ChurchMapTown = keyof typeof churchMap.towns;
`;
if (flag === '--write') {
  writeFileSync(new URL('../src/data/church-map.ts', import.meta.url), out);
  console.log('Wrote src/data/church-map.ts');
} else if (flag === '--print') console.log(out);
