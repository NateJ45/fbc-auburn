// Foundation, edit with care
// =============================================================================
// Requests - the Studio's to-do and approval list (FBC Auburn, 2026-12-12)
// =============================================================================
// Two tabs, Open and Done, and an "Assigned to me" switch. Each row shows the
// page or item (a link that opens it), the note, who asked and when, and who it
// is for. Buttons: Done; and on a publish request "Open to publish"
// (opens the page; the normal Publish button does the publishing) and "Decline"
// with a note. A publish request closes itself as done once the page is published. The list lives in D1 (/api/studio/requests/),
// never in Sanity. Where the table or the binding is missing, the tool says so
// and shows nothing broken. docs/agent/studio-requests.md.
// =============================================================================
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useClient } from 'sanity';
import { IntentLink } from 'sanity/router';
import { Box, Button, Card, Container, Flex, Stack, Text, TextArea } from '@sanity/ui';
import { RefreshIcon } from '@sanity/icons/Refresh';
import { CheckmarkCircleIcon } from '@sanity/icons/CheckmarkCircle';
import { WORKFLOW_API_VERSION } from '../workflow/studioApi';
import { LargeArt } from '../LargeArt';
import { EmptyState, KitLoading, KitNotice, KitScope, StoneTag, ToolHead } from '../kit/ui';
import {
  agoWords,
  isMine,
  kindLabel,
  publishedSince,
  type RequestItem,
} from '../../lib/studio-requests';
import { closeRequest, loadRequests, problemWords, type RequestsList } from './api';

type Tab = 'open' | 'done';

/**
 * Publish requests whose document has since been published (no newer draft) are
 * closed as done, by whoever is looking. Returns true if any were closed.
 */
async function closePublished(
  client: ReturnType<typeof useClient>,
  open: RequestItem[],
): Promise<boolean> {
  const pending = open.filter((i) => i.kind === 'publish');
  if (!pending.length) return false;
  let rows: Array<{ id: string; _updatedAt: string }> = [];
  try {
    rows = await client.fetch(
      '*[_id in $ids]{ "id": _id, _updatedAt }',
      { ids: pending.flatMap((i) => [i.docId, `drafts.${i.docId}`]) },
      { perspective: 'raw' },
    );
  } catch {
    return false; // can't look: leave them open
  }
  const at = new Map(rows.map((r) => [r.id, r._updatedAt]));
  let closed = false;
  for (const i of pending) {
    const done = publishedSince(
      i.createdAt,
      at.get(`drafts.${i.docId}`) ?? null,
      at.get(i.docId) ?? null,
    );
    if (done && (await closeRequest(client, i.id, 'done', 'Published')).body.ok) closed = true;
  }
  return closed;
}

function Row({
  item,
  mine,
  onChanged,
}: {
  item: RequestItem;
  mine: boolean;
  onChanged: () => void;
}) {
  const client = useClient({ apiVersion: WORKFLOW_API_VERSION });
  const [busy, setBusy] = useState<'done' | 'decline' | null>(null);
  const [declining, setDeclining] = useState(false);
  const [why, setWhy] = useState('');
  const [problem, setProblem] = useState<string | null>(null);
  const isOpen = item.status === 'open';

  const finish = async (status: 'done' | 'declined', note = '') => {
    const r = await closeRequest(client, item.id, status, note);
    if (r.body.ok) onChanged();
    else setProblem(problemWords(r.status, r.body.error));
  };

  const markDone = async () => {
    setBusy('done');
    setProblem(null);
    await finish('done');
    setBusy(null);
  };

  const decline = async () => {
    setBusy('decline');
    setProblem(null);
    await finish('declined', why);
    setBusy(null);
  };

  return (
    <Card padding={4} radius={3} border tone={mine && isOpen ? 'primary' : 'default'}>
      <Stack gap={3}>
        <Flex align="center" gap={3} wrap="wrap">
          <Box flex={1} style={{ minWidth: 0 }}>
            <Text size={2} weight="semibold" style={{ overflowWrap: 'anywhere' }}>
              <IntentLink intent="edit" params={{ id: item.docId, type: item.docType }}>
                {item.docTitle}
              </IntentLink>
            </Text>
          </Box>
          <KitScope style={{ display: 'inline-block' }}>
            <StoneTag tone={item.kind === 'publish' ? 'tip' : 'note'}>
              {kindLabel(item.kind)}
            </StoneTag>
          </KitScope>
        </Flex>
        {item.note && (
          <Text size={2} style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
            {item.note}
          </Text>
        )}
        <Text size={1} muted>
          {item.askedByName}, {agoWords(item.createdAt)}
          {item.assignedToName
            ? `, for ${item.assignedToName}`
            : item.kind === 'todo'
              ? ', for anyone'
              : ''}
        </Text>
        {!isOpen && (
          <Text size={1} muted>
            {item.status === 'done' ? 'Done' : 'Declined'} by {item.doneByName ?? 'someone'}
            {item.doneAt ? `, ${agoWords(item.doneAt)}` : ''}
            {item.closedNote ? `: ${item.closedNote}` : ''}
          </Text>
        )}
        {problem && (
          <KitScope>
            <KitNotice tone="careful">{problem}</KitNotice>
          </KitScope>
        )}
        {isOpen && !declining && (
          <Flex gap={2} wrap="wrap">
            {item.kind === 'publish' && (
              <Button
                as={IntentLink}
                intent="edit"
                params={{ id: item.docId, type: item.docType }}
                text="Open to publish"
                tone="positive"
              />
            )}
            <Button
              text={busy === 'done' ? 'Saving...' : 'Done'}
              mode={item.kind === 'publish' ? 'ghost' : 'default'}
              tone={item.kind === 'publish' ? 'default' : 'primary'}
              disabled={busy !== null}
              onClick={() => void markDone()}
            />
            {item.kind === 'publish' && (
              <Button
                text="Decline"
                mode="bleed"
                disabled={busy !== null}
                onClick={() => setDeclining(true)}
              />
            )}
          </Flex>
        )}
        {isOpen && declining && (
          <Stack gap={2}>
            <Text as="label" htmlFor={`decline-${item.id}`} size={1} weight="semibold">
              Tell {item.askedByName.split(' ')[0] || 'them'} why (optional)
            </Text>
            <TextArea
              id={`decline-${item.id}`}
              rows={3}
              maxLength={1000}
              value={why}
              onChange={(e) => setWhy(e.currentTarget.value)}
            />
            <Flex gap={2} wrap="wrap">
              <Button
                text={busy === 'decline' ? 'Saving...' : 'Decline it'}
                tone="critical"
                disabled={busy !== null}
                onClick={() => void decline()}
              />
              <Button text="Cancel" mode="bleed" onClick={() => setDeclining(false)} />
            </Flex>
          </Stack>
        )}
      </Stack>
    </Card>
  );
}

