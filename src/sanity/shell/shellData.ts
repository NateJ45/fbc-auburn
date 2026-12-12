// Foundation, edit with care
// =============================================================================
// What the sidebar and top bar know (FBC Auburn, 2026-12-12)
// =============================================================================
// Small live reads for the frame in AuburnShell.tsx, each cheap and each quiet
// when it fails (the frame then just shows less, never an error):
//
//   - useDraftCount:   changes saved but not published yet (the Content badge).
//   - useNewMessages:  form messages still marked New (the Messages badge). Asked
//                      only when this person has the Messages tool.
//   - useRecentDocs:   the last few documents anyone changed, for "Recently edited".
//   - useComingSunday: the coming Sunday's gatherings from Church facts, with any
//                      "A different Sunday" change made (the rail's foot card).
//   - useDocTitle:     the name of the document open in Content (the top bar).
//
// Each refreshes once a minute, when the tab regains focus and soon after a
// Publish, like the kit's own "Website up to date" line.
// =============================================================================

import { useCallback, useEffect, useState } from 'react';
import { useClient, useSchema } from 'sanity';
import { API_VERSION, PUBLISHED_EVENT } from '../kit/shared';
import { KIT_BOOKKEEPING_TYPES } from '../../lib/studio-kit';
import { resolveChurchFacts, thisSunday, type ThisSunday } from '../../lib/church-facts';
import { studioApi } from '../workflow/studioApi';

/** Real content only: no Sanity system records, release versions or kit bookkeeping. */
export const CONTENT_DOCS = `!(_type match "sanity.*") && !(_type match "system.*") && !(_type match "media.*") && !(_id in path("versions.**")) && !(_id match "_.**") && !(_type in ${JSON.stringify(
  [...KIT_BOOKKEEPING_TYPES, 'previewShare'],
)})`;

/** The name a document goes by, whichever field its type uses. */
export const NAME = `coalesce(title, name, heading, question, eventName, label, internalTitle)`;

/** Runs `load` now, every minute, on focus and a few seconds after a Publish. */
function useRefresh(load: () => void, enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    let soon: number | undefined;
    const afterPublish = () => {
      window.clearTimeout(soon);
      soon = window.setTimeout(load, 4000);
    };
    load();
    const timer = window.setInterval(load, 60_000);
    window.addEventListener('focus', load);
    window.addEventListener(PUBLISHED_EVENT, afterPublish);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(soon);
      window.removeEventListener('focus', load);
      window.removeEventListener(PUBLISHED_EVENT, afterPublish);
    };
  }, [load, enabled]);
}

/** Changes saved but not published yet. Null until read (or when the read fails). */
export function useDraftCount(): number | null {
  const client = useClient({ apiVersion: API_VERSION });
  const [count, setCount] = useState<number | null>(null);
  const load = useCallback(() => {
    client
      .fetch<number>(`count(*[_id in path("drafts.**") && ${CONTENT_DOCS}])`)
      .then((n) => setCount(typeof n === 'number' ? n : null))
      .catch(() => setCount(null));
  }, [client]);
  useRefresh(load);
  return count;
}

/** Form messages still marked New. Null when the inbox is off or cannot be read. */
export function useNewMessages(enabled: boolean): number | null {
  const client = useClient({ apiVersion: API_VERSION });
  const [count, setCount] = useState<number | null>(null);
  const load = useCallback(() => {
    void studioApi<{ messages?: { status?: string }[] }>(client, '/api/studio/messages/').then(
      (r) =>
        setCount(
          r.body.ok && Array.isArray(r.body.messages)
            ? r.body.messages.filter((m) => m.status === 'new').length
            : null,
        ),
    );
  }, [client]);
  useRefresh(load, enabled);
  return enabled ? count : null;
}

export interface RecentDoc {
  id: string;
  type: string;
  name: string;
  updatedAt: string;
  /** True when the newest copy is a draft (saved, not published). */
  draft: boolean;
}

/** The last `limit` documents changed, newest first, one row per document. */
export function useRecentDocs(limit = 4): RecentDoc[] {
  const client = useClient({ apiVersion: API_VERSION });
  const schema = useSchema();
  const [rows, setRows] = useState<RecentDoc[]>([]);
  const load = useCallback(() => {
    client
      .fetch<{ _id: string; _type: string; _updatedAt: string; name?: string | null }[]>(
        `*[${CONTENT_DOCS}] | order(_updatedAt desc)[0...${limit * 3}]{_id, _type, _updatedAt, "name": ${NAME}}`,
      )
      .then((docs) => {
        const seen = new Set<string>();
        const out: RecentDoc[] = [];
        for (const d of docs ?? []) {
          const id = d._id.replace(/^drafts\./, '');
          if (seen.has(id)) continue;
          seen.add(id);
          const typeTitle = schema.get(d._type)?.title ?? 'Untitled';
          out.push({
            id,
            type: d._type,
            // A singleton (id = type, like siteSettings) goes by its type's name, not its title.
            name:
              id !== d._type && typeof d.name === 'string' && d.name.trim()
                ? d.name.trim()
                : typeTitle,
            updatedAt: d._updatedAt,
            draft: d._id.startsWith('drafts.'),
          });
          if (out.length >= limit) break;
        }
        setRows(out);
      })
      .catch(() => setRows([]));
  }, [client, schema]);
  useRefresh(load);
  return rows;
}

/** The coming Sunday from Church facts. Null until read, or when no Sunday time is set. */
export function useComingSunday(): ThisSunday | null {
  const client = useClient({ apiVersion: API_VERSION });
  const [sunday, setSunday] = useState<ThisSunday | null>(null);
  const load = useCallback(() => {
    client
      .fetch<Record<string, unknown> | null>(
        `*[_id == "siteSettings"][0]{serviceTimes, timeChanges}`,
      )
      .then((raw) => setSunday(thisSunday(resolveChurchFacts(raw ?? {}), new Date())))
      .catch(() => setSunday(null));
  }, [client]);
  useRefresh(load);
  return sunday;
}

/** The name of document `id` (draft first). Null while unknown or when there is no id. */
export function useDocTitle(id: string | undefined): string | null {
  const client = useClient({ apiVersion: API_VERSION });
  const schema = useSchema();
  const [title, setTitle] = useState<string | null>(null);
  useEffect(() => {
    if (!id) {
      setTitle(null);
      return;
    }
    let live = true;
    client
      .fetch<{ _type: string; name?: string | null } | null>(
        `coalesce(*[_id == $draft][0], *[_id == $id][0]){_type, "name": ${NAME}}`,
        { id, draft: `drafts.${id}` },
      )
      .then((d) => {
        if (!live) return;
        if (!d) return setTitle(null);
        const name = typeof d.name === 'string' ? d.name.trim() : '';
        setTitle(name || schema.get(d._type)?.title || null);
      })
      .catch(() => live && setTitle(null));
    return () => {
      live = false;
    };
  }, [client, schema, id]);
  return title;
}
