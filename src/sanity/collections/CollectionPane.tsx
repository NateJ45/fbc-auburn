// Safe to edit by hand
// =============================================================================
// The collection table as a desk pane (FBC Auburn, 2026-12-12)
// =============================================================================
// collectionListItem() is what src/sanity/structure.ts puts in the desk in place of a plain
// document list: a list item whose pane is the table (CollectionTableView.tsx) and whose child
// is the normal editor for whichever row is clicked, so the editor still opens to the right.
// The pane id stays the old list's id, so links such as 'sermons;sermon' keep working.
//
// Reads use the editor's own session in the raw perspective (drafts included), then
// rowsFromDocs() folds each draft and its published copy into one row. The list refreshes
// when anything of that type changes (a live listener; where a listener is not allowed it
// refreshes when the window is focused instead). A failed read says so in words.
// =============================================================================
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useClient } from 'sanity';
import { useRouter } from 'sanity/router';
import { usePaneRouter, type StructureBuilder } from 'sanity/structure';
import type { ComponentType } from 'react';
import {
  COLLECTIONS,
  collectionQuery,
  rowsFromDocs,
  type CollectionRow,
  type CollectionType,
  type RawDoc,
} from '../../lib/studio-collections';
import { API_VERSION } from '../kit/shared';
import { CollectionTableView } from './CollectionTableView';

const panes = new Map<CollectionType, () => ReactNode>();

function paneFor(type: CollectionType): () => ReactNode {
  const cached = panes.get(type);
  if (cached) return cached;
  const def = COLLECTIONS[type];
  const query = collectionQuery(def);

  function CollectionPane() {
    const client = useClient({ apiVersion: API_VERSION });
    const router = useRouter();
    const { ChildLink, routerPanesState, groupIndex } = usePaneRouter();
    const [rows, setRows] = useState<CollectionRow[] | null>(null);
    const [error, setError] = useState(false);

    const load = useCallback(async () => {
      try {
        const raw = await client.fetch<RawDoc[]>(query, { type }, { perspective: 'raw' });
        setRows(rowsFromDocs(raw, def));
        setError(false);
      } catch {
        setError(true);
      }
    }, [client]);

    useEffect(() => {
      void load();
      // A change to any document of this type refreshes the list, after a short pause so a
      // burst of keystrokes in the editor is one read.
      let timer: ReturnType<typeof setTimeout> | undefined;
      const again = () => {
        clearTimeout(timer);
        timer = setTimeout(() => void load(), 600);
      };
      let sub: { unsubscribe: () => void } | undefined;
      try {
        sub = client
          .listen('*[_type == $type]', { type }, { visibility: 'query', events: ['mutation'] })
          .subscribe({ next: again, error: () => undefined });
      } catch {
        // No listener here: the focus refresh below still keeps it fresh.
      }
      window.addEventListener('focus', again);
      return () => {
        clearTimeout(timer);
        sub?.unsubscribe();
        window.removeEventListener('focus', again);
      };
    }, [client, load]);

    // The document open to the right of this pane, by its published id.
    const openId = useMemo(() => {
      const next = routerPanesState[groupIndex + 1]?.[0]?.id;
      return next ? next.replace(/^drafts\./, '') : null;
    }, [routerPanesState, groupIndex]);

    return (
      <CollectionTableView
        def={def}
        rows={rows}
        error={error}
        openId={openId}
        onNew={() => router.navigateIntent('create', { type })}
        renderLink={(row, children, className) => (
          <span className={className}>
            <ChildLink childId={row.id}>{children}</ChildLink>
          </span>
        )}
      />
    );
  }
  CollectionPane.displayName = `CollectionPane(${type})`;
  panes.set(type, CollectionPane);
  return CollectionPane;
}

/**
 * A desk list item that opens as the table. `id` is the item's old id (keep it: links name it).
 * Clicking a row opens that document in the normal editor pane to the right.
 */
export function collectionListItem(
  S: StructureBuilder,
  o: { id: string; type: CollectionType; icon?: ComponentType; title?: string },
) {
  const def = COLLECTIONS[o.type];
  const item = S.listItem()
    .id(o.id)
    .title(o.title ?? def.title)
    .schemaType(o.type)
    .child(
      S.component(paneFor(o.type))
        .id(`${o.id}-table`)
        .title(def.title)
        // No views set, so the site's defaultDocumentNode (the per-type tabs) still applies.
        .child((childId: string) => S.document().schemaType(o.type).documentId(childId)),
    );
  return o.icon ? item.icon(o.icon) : item;
}
