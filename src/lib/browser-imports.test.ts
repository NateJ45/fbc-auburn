// What a visitor's browser is sent (2027-01-02). Every <script> in an .astro file and every island is
// bundled with whatever it imports, and with whatever that imports in turn. Three times in one night a
// script asked church-facts.ts for one small function and every visitor to Plan your visit was sent the
// whole file; tests/page-weight.spec.ts noticed, half an hour into a CI run. This follows the same
// imports in a second and names the chain.
//
// If it fails: give the script's function a small file of its own that does not read Church facts, as
// church-clock.ts, live-clock.ts and plain.ts are.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SRC = fileURLToPath(new URL('../', import.meta.url));

/** Files for the build and the Studio only. */
const BUILD_ONLY = ['lib/church-facts.ts', 'lib/church-data.ts', 'lib/queries.ts'];

const files = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? files(join(dir, e.name)) : [join(dir, e.name)],
  );
const short = (file: string) => relative(SRC, file).replace(/\\/g, '/');

/** A module this repo owns, or null for a package, a stylesheet or a picture. */
function find(spec: string, from: string): string | null {
  const base = spec.startsWith('@/')
    ? join(SRC, spec.slice(2))
    : spec.startsWith('.')
      ? resolve(from, spec)
      : null;
  if (!base) return null;
  for (const end of ['', '.ts', '.tsx', '.js', '/index.ts', '/index.tsx'])
    if (
      /\.(ts|tsx|js)$/.test(base + end) &&
      existsSync(base + end) &&
      statSync(base + end).isFile()
    )
      return base + end;
  return null;
}

/** What a piece of code loads when it runs: everything but its type-only imports. */
function imports(code: string): string[] {
  const out: string[] = [];
  const named = /^[ \t]*(?:import|export)\s+(type\s+)?([^'";]*?)\s*from\s*['"]([^'"]+)['"]/gm;
  for (const [, type, names, spec] of code.matchAll(named)) {
    const inside = /^\{([\s\S]*)\}$/.exec(names.trim())?.[1];
    const onlyTypes =
      inside !== undefined &&
      inside
        .split(',')
        .map((n) => n.trim())
        .filter(Boolean)
        .every((n) => n.startsWith('type '));
    if (!type && !onlyTypes) out.push(spec);
  }
  for (const [, spec] of code.matchAll(/^[ \t]*import\s+['"]([^'"]+)['"]/gm)) out.push(spec);
  for (const [, spec] of code.matchAll(/\bimport\(\s*['"]([^'"]+)['"]\s*\)/g)) out.push(spec);
  return out;
}

/** The chain from a start to the first build-only file it reaches, or null. */
function reaches(start: { name: string; code: string; dir: string }): string[] | null {
  const seen = new Set<string>();
  const queue: { code: string; dir: string; chain: string[] }[] = [
    { code: start.code, dir: start.dir, chain: [start.name] },
  ];
  for (let at = queue.shift(); at; at = queue.shift())
    for (const spec of imports(at.code)) {
      const file = find(spec, at.dir);
      if (!file || seen.has(file)) continue;
      seen.add(file);
      const chain = [...at.chain, short(file)];
      if (BUILD_ONLY.includes(short(file))) return chain;
      queue.push({ code: readFileSync(file, 'utf8'), dir: dirname(file), chain });
    }
  return null;
}

/** Everything that starts in a browser: the scripts in .astro files, and the islands they load. */
function starts() {
  const out: { name: string; code: string; dir: string }[] = [];
  for (const file of files(SRC)) {
    if (!file.endsWith('.astro')) continue;
    const text = readFileSync(file, 'utf8');
    const dir = dirname(file);
    for (const [, attrs, code] of text.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g))
      if (!/is:inline|type="application/.test(attrs) && code.trim())
        out.push({ name: `${short(file)} <script>`, code, dir });
    for (const [, tag] of text.matchAll(
      /<([A-Z]\w*)\b[^>]*?\sclient:(?:load|idle|visible|only|media)/g,
    )) {
      const from = new RegExp(
        `import\\s+(?:${tag}|\\{[^}]*\\b${tag}\\b[^}]*\\})\\s+from\\s+['"]([^'"]+)['"]`,
      ).exec(text)?.[1];
      const island = from ? find(from, dir) : null;
      if (island)
        out.push({ name: short(island), code: readFileSync(island, 'utf8'), dir: dirname(island) });
    }
  }
  return out;
}

test('no script on a page brings the whole of Church facts with it', () => {
  const found = starts();
  assert.ok(
    found.length > 40,
    `only ${found.length} scripts found: has the way they are written changed?`,
  );
  const chains = new Set<string>();
  for (const start of found) {
    // The Studio is an editor's page, and it does need them.
    if (/sanity\/|pages\/studio|preview\//.test(start.name)) continue;
    const chain = reaches(start);
    if (chain) chains.add(chain.join(' > '));
  }
  assert.deepEqual([...chains], []);
});

test('the walk sees through a file in between, and past type-only imports', () => {
  const dir = join(SRC, 'lib');
  const from = (code: string) => reaches({ name: 'a script', code, dir });
  assert.deepEqual(from("import { watchPlaces } from './live-service';"), [
    'a script',
    'lib/live-service.ts',
    'lib/church-facts.ts',
  ]);
  assert.equal(from("import type { ChurchFacts } from './church-facts';"), null);
  assert.equal(from("import { type ChurchFacts } from './church-facts';"), null);
  assert.equal(from("import { weekMinutesIn } from '@/lib/live-clock';"), null);
});
