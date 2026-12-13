// Foundation, edit with care
// =============================================================================
// /api/studio/rota/ - the Studio's serving rota (FBC Auburn, 2026-12-13)
// =============================================================================
// Protected exactly like /api/studio/contacts/: same origin and a signed-in
// Studio member (src/lib/studio-auth.ts), checked before the database is
// touched, on every method. Kept in the Worker's D1 database (CONTACT_DB,
// migrations/0008_rota.sql and 0009_rota_services.sql), never in Sanity. With no binding or no rota tables it
// answers 503 { configured: false } and the screen says it is not set up yet.
// "Send reminders now" uses the same sender as the daily cron (rota-server.ts).
//
// All the rules are in src/lib/studio-rota.ts and church-rota.ts, where the unit
// tests reach them. docs/agent/studio-rota.md.
// =============================================================================
import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { handleRota } from '@/lib/studio-rota';
import type { D1Database } from '@/lib/mail-db';
import { originOf } from '@/lib/mail-env';
import { reminderDeps } from '@/lib/rota-server';
import { site } from '@/data/site';
import { bearerToken, isSameOrigin, verifyStudioUser } from '@/lib/studio-auth';

export const prerender = false;

const handler: APIRoute = async ({ request }) => {
  const e = env as unknown as { CONTACT_DB?: D1Database };
  const projectId = import.meta.env.PUBLIC_SANITY_PROJECT_ID;
  return handleRota(request, {
    db: e.CONTACT_DB ?? null,
    sameOrigin: isSameOrigin,
    verify: (req) => verifyStudioUser(bearerToken(req), projectId),
    reminders: () => reminderDeps(originOf(request)),
    siteName: site.name,
  });
};

export const GET = handler;
export const POST = handler;
