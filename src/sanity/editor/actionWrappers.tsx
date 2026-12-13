// Foundation, edit with care
// =============================================================================
// Document-action wrappers: Publish status, and Undo (FBC Auburn, 2026-12-12)
// =============================================================================
// Three wrappers, applied in sanity.config.ts to the actions Sanity and the kit
// already give every document. None of them changes what an action does, its
// label, its shortcut or when it is disabled; each only adds a note afterwards.
//
//   withPublishStatus    after a Publish lands, "Published. Updating the
//                        website..." and then "Live on the website"
//                        (./publishWatch.tsx).
//   withUndoUnpublish    after Unpublish, a toast with Undo (publish it again).
//   withUndoTrash        after "Move to Trash", a toast with Undo (put it back).
//
// The kit's Move to Trash (src/sanity/kit/trash.tsx) is PORTABLE and has no hook
// for this, so the wrapper hands it a different onComplete: the kit calls that
// only after the move has been committed. Sanity's stock Publish and Unpublish
// are watched the way the kit's own publish note does it, by what the document
// looks like afterwards, because their onComplete can come before the change has
// landed. Undo uses `create`, never `createOrReplace`, so it can never overwrite
// something made since. The rules are in src/lib/studio-editor-polish.ts.
// =============================================================================

import { useEffect, useRef, useState } from 'react';
import {
  useClient,
  type DocumentActionComponent,
  type DocumentActionProps,
  type SanityClient,
} from 'sanity';
import { useRouter } from 'sanity/router';
import { Button } from '@sanity/ui';
import { useToast } from '@sanity/ui/toast';
import {
  UNDO_MS,
  planUndoTrash,
  planUndoUnpublish,
  showsOnSite,
  type UndoPlan,
} from '../../lib/studio-editor-polish';
import { TRASH_TYPE, publishedId } from '../../lib/studio-trash';
import { API_VERSION } from '../kit/shared';
import { KitToastBody } from '../kit/ui';
import { SITE_URL_FOR_PREVIEW } from '../urls';
import { livePathFor } from './layout';
import { reportPublish, type PushToast } from './publishWatch';

type Doc = Record<string, any>;
type Wrapper = (action: DocumentActionComponent) => DocumentActionComponent;

const errText = (err: unknown) => (err instanceof Error ? err.message : String(err));

/** The public address of a document, or the home page for a type with no page of its own. */
function addressFor(type: string, doc: Doc | null | undefined): string {
  return `${SITE_URL_FOR_PREVIEW}${livePathFor(type, doc ?? undefined) ?? '/'}`;
}

/** A wrapper keeps one identity per wrapped action, or React remounts it every render. */
function memoWrapper(make: (action: DocumentActionComponent) => DocumentActionComponent): Wrapper {
  const cache = new WeakMap<DocumentActionComponent, DocumentActionComponent>();
  return (action) => {
    const hit = cache.get(action);
    if (hit) return hit;
    const made = make(action);
    cache.set(action, made);
    return made;
  };
}

// -----------------------------------------------------------------------------
// The toast with an Undo button
// -----------------------------------------------------------------------------

