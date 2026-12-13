// Foundation, edit with care
// =============================================================================
// studio-assignees - who a request, an Inbox item or a contact can be given to
// (FBC Auburn, 2026-12-13; moved out of /api/studio/requests/)
// =============================================================================
// The project's members who can edit (not viewers), as { project user id, name },
// read from Sanity's access API with the same members key as the People tool
// (SANITY_MEMBERS_TOKEN). Names and ids only, never emails. Without the key the
// list is empty and the screens offer "Me" and "No one".
// =============================================================================
import { memberRows } from './studio-people.ts';

type SanityUser = Parameters<typeof memberRows>[0][number];

const ACCESS_API = 'https://api.sanity.io/v2025-07-11/access/project';

export interface Assignable {
  id: string;
  name: string;
}

export async function listAssignees(
  projectId: string | undefined,
  token: string | undefined,
): Promise<Assignable[]> {
  if (!projectId || !token || !/^[a-z0-9]+$/i.test(projectId)) return [];
  const res = await fetch(`${ACCESS_API}/${projectId}/users?limit=100`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return [];
  const users = ((await res.json()) as { data: SanityUser[] }).data;
  return memberRows(users, projectId, '')
    .filter((m) => m.userId && m.roleKey !== 'viewer')
    .map((m) => ({ id: m.userId as string, name: m.name }));
}
