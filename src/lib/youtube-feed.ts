// Safe to edit by hand
// =============================================================================
// The channel's newest videos, for the Studio's "This Sunday" board (2026-12-12)
// =============================================================================
// YouTube publishes a keyless feed for every channel:
//   https://www.youtube.com/feeds/videos.xml?channel_id=<UC...>
// The board's "New sermon from the livestream" button reads it through the
// Worker route /api/studio/youtube-latest/ (a browser cannot read the feed
// itself: YouTube sends no CORS headers). Parsing is the Watch band's own
// (parseYoutubeFeed in church-video.ts); this file adds the channel-id check,
// the shape the board wants, and the route's logic with its checks passed in,
// so youtube-feed.test.ts reaches the auth order and the calm failures without
// a network or a Worker.
//
// Auth order is the Messages inbox's: same origin first, then a signed-in
// Studio member, and only then anything is fetched.
// =============================================================================
import { parseYoutubeFeed } from './church-video.ts';

/** One video as the board lists it. */
export interface FeedVideo {
  id: string;
  title: string;
  /** ISO timestamp, as YouTube wrote it. */
  published: string;
  /** https://www.youtube.com/watch?v=<id> */
  url: string;
}

/** YouTube channel ids: "UC" and 22 more characters. */
export const isChannelId = (value: unknown): value is string =>
  typeof value === 'string' && /^UC[\w-]{22}$/.test(value.trim());

/** The keyless feed for a channel. */
export const feedUrl = (channelId: string): string =>
  `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channelId.trim())}`;

/**
 * The newest `limit` videos in a feed, newest first. Scheduled streams that have not started
 * (0 views, or a publish time still ahead) are left out: they have nothing to turn into a sermon.
 */
export function latestVideos(xml: string | null | undefined, now: Date, limit = 3): FeedVideo[] {
  return parseYoutubeFeed(xml)
    .filter((e) => e.views !== 0 && Date.parse(e.published) <= now.getTime())
    .sort((a, b) => Date.parse(b.published) - Date.parse(a.published))
    .slice(0, Math.max(1, limit))
    .map((e) => ({
      id: e.videoId,
      title: e.title,
      published: e.published,
      url: `https://www.youtube.com/watch?v=${e.videoId}`,
    }));
}

// ── The route ───────────────────────────────────────────────────────────────

export interface YoutubeLatestDeps {
  sameOrigin: (request: Request) => boolean;
  /** A signed-in Studio member, or null. */
  verify: (request: Request) => Promise<unknown | null>;
  /** The channel id from Site settings (published), or null when none is set. */
  channelId: () => Promise<string | null>;
  /** The feed's XML, or null when YouTube did not answer. */
  fetchFeed: (url: string) => Promise<string | null>;
  now: () => Date;
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });

export async function handleYoutubeLatest(
  request: Request,
  deps: YoutubeLatestDeps,
): Promise<Response> {
  if (request.method !== 'GET') return json({ ok: false, error: 'Not allowed.' }, 405);
  if (!deps.sameOrigin(request)) return json({ ok: false, error: 'Not allowed.' }, 403);
  if (!(await deps.verify(request)))
    return json({ ok: false, error: 'Sign in to the Studio again, then try once more.' }, 401);

  let id: string | null = null;
  try {
    id = await deps.channelId();
  } catch {
    return json({ ok: false, error: 'The website could not read the church settings.' }, 502);
  }
  if (!isChannelId(id)) return json({ ok: true, configured: false, videos: [] });

  const xml = await deps.fetchFeed(feedUrl(id)).catch(() => null);
  if (!xml) return json({ ok: false, error: 'YouTube did not answer just now.' }, 502);
  const videos = latestVideos(xml, deps.now());
  return json({ ok: true, configured: true, videos });
}
