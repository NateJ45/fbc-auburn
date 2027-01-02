import assert from 'node:assert/strict';
import { test } from 'node:test';
import { showsPicture } from './page-pictures.ts';

const building = { asset: { _ref: 'image-abc-682x682-jpg' } };

test('finds the picture wherever a block holds it, as a reference or opened out', () => {
  assert.equal(showsPicture([{ image: building }], building), true);
  assert.equal(
    showsPicture([{ steps: [{ photo: { asset: { _id: 'image-abc-682x682-jpg' } } }] }], building),
    true,
  );
  assert.equal(
    showsPicture([{ image: { asset: { _ref: 'image-xyz-1x1-jpg' } } }], building),
    false,
  );
});

test('no content or no picture is simply no', () => {
  assert.equal(showsPicture(undefined, building), false);
  assert.equal(showsPicture([{ image: building }], null), false);
  assert.equal(showsPicture([{ image: building }], { asset: null }), false);
});
