// Safe to edit by hand
// =============================================================================
// /api/rota/respond/ - a volunteer's "Yes, I'll be there" or "Can't make it" (2026-12-13)
// =============================================================================
// The two links in the rota reminder email (src/lib/studio-rota.ts). GET shows the
// role, the date and two buttons and changes nothing (a mail scanner that opens the
// link answers for nobody); the buttons POST the same signed link. No sign-in: the
// signed, expiring link (MAIL_SECRET) is the proof, and it answers only for its own
// slot. Never shows anyone else on the rota. Rules: src/lib/rota-respond.ts.
// =============================================================================
import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { site } from '@/data/site';
import type { D1Database } from '@/lib/mail-db';
import { secretUsable } from '@/lib/mail-token';
import { handleRotaRespond } from '@/lib/rota-respond';

export const prerender = false;

const handler: APIRoute = async ({ request }) => {
  const e = env as unknown as { CONTACT_DB?: D1Database; MAIL_SECRET?: string };
  return handleRotaRespond(request, {
    db: e.CONTACT_DB ?? null,
    secret: secretUsable(e.MAIL_SECRET) ? e.MAIL_SECRET : null,
    siteName: site.name,
  });
};

export const GET = handler;
export const POST = handler;
