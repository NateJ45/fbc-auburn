// Foundation, edit with care
// =============================================================================
// auburn-worker: FBC Auburn's Worker entry, the shared one plus two things of our own (2026-12-13)
// =============================================================================
// wrangler.jsonc names THIS file as "main". It hands every request to the shared,
// PORTABLE src/worker.ts (Astro's handler plus video byte ranges, PORTS.md card
// 222) untouched, and adds two things that file does not have: a `scheduled`
// handler for the serving rota's daily reminders (src/lib/rota-server.ts,
// docs/agent/studio-rota.md), and a second look at an address that was not found,
// so /Visit and /planyourvisit still arrive (src/lib/typed-address.ts). Kept as its
// own file so the shared one stays a byte-identical copy of the starter's.
//
// The cron itself is in wrangler.jsonc ("triggers"), every day at 14:00 UTC, which
// is 9 or 10 in the morning in Ohio; each run reminds people serving three days
// later (the Rota's setting). The adapter carries it, like "main", into
// dist/server/wrangler.json.
// =============================================================================
import worker from './worker';
import { runScheduledReminders } from './lib/rota-server';
import { withTypedAddress } from './lib/typed-address';

interface ScheduledEventLike {
  scheduledTime: number;
  cron: string;
}
interface ContextLike {
  waitUntil(promise: Promise<unknown>): void;
}

export default {
  async fetch(...asked: Parameters<typeof worker.fetch>) {
    const [request, env] = asked;
    const answer = await worker.fetch(...asked);
    return withTypedAddress(request, answer, async () => {
      const list = await env.ASSETS?.fetch(new Request(new URL('/sitemap-0.xml', request.url)));
      return list?.ok ? list.text() : '';
    });
  },
  async scheduled(event: ScheduledEventLike, _env: unknown, ctx: ContextLike) {
    ctx.waitUntil(
      runScheduledReminders(new Date(event.scheduledTime)).catch((err: unknown) => {
        console.log(
          `[rota] the reminder run failed: ${err instanceof Error ? err.message : 'unknown'}`,
        );
      }),
    );
  },
};
