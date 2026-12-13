// Foundation, edit with care
// =============================================================================
// auburn-worker: FBC Auburn's Worker entry, the shared one plus a cron (2026-12-13)
// =============================================================================
// wrangler.jsonc names THIS file as "main". It hands every request to the shared,
// PORTABLE src/worker.ts (Astro's handler plus video byte ranges, PORTS.md card
// 222) untouched, and adds the one thing that file does not have: a `scheduled`
// handler for the serving rota's daily reminders (src/lib/rota-server.ts,
// docs/agent/studio-rota.md). Kept as its own file so the shared one stays a
// byte-identical copy of the starter's.
//
// The cron itself is in wrangler.jsonc ("triggers"), every day at 14:00 UTC, which
// is 9 or 10 in the morning in Ohio; each run reminds people serving three days
// later (the Rota's setting). The adapter carries it, like "main", into
// dist/server/wrangler.json.
// =============================================================================
import worker from './worker';
import { runScheduledReminders } from './lib/rota-server';

interface ScheduledEventLike {
  scheduledTime: number;
  cron: string;
}
interface ContextLike {
  waitUntil(promise: Promise<unknown>): void;
}

export default {
  fetch: worker.fetch,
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
