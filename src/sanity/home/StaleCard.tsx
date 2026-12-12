// Safe to edit by hand
// =============================================================================
// Home rail card: "Due for a refresh" (old pages, notices still up after their end)
// =============================================================================
// Auburn's own card for the Studio's Home status rail (kitConfig.homeRail, kit
// card 202). One read (STALE_QUERY) and the rules in src/lib/studio-stale.ts
// decide what is due: pages not updated in six months, notices and popups still
// switched on after their "Hide after" date, and a quiet sermon archive. Each
// row says why in plain words and opens the document. Calm "Everything looks
// fresh" when nothing is due. Only people with the Content tool see it.
// Detail: docs/agent/studio-home-cards.md.
// =============================================================================
import { useCallback, useMemo, useState } from 'react';
import { useSchema, useWorkspace } from 'sanity';
import type { SanityClient } from 'sanity';
import { Flex, Stack } from '@sanity/ui';
import { Panel, Quiet, typeMeaning } from '../kit/HomeCards';
import { useStudioLink } from '../kit/shared';
import { AllClear, ArtRow, ArtRows, KitAction, KitLoading } from '../kit/ui';
import { STALE_QUERY, staleItems, staleParams, type StaleInput } from '../../lib/studio-stale';
import { useQueue } from './useQueue';

const SHOWN = 5;

const fetchStale = (client: SanityClient) =>
  client.fetch<StaleInput>(STALE_QUERY, staleParams(Date.now()));

export function StaleCard() {
  const { tools } = useWorkspace();
  const has = tools.some((t) => t.name === 'structure');
  return has ? <StaleCardBody /> : null;
}

function StaleCardBody() {
  const state = useQueue(useCallback(fetchStale, []));
  const schema = useSchema();
  const linkTo = useStudioLink();
  const [all, setAll] = useState(false);

  const items = useMemo(
    () =>
      state.kind === 'ok'
        ? staleItems(
            {
              pages: state.data?.pages ?? [],
              notices: state.data?.notices ?? [],
              latestSermon: state.data?.latestSermon ?? null,
            },
            Date.now(),
            (type) => schema.get(type)?.title ?? 'Document',
          )
        : [],
    [state, schema],
  );
  const shown = all ? items : items.slice(0, SHOWN);

  return (
    <Panel title="Due for a refresh" meaning="journal">
      {state.kind === 'loading' ? (
        <KitLoading />
      ) : state.kind === 'failed' ? (
        <Quiet>The check could not run just now. Try again in a minute.</Quiet>
      ) : items.length === 0 ? (
        <AllClear compact title="Everything looks fresh" lead="Nothing is old or out of date." />
      ) : (
        <Stack gap={3}>
          <ArtRows label="Pages and notices that may need a look">
            {shown.map((i) => {
              const link = linkTo({ doc: i.id, type: i.type });
              return (
                <ArtRow
                  key={`${i.kind}-${i.id}`}
                  meaning={typeMeaning(i.type)}
                  title={i.name}
                  meta={i.why}
                  href={link.href}
                  onClick={link.onClick}
                />
              );
            })}
          </ArtRows>
          {items.length > SHOWN && (
            <Flex>
              <KitAction quiet onClick={() => setAll((v) => !v)}>
                {all ? 'Show fewer' : `${items.length - SHOWN} more`}
              </KitAction>
            </Flex>
          )}
        </Stack>
      )}
    </Panel>
  );
}
