// NOT PORTABLE: Auburn's copy of the starter's test (card 249). The starter's also checks the set in
// studioInterface.config.ts, which this site does not have; this one checks studioArt.ts instead.
// The Studio's large drawings: no set changes nothing, and a set is complete.
import { afterEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { artFile, artFiles, largeArt, largeArtFrom, setLargeArt } from './studio-large-art.ts';
import { STUDIO_ART } from '../sanity/studioArt.ts';

afterEach(() => setLargeArt(undefined));

describe('choosing a drawing', () => {
  it('has nothing for any moment until a site gives it a set', () => {
    assert.equal(largeArt('home'), null);
    assert.equal(largeArt('empty', 'event'), null);
  });

  it('takes a set handed over directly, for a site without the interface', () => {
    setLargeArt(largeArtFrom('/art/', ['home']));
    assert.equal(largeArt('home')?.dark, '/art/home-dark.svg');
  });

  it("shows a type's own drawing on its empty list only", () => {
    const set = largeArtFrom('/art', ['empty', 'done'], { event: 'events' });
    assert.equal(largeArt('empty', 'event', set)?.light, '/art/events-light.svg');
    assert.equal(largeArt('empty', 'page', set)?.light, '/art/empty-light.svg');
    assert.equal(largeArt('empty', undefined, set)?.light, '/art/empty-light.svg');
    assert.equal(largeArt('done', 'event', set)?.light, '/art/done-light.svg');
  });

  it('uses the file drawn for the size and the scheme', () => {
    const f = artFiles('/art', 'rest');
    assert.equal(artFile(f, 'light', false), '/art/rest-light.svg');
    assert.equal(artFile(f, 'dark', false), '/art/rest-dark.svg');
    assert.equal(artFile(f, 'light', true), '/art/rest-light-small.svg');
    assert.equal(artFile(f, 'dark', true), '/art/rest-dark-small.svg');
  });
});

// A site keeps its drawings in public/studio-art/large/. The starter has none.
const FOLDER = resolve(import.meta.dirname, '../../public/studio-art/large');
const MAX_BYTES = 16 * 1024;

describe("the site's own drawings", { skip: !existsSync(FOLDER) && 'this site has none' }, () => {
  const files = existsSync(FOLDER) ? readdirSync(FOLDER).filter((f) => f.endsWith('.svg')) : [];

  it('is the set studioArt.ts names, every object shown somewhere', () => {
    const { lists = {}, ...moments } = STUDIO_ART;
    const named = [...Object.values(moments), ...Object.values(lists)].flatMap((o) =>
      Object.values(o as object).map((p) => String(p).split('/').pop()),
    );
    assert.deepEqual([...new Set(named)].sort(), [...files].sort());
  });

  it('gives a list its own drawing only for a document type that exists', () => {
    const types = resolve(import.meta.dirname, '../sanity/schemaTypes');
    const schema = readdirSync(types)
      .filter((f) => f.endsWith('.ts'))
      .map((f) => readFileSync(join(types, f), 'utf8'))
      .join('\n');
    for (const type of Object.keys(STUDIO_ART.lists ?? {}))
      assert.match(schema, new RegExp(`name: '${type}',\\s+title`), `no document type "${type}"`);
  });

  it('each object has all four files', () => {
    const objects = new Set(files.map((f) => f.replace(/-(light|dark)(-small)?\.svg$/, '')));
    for (const o of objects)
      for (const cut of ['light', 'dark', 'light-small', 'dark-small'])
        assert.ok(files.includes(`${o}-${cut}.svg`), `${o}-${cut}.svg is missing`);
  });

  it('each file is a small, plain picture', () => {
    for (const f of files) {
      const svg = readFileSync(join(FOLDER, f), 'utf8');
      assert.ok(Buffer.byteLength(svg) <= MAX_BYTES, `${f} is over ${MAX_BYTES / 1024} KB`);
      assert.match(svg, /<svg[^>]*\sviewBox=/, `${f} has no viewBox`);
      assert.doesNotMatch(
        svg,
        /<script|<foreignObject|\son\w+=/i,
        `${f} holds more than a picture`,
      );
    }
  });
});
