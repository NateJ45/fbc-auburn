// Safe to edit by hand
// The public site installs as an app (Auburn's fork, 2026-12-13).
// The starter writes /site.webmanifest with display: browser (generate-favicons.mjs),
// which makes Chrome say "This app cannot be installed". Auburn chose to be installable,
// so public/site.webmanifest is Auburn's own copy. This test fails if a rerun of
// generate-favicons.mjs (or apply-brand) quietly puts the starter's version back.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

const root = process.cwd();
const m = JSON.parse(readFileSync(join(root, 'public/site.webmanifest'), 'utf8'));

describe('public/site.webmanifest', () => {
  it('opens as an app, so phones offer Install', () => {
    assert.ok(['standalone', 'fullscreen', 'minimal-ui'].includes(m.display), m.display);
    assert.equal(m.start_url, '/');
    assert.equal(m.scope, '/');
    assert.equal(m.id, '/');
    assert.ok(m.name && m.short_name);
    assert.ok(m.short_name.length <= 12, 'short_name fits under a home-screen icon');
  });

  it('lists a 192 and a 512 icon, plus a maskable one, all present in public/', () => {
    const sizes = m.icons.map((i: { sizes: string }) => i.sizes);
    assert.ok(sizes.includes('192x192') && sizes.includes('512x512'));
    assert.ok(m.icons.some((i: { purpose?: string }) => i.purpose === 'maskable'));
    for (const i of m.icons) assert.ok(existsSync(join(root, 'public', i.src)), i.src);
  });

  it('uses the paper colour the page already paints, not the starter navy', () => {
    assert.equal(m.theme_color, '#FBF6EF');
    assert.equal(m.background_color, '#FBF6EF');
  });
});