export function RequestsTool() {
  const client = useClient({ apiVersion: WORKFLOW_API_VERSION });
  const [answer, setAnswer] = useState<RequestsList | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('open');
  const [onlyMine, setOnlyMine] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    let r = await loadRequests(client);
    if (r.body.ok && (await closePublished(client, r.body.open ?? [])))
      r = await loadRequests(client);
    if (r.body.ok || r.status === 503)
      setAnswer({ ...r.body, configured: r.body.configured ?? false });
    else {
      setAnswer(null);
      setError(r.body.error ?? 'Requests could not load just now.');
    }
  }, [client]);

  useEffect(() => {
    void load();
  }, [load]);

  const myId = answer?.me?.id;
  const list = useMemo(() => {
    const all = (tab === 'open' ? answer?.open : answer?.closed) ?? [];
    return onlyMine ? all.filter((i) => isMine(i, myId)) : all;
  }, [answer, tab, onlyMine, myId]);
  const mineOpen = (answer?.open ?? []).filter((i) => isMine(i, myId)).length;

  return (
    <Card height="fill" overflow="auto" tone="transparent">
      <Container width={2} padding={4} paddingY={5}>
        <Stack gap={5}>
          <KitScope>
            <ToolHead
              title="Requests"
              label="To-dos and approvals"
              icon={CheckmarkCircleIcon}
              lead="Things people have asked for on the website: a to-do left on a page, or a draft waiting for an administrator to publish."
            />
          </KitScope>

          {error && (
            <KitScope>
              <KitNotice tone="careful" title="Requests could not load">
                {error}
              </KitNotice>
            </KitScope>
          )}
          {!answer && !error && (
            <Flex justify="center" padding={5}>
              <KitScope>
                <KitLoading />
              </KitScope>
            </Flex>
          )}
          {answer && !answer.configured && (
            <KitScope>
              <EmptyState
                icon={CheckmarkCircleIcon}
                title="Requests are not set up yet"
                lead="Once the website's database has the requests table, to-dos and publish requests will gather here."
              />
            </KitScope>
          )}

          {answer?.configured && (
            <Stack gap={4}>
              <Flex gap={2} wrap="wrap" align="center">
                <Flex gap={2} role="group" aria-label="Show requests that are" flex={1} wrap="wrap">
                  <Button
                    text={`Open (${answer.open?.length ?? 0})`}
                    mode={tab === 'open' ? 'default' : 'ghost'}
                    aria-pressed={tab === 'open'}
                    onClick={() => setTab('open')}
                  />
                  <Button
                    text="Done"
                    mode={tab === 'done' ? 'default' : 'ghost'}
                    aria-pressed={tab === 'done'}
                    onClick={() => setTab('done')}
                  />
                  <Button
                    text={`Assigned to me${mineOpen ? ` (${mineOpen})` : ''}`}
                    mode={onlyMine ? 'default' : 'ghost'}
                    tone={onlyMine ? 'primary' : 'default'}
                    aria-pressed={onlyMine}
                    onClick={() => setOnlyMine((v) => !v)}
                  />
                </Flex>
                <Button
                  icon={RefreshIcon}
                  mode="ghost"
                  text="Refresh"
                  onClick={() => void load()}
                />
              </Flex>
              {list.length === 0 ? (
                <Card padding={5} radius={3} border tone="transparent">
                  <Flex align="center" justify="center" gap={4} wrap="wrap">
                    <LargeArt moment={tab === 'open' ? 'rest' : 'empty'} />
                    <Text size={2} muted>
                      {tab === 'open'
                        ? onlyMine
                          ? 'Nothing is waiting on you.'
                          : 'Nothing is waiting. To leave a to-do, open a page and choose "Leave a to-do" in its menu.'
                        : onlyMine
                          ? 'Nothing finished that was for you.'
                          : 'Nothing has been finished yet.'}
                    </Text>
                  </Flex>
                </Card>
              ) : (
                <Stack gap={3}>
                  {list.map((item) => (
                    <Row
                      key={item.id}
                      item={item}
                      mine={isMine(item, myId)}
                      onChanged={() => void load()}
                    />
                  ))}
                </Stack>
              )}
            </Stack>
          )}
        </Stack>
      </Container>
    </Card>
  );
}
