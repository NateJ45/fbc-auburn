// Safe to edit by hand
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import {
  ADDRESS_MESSAGE,
  LIVE_ADDRESS_MESSAGE,
  liveAddress,
  newAddress,
  publishedId,
} from './address-rule.ts';

const ctx = (live: string | null | Error, _id = 'drafts.a') =>
  ({
    document: { _id },
    getClient: () => ({
      fetch: async (_q: string, p: { id: string }) => {
        assert.equal(p.id, 'a');
        if (live instanceof Error) throw live;
        return live;
      },
    }),
  }) as never;
const slug = (current?: string) => ({ _type: 'slug', current }) as never;

describe('the last part of a web address', () => {
  it('takes small letters, numbers and dashes, and leaves empty to required()', async () => {
    for (const ok of ['christmas-eve-2026', 'a', undefined]) {
      assert.equal(await newAddress(slug(ok), ctx(new Error('never asked'))), true);
      assert.equal(await liveAddress(slug(ok), ctx(new Error('never asked'))), true);
    }
  });

  it('blocks any other new address', async () => {
    for (const bad of ['Christmas Eve 2026', 'Easter', 'a_b', 'a/b', 'café']) {
      assert.equal(await newAddress(slug(bad), ctx(null)), ADDRESS_MESSAGE);
      assert.equal(await newAddress(slug(bad), ctx('something-else')), ADDRESS_MESSAGE);
      assert.equal(await liveAddress(slug(bad), ctx(null)), true);
    }
  });

  it('only warns about one that is already on the website', async () => {
    assert.equal(await newAddress(slug('Easter'), ctx('Easter')), true);
    assert.equal(await liveAddress(slug('Easter'), ctx('Easter')), LIVE_ADDRESS_MESSAGE);
  });

  it('blocks when the website cannot be read', async () => {
    assert.equal(await newAddress(slug('Easter'), ctx(new Error('offline'))), ADDRESS_MESSAGE);
  });

  it('finds the published document behind a draft or a scheduled version', () => {
    assert.deepEqual(['a', 'drafts.a', 'versions.r1.a'].map(publishedId), ['a', 'a', 'a']);
  });

  it('is on every slug field', () => {
    const dir = new URL('../sanity/schemaTypes/', import.meta.url);
    for (const file of readdirSync(dir).filter((f) => f.endsWith('.ts'))) {
      const fields = readFileSync(new URL(file, dir), 'utf8').split("type: 'slug'").slice(1);
      for (const rest of fields) {
        const field = rest.split('defineField(')[0];
        assert.ok(
          /validation: (optionalA|a)ddressRules|\[a-z0-9-\]/.test(field),
          `${file}: a slug field has no address rule`,
        );
      }
    }
  });
});
