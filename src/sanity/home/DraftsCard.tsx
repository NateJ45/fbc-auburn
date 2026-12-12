// Safe to edit by hand
// =============================================================================
// Home rail card: "Waiting to publish" (every document with a saved draft)
// =============================================================================
// Auburn's own card for the Studio's Home status rail (kitConfig.homeRail, kit
// card 202). Reads every draft (ids under drafts.**), leaves out system records
// and kit bookkeeping (same filter idea as the sidebar's Content badge), newest
// first. Each row shows the name, the kind of page, "changed 2 hours ago" and
// whether it was ever published ("New" or "Changes"). Five show, the rest sit
// behind "N more". Rows open the document. Only people with the Content tool
// see it. Detail: docs/agent/studio-home-cards.md.
// =============================================================================
import { useCallback, useState } from 'react';
import { useSchema, useWorkspace } from 'sanity';
import type { SanityClient } from 'sanity';
import { Flex, Stack } from '@sanity/ui';
import { Panel, Quiet, typeMeaning } from '../kit/HomeCards';
import { useStudioLink } from '../kit/shared';
import { AllClear, ArtRow, ArtRows, KitAction, KitLoading } from '../kit/ui';
import { KIT_BOOKKEEPING_TYPES, timeAgo } from '../../lib/studio-kit';
import { useQueue } from './useQueue';

const SHOWN = 5;

interface DraftRow {
  id: string;
  type: string;
  name: string | null;
  updatedAt: string;
  published: boolean;
}

/** Real content only (the sidebar's CONTENT_DOCS idea): no system records, releases or bookkeeping. */
const REAL_CONTENT = `!(_type match "sanity.*") && !(_type match "system.*") && !(_type match "media.*") && !(_id in path("versions.**")) && !(_id match "_.**") && !(_type in ${JSON.stringify(
  [...KIT_BOOKKEEPING_TYPES, 'previewShare'],
)})`;

const QUERY = `*[_id in path("drafts.**") && ${REAL_CONTENT}] | order(_updatedAt desc){
  "id": _id, "type": _type, "updatedAt": _updatedAt,
  "name": coalesce(title, name, heading, question, eventName, label, internalTitle),
  "published": count(*[_id == string::split(^._id, "drafts.")[1]]) > 0
}`;

const fetchDrafts = (client: SanityClient) => client.fetch<DraftRow[]>(QUERY);

export function DraftsCard() {
  const { tools } = useWorkspace();
  const has = tools.some((t) => t.name === 'structure');
  return has ? <DraftsCardBody /> : null;
}

function DraftsCardBody() {
  const state = useQueue(useCallback(fetchDrafts, []));
  const schema = useSchema();
  const linkTo = useStudioLink();
  const [now] = useState(() => Date.now());
  const [all, setAll] = useState(false);

  const rows = state.kind === 'ok' ? state.data : [];
  const shown = all ? rows : rows.slice(0, SHOWN);
  const count = rows.length;
  const title = count > 0 ? `Waiting to publish (${count})` : 'Waiting to publish';

  return (
    <Panel title={title} meaning="overview">
      {state.kind === 'loading' ? (
        <KitLoading />
      ) : state.kind === 'failed' ? (
        <Quiet>The list could not load just now. Try again in a minute.</Quiet>
      ) : count === 0 ? (
        <AllClear
          compact
          title="Nothing waiting"
          lead="Every change you saved is on the website."
        />
      ) : (
        <Stack gap={3}>
          <ArtRows label="Documents with saved changes">
            {shown.map((d) => {
              const id = d.id.replace(/^drafts\./, '');
              const typeTitle = schema.get(d.type)?.title ?? 'Document';
              // A singleton (id = type) goes by its type's name, not a stray title field.
              const name =
                id !== d.type && typeof d.name === 'string' && d.name.trim()
                  ? d.name.trim()
                  : typeTitle;
              const link = linkTo({ doc: id, type: d.type });
              return (
                <ArtRow
                  key={d.id}
                  meaning={typeMeaning(d.type)}
                  title={name}
                  meta={`${typeTitle}, changed ${timeAgo(d.updatedAt, now)}`}
                  tag={d.published ? 'Changes' : 'New'}
                  href={link.href}
                  onClick={link.onClick}
                />
              );
            })}
          </ArtRows>
          {count > SHOWN && (
            <Flex>
              <KitAction quiet onClick={() => setAll((v) => !v)}>
                {all ? 'Show fewer' : `${count - SHOWN} more`}
              </KitAction>
            </Flex>
          )}
        </Stack>
      )}
    </Panel>
  );
}
