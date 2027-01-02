import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { forgetKept, kept } from './kept.ts';

test('asks once, and again after it is told to forget', async () => {
  let asked = 0;
  const read = kept(async () => ++asked);
  assert.equal(await read(), 1);
  assert.equal(await read(), 1);
  read.forget();
  assert.equal(await read(), 2);
  forgetKept(60_000); // only what is older than a minute
  assert.equal(await read(), 2);
  forgetKept();
  assert.equal(await read(), 3);
});

test('keeps an empty answer too', async () => {
  let asked = 0;
  const read = kept(async () => {
    asked++;
    return null;
  });
  await read();
  await read();
  assert.equal(asked, 1);
});

test('a visit called off half way does not take the next one with it', async () => {
  let asked = 0;
  const read = kept(() =>
    asked++ ? Promise.resolve('the events') : new Promise<string>(() => {}),
  );
  void read(); // the one that never comes back
  assert.equal(await read(), 'the events');
});

test('a read that fails is asked again', async () => {
  let asked = 0;
  const read = kept(async () => {
    if (!asked++) throw new Error('down');
    return 'up';
  });
  await assert.rejects(read());
  assert.equal(await read(), 'up');
});

test('no promise is kept between visits in src/lib', () => {
  // The search box's two are in the visitor's own browser, where there is only one visit. The private
  // pages' one is the starter's file, and only its test page uses it.
  const held = readdirSync('src/lib')
    .filter(
      (f) => f.endsWith('.ts') && !/\.test\.ts$|-client\.ts$|^private-pages-server\.ts$/.test(f),
    )
    .filter((f) => /^(let|var) \w+: Promise</m.test(readFileSync(`src/lib/${f}`, 'utf8')));
  assert.deepEqual(held, []);
});
