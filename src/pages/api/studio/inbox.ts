// Foundation, edit with care
// =============================================================================
// /api/studio/inbox/ - the Studio's one Inbox (FBC Auburn, 2026-12-13)
// =============================================================================
// Protected exactly like /api/studio/requests/: same origin and a signed-in
// Studio member (src/lib/studio-auth.ts), checked before the database is
// touched, on every method, including GET (these are people's names and words).
// Kept in the Worker's D1 database (CONTACT_DB, migrations/0007_contacts.sql),
// never in Sanity. With no binding or no contacts table it answers 503
// { configured: false } and the screen says it is not set up yet.
// Messages, form replies, prayer requests (never their words), RSVPs and team
// requests, each with a status, an assignee and a private note.
//
// All the rules are in src/lib/studio-inbox.ts, where the unit tests reach them.
// =============================================================================
import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { handleInbox } from '@/lib/studio-inbox';
import type { D1Database } from '@/lib/mail-db';
import { listAssignees } from '@/lib/studio-assignees';
import { bearerToken, isSameOrigin, verifyStudioUser } from '@/lib/studio-auth';

export const prerender = false;

const handler: APIRoute = async ({ request }) => {
  const e = env as unknown as { CONTACT_DB?: D1Database; SANITY_MEMBERS_TOKEN?: string };
  const projectId = import.meta.env.PUBLIC_SANITY_PROJECT_ID;
  return handleInbox(request, {
    db: e.CONTACT_DB ?? null,
    sameOrigin: isSameOrigin,
    verify: (req) => verifyStudioUser(bearerToken(req), projectId),
    people: () => listAssignees(projectId, e.SANITY_MEMBERS_TOKEN),
  });
};

export const GET = handler;
export const POST = handler;
