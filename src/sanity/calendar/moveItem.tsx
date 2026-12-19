// Foundation, edit with care
// =============================================================================
// Dropping something on another day of the Calendar, with Undo
// =============================================================================
// It writes the new date to the DRAFT, never to the website: something already published
// gets a draft (its published copy with the new date), and the note says it needs Publish.
// Which fields move, and what cannot be moved, is movePlan() in src/lib/studio-week.ts.
//
// Undo puts back exactly what the move changed. If the move made the draft and nobody has
// touched it since, the draft goes; otherwise only the dates are put back, so another
// person's words are never lost.
// Docs: docs/agent/studio-calendar.md ("Moving things").
// =============================================================================
import { useCallback } from 'react';
import { useClient } from 'sanity';
import { useToast } from '@sanity/ui/toast';
import { API_VERSION } from '../kit/shared';
import { dayHeading, type CalendarItem } from '../../lib/studio-calendar';
import { movePlan } from '../../lib/studio-week';
import { offerUndo } from '../editor/actionWrappers';

const TOAST = 'auburn-calendar-move';

export function useMoveItem(done: () => void) {
  const client = useClient({ apiVersion: API_VERSION });
  const toast = useToast();
  return useCallback(
    async (item: CalendarItem, to: string) => {
      const id = item.target && 'doc' in item.target ? item.target.doc : undefined;
      if (!id) return;
      const draftId = `drafts.${id}`;
      const say = (status: 'info' | 'success' | 'warning', title: string, rest = {}) =>
        toast.push({ id: TOAST, status, title, closable: true, ...rest });
      try {
        const [draft, published] = await client.getDocuments<Record<string, unknown>>([
          draftId,
          id,
        ]);
        const doc = draft ?? published;
        if (!doc) return;
        const plan = movePlan(item.kind, doc, item.day, to, new Date());
        if (!plan.ok) {
          say('info', `"${item.title}" stayed where it was`, { description: plan.why });
          return;
        }
        const tx = client.transaction();
        if (!draft) {
          const { _rev, _updatedAt, ...copy } = published as Record<string, unknown>;
          void _rev;
          void _updatedAt;
          tx.createIfNotExists({ ...copy, _id: draftId } as never);
        }
        tx.patch(draftId, (p) =>
          draft ? p.ifRevisionId(draft._rev as string).set(plan.set) : p.set(plan.set),
        );
        const saved = await tx.commit({ returnDocuments: false });
        done();
        const title = `Moved to ${dayHeading(to)}`;
        const text = published
          ? 'The website shows the old date until you open it and press Publish.'
          : 'Saved. It is not on the website yet.';
        offerUndo(
          toast.push,
          TOAST,
          title,
          text,
          'Undo',
          async () => {
            const putBack = () => client.patch(draftId).set(plan.before).commit();
            if (draft) await putBack();
            else {
              // The move made this draft: take it away again, unless it has changed since.
              const now = await client.getDocument(draftId);
              if (now?._rev === saved.transactionId)
                await client
                  .transaction()
                  .patch(draftId, (p) => p.ifRevisionId(saved.transactionId).set(plan.before))
                  .delete(draftId)
                  .commit();
              else await putBack();
            }
            done();
            say('info', 'Put back');
          },
          'That could not be undone',
        );
      } catch {
        say('warning', 'That could not be moved just now', {
          description:
            'Nothing was changed. Someone else may be editing it: try again in a moment.',
        });
      }
    },
    [client, toast, done],
  );
}
