import assert from 'node:assert/strict';
import { test } from 'node:test';
import { END_SCENES, endScene } from './end-scene.ts';

test('a button that goes to Contact gets the coffee, any other gets the door', () => {
  assert.equal(endScene(undefined, '/contact/'), 'coffee');
  assert.equal(endScene(null, '/contact/?topic=question'), 'coffee');
  assert.equal(endScene('', '/contact'), 'coffee');
  assert.equal(endScene(undefined, '/plan-your-visit/'), 'door');
  assert.equal(endScene(undefined, '/contacts-list/'), 'door');
  assert.equal(endScene(undefined, undefined), 'door');
});

test("the editor's own choice wins, and none means none", () => {
  assert.equal(endScene('door', '/contact/'), 'door');
  assert.equal(endScene('coffee', '/plan-your-visit/'), 'coffee');
  assert.equal(endScene('none', '/contact/'), null);
});

test('every choice in the Studio is one this file answers', () => {
  for (const { value } of END_SCENES)
    assert.equal(endScene(value, '/'), value === 'none' ? null : value);
});