export function UndoBody({
  text,
  label,
  onUndo,
}: {
  text: string;
  label: string;
  onUndo: () => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  return (
    <KitToastBody>
      <span style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
        <span>{text}</span>
        <Button
          text={busy ? 'Working...' : label}
          mode="ghost"
          tone="primary"
          fontSize={1}
          padding={2}
          disabled={busy}
          onClick={() => {
            setBusy(true);
            void onUndo();
          }}
        />
      </span>
    </KitToastBody>
  );
}

/** Run an undo plan in ONE transaction: nothing changes unless all of it does. */
async function runPlan(client: SanityClient, plan: UndoPlan, removeIds: string[] = []) {
  let tx = client.transaction();
  for (const doc of plan.create) tx = tx.create(doc as { _type: string });
  for (const id of [...plan.remove, ...removeIds]) tx = tx.delete(id);
  await tx.commit();
}

function offerUndo(
  push: PushToast,
  id: string,
  title: string,
  text: string,
  label: string,
  undo: () => Promise<void>,
  failTitle: string,
) {
  push({
    id,
    status: 'info',
    title,
    description: (
      <UndoBody
        text={text}
        label={label}
        onUndo={async () => {
          try {
            await undo();
          } catch (err) {
            push({
              id,
              status: 'error',
              title: failTitle,
              description: `Nothing was changed. Please try again. (${errText(err)})`,
              closable: true,
            });
          }
        }}
      />
    ),
    duration: UNDO_MS,
    closable: true,
  });
}

// -----------------------------------------------------------------------------
// Publish: "Updating the website..." then "Live on the website"
// -----------------------------------------------------------------------------

export const withPublishStatus: Wrapper = memoWrapper((publishAction) => {
  const Wrapped: DocumentActionComponent = (props: DocumentActionProps) => {
    // Hooks first and unconditionally, as the kit's publish note does.
    const toast = useToast();
    const armed = useRef<string | null>(null);
    const original = publishAction(props);
    const draftRev = props.draft?._rev ?? null;
    const publishedRev = props.published?._rev ?? null;

    useEffect(() => {
      if (armed.current === null) return;
      // Landed: the draft has gone and the published copy has a new revision.
      // A failed publish leaves the draft, so it never shows the note.
      if (!draftRev && publishedRev && publishedRev !== armed.current) {
        armed.current = null;
        if (showsOnSite(props.type)) {
          reportPublish(
            toast.push,
            addressFor(props.type, props.published),
            props.published?._updatedAt,
          );
        }
      }
    }, [draftRev, publishedRev, toast, props.type, props.published]);

    if (!original) return original;
    return {
      ...original,
      onHandle: () => {
        armed.current = publishedRev ?? '';
        original.onHandle?.();
      },
    };
  };
  // Keep the stock identity, so anything filtering on `action === 'publish'`
  // (the singleton rules and the slug redirect in sanity.config.ts) still sees it.
  Wrapped.action = publishAction.action;
  Wrapped.displayName = 'PublishWithStatus';
  return Wrapped;
});

// -----------------------------------------------------------------------------
// Unpublish: Undo = publish it again
// -----------------------------------------------------------------------------

/** How long after pressing Unpublish a vanished published copy still counts as ours. */
const UNPUBLISH_WINDOW_MS = 2 * 60_000;

export const withUndoUnpublish: Wrapper = memoWrapper((unpublishAction) => {
  const Wrapped: DocumentActionComponent = (props: DocumentActionProps) => {
    const client = useClient({ apiVersion: API_VERSION });
    const toast = useToast();
    const armed = useRef<{ at: number; published: Doc | null; hadDraft: boolean } | null>(null);
    const original = unpublishAction(props);
    const gone = !props.published;

    useEffect(() => {
      const a = armed.current;
      if (!a || !gone) return;
      armed.current = null;
      if (!a.published || Date.now() - a.at > UNPUBLISH_WINDOW_MS) return;
      const { published, hadDraft } = a;
      const pub = publishedId(props.id);
      offerUndo(
        toast.push,
        `auburn-undo-unpublish-${pub}`,
        'Taken off the website',
        'Your changes are kept as a draft.',
        'Undo',
        async () => {
          await runPlan(client, planUndoUnpublish(pub, published, hadDraft));
          toast.push({
            id: `auburn-undo-unpublish-${pub}`,
            status: 'success',
            title: 'Back on the website',
            description: <KitToastBody>It is published again, as it was.</KitToastBody>,
            duration: 8000,
            closable: true,
          });
          if (showsOnSite(props.type)) reportPublish(toast.push, addressFor(props.type, published));
        },
        'It could not be put back',
      );
    }, [gone, client, toast, props.id, props.type]);

    if (!original) return original;
    return {
      ...original,
      onHandle: () => {
        armed.current = {
          at: Date.now(),
          published: (props.published as Doc | null) ?? null,
          hadDraft: Boolean(props.draft),
        };
        original.onHandle?.();
      },
    };
  };
  Wrapped.action = unpublishAction.action;
  Wrapped.displayName = 'UnpublishWithUndo';
  return Wrapped;
});

// -----------------------------------------------------------------------------
// Move to Trash: Undo = put it back
// -----------------------------------------------------------------------------

export const withUndoTrash: Wrapper = memoWrapper((trashAction) => {
  const Wrapped: DocumentActionComponent = (props: DocumentActionProps) => {
    const client = useClient({ apiVersion: API_VERSION });
    const toast = useToast();
    const router = useRouter();
    // What the document looked like before the move; the props go empty after it.
    const last = useRef<{ published: Doc | null; draft: Doc | null }>({
      published: null,
      draft: null,
    });
    if (props.published || props.draft) {
      last.current = {
        published: (props.published as Doc | null) ?? null,
        draft: (props.draft as Doc | null) ?? null,
      };
    }

    return trashAction({
      ...props,
      onComplete: () => {
        props.onComplete();
        const { published, draft } = last.current;
        if (!published && !draft) return;
        const pub = publishedId(props.id);
        const type = props.type;
        offerUndo(
          toast.push,
          `auburn-undo-trash-${pub}`,
          'Want it back?',
          'Undo puts it back exactly where it was.',
          'Undo',
          async () => {
            const plan = planUndoTrash(pub, published, draft);
            // The Trash record was made without a fixed id, so find it by what it holds.
            const records = await client.fetch<string[]>(
              '*[_type == $type && originalId == $id]._id',
              { type: TRASH_TYPE, id: pub },
            );
            await runPlan(client, plan, Array.isArray(records) ? records : []);
            toast.push({
              id: `auburn-undo-trash-${pub}`,
              status: 'success',
              title: 'It is back',
              description: <KitToastBody>It is back where it was.</KitToastBody>,
              duration: 8000,
              closable: true,
            });
            router.navigateIntent('edit', { id: pub, type });
            if (published && showsOnSite(type)) {
              reportPublish(toast.push, addressFor(type, published));
            }
          },
          'It could not be put back',
        );
      },
    });
  };
  Wrapped.action = trashAction.action;
  Wrapped.displayName = 'MoveToTrashWithUndo';
  return Wrapped;
});

/** The kit's Move to Trash has no `action` name, so it is found by its display name. */
export const isMoveToTrash = (a: DocumentActionComponent) => a.displayName === 'MoveToTrashAction';
