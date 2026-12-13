// Safe to edit by hand
// =============================================================================
// Home rail card: "Getting the website ready" (launch progress)
// =============================================================================
// Auburn's own card for the Studio's Home status rail (kitConfig.homeRail, kit
// card 202), first in the rail. One read (LAUNCH_QUERY) and the rules in
// src/lib/studio-launch.ts decide what is still open: facts not yet confirmed,
// notes left in square brackets, leaders without a photo, pages without a Google
// description, the YouTube and giving links, a real sermon and a bulletin.
// Nothing is stored; every item is worked out from the documents each time, so
// fixing the thing turns the item done. Open items show with a button to the
// right document and field; done ones fold under "Show done". The whole card
// disappears once everything is done, and for people without the Content tool.
// Detail: docs/agent/studio-home-cards.md.
// =============================================================================
import { useCallback, useMemo, useState } from 'react';
import { useWorkspace } from 'sanity';
import type { SanityClient } from 'sanity';
import { Flex, Stack } from '@sanity/ui';
import { Panel, Quiet, typeMeaning } from '../kit/HomeCards';
import { useStudioLink } from '../kit/shared';
import { ArtRow, ArtRows, KitAction, KitLoading, useLookTokens } from '../kit/ui';
import {
  LAUNCH_QUERY,
  launchItems,
  launchProgress,
  type LaunchItem,
} from '../../lib/studio-launch';
import { useQueue } from './useQueue';

const SHOWN = 3;

const fetchDocs = (client: SanityClient) => client.fetch<Record<string, unknown>[]>(LAUNCH_QUERY);

export function LaunchCard() {
  const { tools } = useWorkspace();
  const has = tools.some((t) => t.name === 'structure');
  return has ? <LaunchCardBody /> : null;
}

/** The bar: a track with the calm colour filled to the share done, and the words beside it. */
function Bar({ done, total, percent }: { done: number; total: number; percent: number }) {
  const t = useLookTokens();
  const fill = t.stones[t.calm[0] % t.stones.length].fill;
  return (
    <div>
      <p
        style={{
          margin: '0 0 8px',
          fontSize: 14.5,
          fontWeight: 650,
          fontVariantNumeric: 'tabular-nums',
          color: 'var(--ui-ink)',
        }}
      >
        {done} of {total} done
      </p>
      <div
        role="progressbar"
        aria-label="Website launch progress"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        aria-valuetext={`${done} of ${total} done`}
        style={{
          height: 12,
          borderRadius: 6,
          overflow: 'hidden',
          background: t.tones.note.bg,
          boxShadow: `inset 0 0 0 1px ${t.tones.note.edge}`,
        }}
      >
        <div
          style={{
            width: `${percent}%`,
            minWidth: done > 0 ? 8 : 0,
            height: '100%',
            background: fill,
            borderRadius: 6,
            transition: 'width .4s ease',
          }}
        />
      </div>
    </div>
  );
}

function LaunchCardBody() {
  const state = useQueue(useCallback(fetchDocs, []));
  const linkTo = useStudioLink();
  const [showDone, setShowDone] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const items = useMemo(() => (state.kind === 'ok' ? launchItems(state.data ?? []) : []), [state]);
  const progress = launchProgress(items);
  const open = items.filter((i) => !i.done);
  const done = items.filter((i) => i.done);

  // Launch done: nothing more to say, so the card steps aside.
  if (state.kind === 'ok' && progress.complete) return null;

  const row = (i: LaunchItem, isDone: boolean) => {
    const link = linkTo(i.target);
    return (
      <ArtRow
        key={i.id}
        meaning={typeMeaning(i.type)}
        title={i.title}
        meta={i.detail}
        action={
          <KitAction strong={!isDone} href={link.href} onClick={link.onClick}>
            {isDone ? 'Open' : i.action}
          </KitAction>
        }
      />
    );
  };

  return (
    <Panel title="Getting the website ready" meaning="overview">
      {state.kind === 'loading' ? (
        <KitLoading />
      ) : state.kind === 'failed' ? (
        <Quiet>The list could not load just now. Try again in a minute.</Quiet>
      ) : (
        <Stack gap={4}>
          <Bar done={progress.done} total={progress.total} percent={progress.percent} />
          <div className="ui-launch">
            <ArtRows label="Still to do before the website launches">
              {(showAll ? open : open.slice(0, SHOWN)).map((i) => row(i, false))}
            </ArtRows>
          </div>
          {open.length > SHOWN && (
            <Flex>
              <KitAction quiet onClick={() => setShowAll((v) => !v)}>
                {showAll ? 'Show fewer' : `Show all ${open.length} open`}
              </KitAction>
            </Flex>
          )}
          {done.length > 0 && (
            <Stack gap={3}>
              <Flex>
                <KitAction quiet onClick={() => setShowDone((v) => !v)}>
                  {showDone ? 'Hide done' : `Show done (${done.length})`}
                </KitAction>
              </Flex>
              {showDone && (
                <div className="ui-launch">
                  <ArtRows label="Already done">{done.map((i) => row(i, true))}</ArtRows>
                </div>
              )}
            </Stack>
          )}
        </Stack>
      )}
    </Panel>
  );
}
