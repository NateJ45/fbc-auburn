import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  MEMBER_STORIES_MAX,
  drawableStories,
  hasMemberStories,
  withoutEmptyStories,
} from './member-stories.ts';

const story = (quote: string, name: string) => ({ _key: name, quote, name });

describe('member stories (the "Why I stayed" block)', () => {
  it('draws nothing with no items, or items missing a quote or a name', () => {
    assert.equal(hasMemberStories({}), false);
    assert.equal(hasMemberStories({ items: [] }), false);
    assert.equal(
      hasMemberStories({ items: [story('', 'Ann'), story('Warm people.', '  ')] }),
      false,
    );
    assert.equal(hasMemberStories(null), false);
  });
  it('draws once one story has words and a first name', () => {
    assert.equal(
      hasMemberStories({ items: [story('', 'Ann'), story('Warm people.', 'Bo')] }),
      true,
    );
    assert.deepEqual(
      drawableStories([story('', 'Ann'), story('Warm people.', 'Bo')]).map((s) => s.name),
      ['Bo'],
    );
  });
  it('ignores zero-width characters the preview adds', () => {
    assert.equal(hasMemberStories({ items: [story('​‌', 'Ann')] }), false);
  });
  it('shows at most six', () => {
    const many = Array.from({ length: 9 }, (_, i) => story(`Quote ${i}`, `Name ${i}`));
    assert.equal(drawableStories(many).length, MEMBER_STORIES_MAX);
  });
  it('drops an empty block before the cadence runs and keeps everything else in order', () => {
    const rows = [
      { _type: 'heroSection' },
      { _type: 'memberStoriesSection', items: [] },
      { _type: 'richTextSection' },
      { _type: 'memberStoriesSection', items: [story('Warm people.', 'Bo')] },
    ];
    assert.deepEqual(
      withoutEmptyStories(rows).map((r) => r._type),
      ['heroSection', 'richTextSection', 'memberStoriesSection'],
    );
  });
});
