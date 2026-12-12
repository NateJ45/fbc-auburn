// The Studio's youtube-latest route logic (src/lib/youtube-feed.ts): the feed's shape,
// scheduled streams left out, the channel id check and the auth order.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  feedUrl,
  handleYoutubeLatest,
  isChannelId,
  latestVideos,
  type YoutubeLatestDeps,
} from './youtube-feed.ts';

const CHANNEL = 'UCabcdefghijklmnopqrstuv';

const entry = (id: string, title: string, published: string, views: number) => `
  <entry>
    <id>yt:video:${id}</id>
    <yt:videoId>${id}</yt:videoId>
    <title>${title}</title>
    <published>${published}</published>
    <media:group><media:community><media:statistics views="${views}"/></media:community></media:group>
  </entry>`;

const XML = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns:yt="http://www.youtube.com/xml/schemas/2015" xmlns:media="http://search.yahoo.com/mrss/" xmlns="http://www.w3.org/2005/Atom">
  <title>First Baptist Church of Auburn</title>${entry('aaaaaaaaaaa', 'Older &amp; wiser', '2026-12-01T15:00:00+00:00', 40)}${entry('bbbbbbbbbbb', 'The Word Became Flesh', '2026-12-07T15:00:00+00:00', 120)}${entry('ccccccccccc', 'Next week, scheduled', '2026-12-20T15:00:00+00:00', 0)}${entry('ddddddddddd', 'Third one', '2026-11-24T15:00:00+00:00', 15)}${entry('eeeeeeeeeee', 'Fourth one', '2026-11-17T15:00:00+00:00', 15)}
</feed>`;

const NOW = new Date('2026-12-12T17:00:00Z');

describe('latestVideos', () => {
  it('lists the newest first, as plain objects, with the title decoded', () => {
    const v = latestVideos(XML, NOW);
    assert.deepEqual(
      v.map((x) => x.id),
      ['bbbbbbbbbbb', 'aaaaaaaaaaa', 'ddddddddddd'],
    );
    assert.equal(v[1].title, 'Older & wiser');
    assert.equal(v[0].url, 'https://www.youtube.com/watch?v=bbbbbbbbbbb');
    assert.equal(v[0].published, '2026-12-07T15:00:00+00:00');
  });
  it('leaves out a stream that has not started (no views, or still ahead)', () => {
    assert.ok(!latestVideos(XML, NOW, 10).some((x) => x.id === 'ccccccccccc'));
  });
  it('honours the limit', () => {
    assert.equal(latestVideos(XML, NOW, 1).length, 1);
    assert.equal(latestVideos(XML, NOW, 10).length, 4);
  });
  it('answers an empty list for nothing or for something that is not a feed', () => {
    assert.deepEqual(latestVideos('', NOW), []);
    assert.deepEqual(latestVideos(null, NOW), []);
    assert.deepEqual(latestVideos('<html>not a feed</html>', NOW), []);
  });
});

describe('channel ids', () => {
  it('accepts UC plus 22 characters', () => {
    assert.ok(isChannelId(CHANNEL));
    assert.ok(!isChannelId('UCshort'));
    assert.ok(!isChannelId(null));
    assert.ok(!isChannelId('XX' + CHANNEL.slice(2)));
  });
  it('builds the keyless feed address', () => {
    assert.equal(
      feedUrl(CHANNEL),
      `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL}`,
    );
  });
});

describe('handleYoutubeLatest', () => {
  const calls: string[] = [];
  const deps = (over: Partial<YoutubeLatestDeps> = {}): YoutubeLatestDeps => ({
    sameOrigin: () => true,
    verify: async () => ({ id: 'u1' }),
    channelId: async () => CHANNEL,
    fetchFeed: async (url) => {
      calls.push(url);
      return XML;
    },
    now: () => NOW,
    ...over,
  });
  const get = () => new Request('https://example.org/api/studio/youtube-latest/');

  it('refuses another origin before it checks anyone or fetches anything', async () => {
    calls.length = 0;
    let verified = false;
    const res = await handleYoutubeLatest(
      get(),
      deps({
        sameOrigin: () => false,
        verify: async () => {
          verified = true;
          return {};
        },
      }),
    );
    assert.equal(res.status, 403);
    assert.equal(verified, false);
    assert.equal(calls.length, 0);
  });
  it('refuses someone who is not signed in, without fetching', async () => {
    calls.length = 0;
    const res = await handleYoutubeLatest(get(), deps({ verify: async () => null }));
    assert.equal(res.status, 401);
    assert.equal(calls.length, 0);
  });
  it('refuses any method but GET', async () => {
    const res = await handleYoutubeLatest(
      new Request('https://example.org/x', { method: 'POST' }),
      deps(),
    );
    assert.equal(res.status, 405);
  });
  it('says "not set up" when there is no channel id, without calling YouTube', async () => {
    calls.length = 0;
    const res = await handleYoutubeLatest(get(), deps({ channelId: async () => null }));
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.configured, false);
    assert.equal(calls.length, 0);
  });
  it('returns the newest videos', async () => {
    calls.length = 0;
    const res = await handleYoutubeLatest(get(), deps());
    const body = await res.json();
    assert.equal(body.configured, true);
    assert.equal(body.videos[0].id, 'bbbbbbbbbbb');
    assert.equal(calls[0], feedUrl(CHANNEL));
    assert.equal(res.headers.get('Cache-Control'), 'no-store');
  });
  it('fails calmly when YouTube does not answer', async () => {
    const res = await handleYoutubeLatest(get(), deps({ fetchFeed: async () => null }));
    assert.equal(res.status, 502);
    assert.equal((await res.json()).ok, false);
  });
  it('fails calmly when the feed throws or the settings cannot be read', async () => {
    const thrown = await handleYoutubeLatest(
      get(),
      deps({
        fetchFeed: async () => {
          throw new Error('network');
        },
      }),
    );
    assert.equal(thrown.status, 502);
    const noSettings = await handleYoutubeLatest(
      get(),
      deps({
        channelId: async () => {
          throw new Error('x');
        },
      }),
    );
    assert.equal(noSettings.status, 502);
  });
});
