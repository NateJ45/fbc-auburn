// Safe to edit by hand
// =============================================================================
// Home rail card: "Messages" (the newest form messages still marked New)
// =============================================================================
// Auburn's own card for the Studio's Home status rail (kitConfig.homeRail, kit
// card 202). It reads the same /api/studio/messages/ list the Messages tool
// does, keeps the ones still marked New, and shows the newest three with how
// long ago each came in. Only people who have the Messages tool see it.
// Calm states: loading, nothing new, forms not set up, could not load.
// Detail: docs/agent/studio-home-cards.md.
// =============================================================================
import { useEffect, useMemo, useState } from 'react';
import { useClient, useWorkspace } from 'sanity';
import { Flex, Stack } from '@sanity/ui';
import { studioApi, WORKFLOW_API_VERSION } from '../workflow/studioApi';
import { Panel, Quiet } from '../kit/HomeCards';
import { useStudioLink } from '../kit/shared';
import { AllClear, ArtRow, ArtRows, KitAction, KitLoading } from '../kit/ui';
import { timeAgo } from '../../lib/studio-kit';
import type { MessageListItem } from '../../lib/studio-messages';

const API = '/api/studio/messages/';
const SHOWN = 3;

type State =
  | { kind: 'loading' }
  | { kind: 'off' }
  | { kind: 'failed' }
  | { kind: 'ok'; fresh: MessageListItem[] };

export function MessagesCard() {
  const { tools } = useWorkspace();
  const has = tools.some((t) => t.name === 'messages');
  return has ? <MessagesCardBody /> : null;
}

function MessagesCardBody() {
  const client = useClient({ apiVersion: WORKFLOW_API_VERSION });
  const linkTo = useStudioLink();
  const [state, setState] = useState<State>({ kind: 'loading' });
  const [now] = useState(() => Date.now());

  useEffect(() => {
    let live = true;
    void studioApi<{ configured?: boolean; messages?: MessageListItem[] }>(client, API).then(
      (r) => {
        if (!live) return;
        if (r.status === 503 || (r.body.ok && r.body.configured === false)) {
          return setState({ kind: 'off' });
        }
        if (!r.body.ok) return setState({ kind: 'failed' });
        const fresh = (r.body.messages ?? []).filter((m) => m.status === 'new');
        setState({ kind: 'ok', fresh });
      },
    );
    return () => {
      live = false;
    };
  }, [client]);

  const inbox = linkTo({ tool: 'messages' });
  const total = state.kind === 'ok' ? state.fresh.length : 0;
  const rows = useMemo(
    () =>
      state.kind === 'ok'
        ? [...state.fresh]
            .sort((a, b) => Date.parse(b.receivedAt) - Date.parse(a.receivedAt))
            .slice(0, SHOWN)
        : [],
    [state],
  );

  return (
    <Panel title="Messages" meaning="message">
      {state.kind === 'loading' ? (
        <KitLoading />
      ) : state.kind === 'off' ? (
        <Quiet>Forms are not set up yet, so there is no inbox to show.</Quiet>
      ) : state.kind === 'failed' ? (
        <Quiet>The messages could not load just now. Try the inbox in a minute.</Quiet>
      ) : total === 0 ? (
        <AllClear compact title="Nothing new" lead="Every message has been dealt with." />
      ) : (
        <Stack gap={3}>
          <Quiet>{`${total} new ${total === 1 ? 'message' : 'messages'} waiting.`}</Quiet>
          <ArtRows label="Newest messages">
            {rows.map((m) => (
              <ArtRow
                key={m.key}
                meaning="message"
                title={m.from}
                meta={`${m.form}, ${timeAgo(m.receivedAt, now)}`}
                href={inbox.href}
                onClick={inbox.onClick}
              />
            ))}
          </ArtRows>
          {total > rows.length && <Quiet>{`${total - rows.length} more in the inbox.`}</Quiet>}
          <Flex>
            <KitAction href={inbox.href} onClick={inbox.onClick}>
              Open the inbox
            </KitAction>
          </Flex>
        </Stack>
      )}
    </Panel>
  );
}
