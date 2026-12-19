// Safe to edit by hand
// =============================================================================
// The "Kinds of section" guides list every kind of section, once (2026-12-19)
// =============================================================================
// src/sanity/guides/sections.ts draws its tables from SECTION_CATALOG, so names cannot go out of
// date. What can: a new kind of section that no page lists, or a group whose guide says it holds
// something the Add a section window files elsewhere. Both fail here.
// =============================================================================
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { guides } from '../sanity/guides/content.ts';
import { SECTION_GROUPS } from '../sanity/guides/sections.ts';
import { blocksOf } from './guide-wiki.ts';
import { SECTION_CATALOG } from './section-picker.ts';

const listed: string[] = Object.values(SECTION_GROUPS).flat();

describe('Kinds of section', () => {
  it('lists every kind once, and nothing that is gone', () => {
    assert.deepEqual([...listed].sort(), Object.keys(SECTION_CATALOG).sort());
    assert.equal(new Set(listed).size, listed.length);
  });

  it('has a page that shows each group', () => {
    const shown = new Set(
      guides
        .flatMap((g) => blocksOf(g))
        .flatMap((b) => (b.kind === 'table' ? b.rows.map((r) => r[0]) : [])),
    );
    for (const type of listed)
      assert.ok(shown.has(`\`${SECTION_CATALOG[type].name}\``), `${type} is on no page`);
  });

  it('files each kind where the Add a section window does', () => {
    // The groups sit in three schema files that import sanity, so they are read as text.
    const files = ['sections', 'churchSections', 'auburnSections', 'builderSections'].map((f) =>
      readFileSync(new URL(`../sanity/schemaTypes/${f}.ts`, import.meta.url), 'utf8'),
    );
    const groupOf = new Map<string, string>();
    for (const text of files)
      for (const m of text.matchAll(/title: '([^']+)',\s*of: \[([^\]]*)\]/g))
        for (const t of m[2].matchAll(/'(\w+Section)'/g)) groupOf.set(t[1], m[1]);
    assert.ok(groupOf.size > 40, `only ${groupOf.size} kinds read from the schema`);
    for (const [group, types] of Object.entries(SECTION_GROUPS))
      for (const t of types)
        if (groupOf.has(t)) assert.equal(group, groupOf.get(t), `${t} is under another group`);
  });
});
