// Foundation, edit with care
// =============================================================================
// /api/studio/requests/ - the Studio's Requests tool (FBC Auburn, 2026-12-12)
// =============================================================================
// To-dos left on a page and "ask to publish" requests, kept in the Worker's D1
// database (CONTACT_DB, table studio_requests, migrations/0006_requests.sql).
// Protected exactly like /api/studio/messages/: same origin and a signed-in
// Studio member (src/lib/studio-auth.ts), checked before the database is
// touched, on every method. The asker is the verified session, never the body.
// With no binding or no table it answers 503 { configured: false } and the tool
// says "Requests are not set up yet".
//
// The "assign to" list is the project's members (names and ids only, never
// emails), read with the same members key as the People tool when it is set
// (src/lib/studio-assignees.ts, shared with the Inbox and Contacts); without it
// the list is empty and a request goes to "anyone".
//
// All the rules are in src/lib/studio-requests.ts, where the unit tests reach them.
// =============================================================================
import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { d1Store, handleRequests, type D1Like } from '@/lib/studio-requests';
import { listAssignees } from '@/lib/studio-assignees';
import { bearerToken, isSameOrigin, verifyStudioUser } from '@/lib/studio-auth';

export const prerender = false;

const handler: APIRoute = async ({ request }) => {
  const e = env as unknown as { CONTACT_DB?: D1Like; SANITY_MEMBERS_TOKEN?: string };
  const projectId = import.meta.env.PUBLIC_SANITY_PROJECT_ID;
  return handleRequests(request, {
    store: e.CONTACT_DB ? d1Store(e.CONTACT_DB) : null,
    sameOrigin: isSameOrigin,
    verify: (req) => verifyStudioUser(bearerToken(req), projectId),
    people: () => listAssignees(projectId, e.SANITY_MEMBERS_TOKEN),
  });
};

export const GET = handler;
export const POST = handler;
