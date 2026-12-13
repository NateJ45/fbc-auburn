// Safe to edit by hand
// =============================================================================
// Bulk Publish and Move to Trash: the writes (FBC Auburn, 2026-12-12)
// =============================================================================
// The Sanity half of bulk select in the collection tables. The rules for WHICH rows get which
// action are src/lib/studio-bulk.ts; the Trash record is the kit's own pure builder
// (src/lib/studio-trash.ts buildTrashRecord), so a trashed sermon here is the same
// `trashedItem` the document action makes, and "Bring it back" restores it the same way.
//
// Publish: one Actions API call for the whole selection (client.action with an array is one
// transaction, so either every item publishes or none does).
// Move to Trash: one transaction PER ITEM (create the trashedItem, delete the published copy and
// the draft), so one blocked item never holds back the rest. An item something else still points
// at is skipped and counted; nothing is half-moved.
// =============================================================================

import type { SanityClient } from 'sanity';
import { REFERRERS_QUERY, buildTrashRecord } from '../../lib/studio-trash';

type Doc = Record<string, any>;

/** Publish drafts. Resolves when Sanity has published all of them. */
export async function publishMany(client: SanityClient, ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  await client.action(
    ids.map((id) => ({
      actionType: 'sanity.action.document.publish' as const,
      draftId: `drafts.${id}`,
      publishedId: id,
    })),
  );
}

export interface TrashManyResult {
  moved: number;
  /** Items left where they were because something else still uses them. */
  blocked: number;
  /** Items whose move failed for another reason. */
  failed: number;
  /** The first error text, for the toast. */
  firstError?: string;
}

/** Move each item to the Trash, one transaction apiece. `kind` is the trashTypes name. */
export async function trashMany(
  client: SanityClient,
  type: string,
  ids: string[],
  kind: string | undefined,
): Promise<TrashManyResult> {
  const out: TrashManyResult = { moved: 0, blocked: 0, failed: 0 };
  for (const id of ids) {
    try {
      const refs = await client
        .fetch(REFERRERS_QUERY, { id, draftId: `drafts.${id}` }, { perspective: 'raw' })
        .catch(() => []);
      if (Array.isArray(refs) && refs.length > 0) {
        out.blocked += 1;
        continue;
      }
      const docs = await client.fetch<Doc[]>(
        '*[_id in $ids]',
        { ids: [id, `drafts.${id}`] },
        { perspective: 'raw' },
      );
      const published = docs.find((d) => d._id === id) ?? null;
      const draft = docs.find((d) => d._id === `drafts.${id}`) ?? null;
      const record = buildTrashRecord(type, id, published, draft, new Date().toISOString(), kind);
      await client
        .transaction()
        .create(record as { _type: string })
        .delete(id)
        .delete(`drafts.${id}`)
        .commit();
      out.moved += 1;
    } catch (err) {
      out.failed += 1;
      out.firstError ??= err instanceof Error ? err.message : String(err);
    }
  }
  return out;
}
