// Safe to edit by hand
// =============================================================================
// /api/studio/youtube-latest/ - the channel's newest videos (Auburn only, 2026-12-12)
// =============================================================================
// Feeds the "New sermon from the livestream" button on the Studio's This Sunday
// board. Guarded like /api/studio/messages/: same origin and a signed-in Studio
// member, checked before anything is read or fetched. The channel id is the one
// in Site settings > Church facts (public data), and the feed is YouTube's
// keyless channel feed. Nothing is stored. Logic and tests: src/lib/youtube-feed.ts.
// =============================================================================
import type { APIRoute } from 'astro';
import { handleYoutubeLatest } from '@/lib/youtube-feed';
import { bearerToken, isSameOrigin, verifyStudioUser } from '@/lib/studio-auth';
import { sanityFetch } from '@/lib/sanity';

export const prerender = false;

export const GET: APIRoute = ({ request }) =>
  handleYoutubeLatest(request, {
    sameOrigin: isSameOrigin,
    verify: (req) => verifyStudioUser(bearerToken(req), import.meta.env.PUBLIC_SANITY_PROJECT_ID),
    channelId: () =>
      sanityFetch<string | null>(`*[_type == "siteSettings"][0].youtubeChannelId`, undefined, null),
    fetchFeed: async (url) => {
      const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
      return res.ok ? await res.text() : null;
    },
    now: () => new Date(),
  });
