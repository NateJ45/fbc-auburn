// Safe to edit by hand
// =============================================================================
// Home rail card: "At a glance" (new messages, RSVPs, due for a refresh)
// =============================================================================
// Auburn's own card for the Studio's Home status rail (kitConfig.homeRail, kit
// card 202). It replaces three separate cards (Messages, RSVPs, Due for a
// refresh) with one short card of three rows: an icon, what it is, a count or
// "None", and an open link. A row with something in it can be opened to show a
// short list (three at most); a row with nothing stays one quiet line. Each
// row keeps its own permission gate (Messages and RSVPs need their tool, Due
// for a refresh needs Content) and its own calm failure line, and the whole
// card steps aside when the person has none of the three. Personal data stays
// in D1 (messages come from /api/studio/messages/). Detail:
// docs/agent/studio-home-cards.md.
// =============================================================================
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { useClient, useSchema, useWorkspace } from 'sanity';
import type { SanityClient } from 'sanity';
import { Panel, typeMeaning } from '../kit/HomeCards';
import { useStudioLink } from '../kit/shared';
import type { HomeLink } from '../kit/HomeCards';
import { ArtRow, ArtRows, ArtTile, KitAction, KitLoading, useLookTokens } from '../kit/ui';
import type { BrandIconKey } from '../../lib/studio-icons';
import { studioApi, WORKFLOW_API_VERSION } from '../workflow/studioApi';
import { useRsvpOverview, isUpcoming, countWords } from '../mail/rsvpData';
import { timeAgo } from '../../lib/studio-kit';
import type { MessageListItem } from '../../lib/studio-messages';
import { STALE_QUERY, staleItems, staleParams, type StaleInput } from '../../lib/studio-stale';
import { useQueue } from './useQueue';

const SHOWN = 3;

/** What one row needs to draw itself. `items` is the short list under an opened row. */
interface RowModel {
  loading: boolean;
  /** "3 waiting", "None", or a calm line when the read failed. */
  summary: string;
  count: number;
  items: ReactNode[];
}

export function GlanceCard() {
  const { tools } = useWorkspace();
  const names = new Set(tools.map((t) => t.name));
  const messages = names.has('messages');
  const rsvps = names.has('rsvps');
  const stale = names.has('structure');
  if (!messages && !rsvps && !stale) return null;
  return (
    <Panel title="At a glance" meaning="overview">
      <ul className="ui-glance" aria-label="Messages, sign-ups and pages to refresh">
        {messages && <MessagesRow />}
        {rsvps && <RsvpsRow />}
        {stale && <StaleRow />}
      </ul>
    </Panel>
  );
}

/** One summary line (icon, name, count, open link) that opens into a short list when it has items. */
function GlanceRow({
  meaning,
  label,
  model,
  open,
}: {
  meaning: BrandIconKey;
  label: string;
  model: RowModel;
  open: { text: string; link: HomeLink };
}) {
  const t = useLookTokens();
  const [expanded, setExpanded] = useState(false);
  const canOpen = !model.loading && model.items.length > 0;
  return (
    <li className="ui-glance__row">
      <div className="ui-glance__line">
        <ArtTile meaning={meaning} size={32} ground={t.tones.note.bg} seed={3} />
        {canOpen ? (
          <button
            type="button"
            className="ui-glance__words ui-glance__toggle"
            aria-expanded={expanded}
            onClick={() => setExpanded((v) => !v)}
          >
            <span className="ui-glance__label">{label}</span>
            <span className="ui-glance__count">{model.summary}</span>
          </button>
        ) : (
          <span className="ui-glance__words">
            <span className="ui-glance__label">{label}</span>
            <span className="ui-glance__count">{model.loading ? '' : model.summary}</span>
          </span>
        )}
        <KitAction quiet href={open.link.href} onClick={open.link.onClick}>
          {open.text}
        </KitAction>
      </div>
      {model.loading && <KitLoading />}
      {canOpen && expanded && <ArtRows label={`${label}, newest first`}>{model.items}</ArtRows>}
    </li>
  );
}

function MessagesRow() {
  const client = useClient({ apiVersion: WORKFLOW_API_VERSION });
  const linkTo = useStudioLink();
  const [now] = useState(() => Date.now());
  const [state, setState] = useState<
    | { kind: 'loading' }
    | { kind: 'off' }
    | { kind: 'failed' }
    | { kind: 'ok'; fresh: MessageListItem[] }
  >({ kind: 'loading' });

  useEffect(() => {
    let live = true;
    void studioApi<{ configured?: boolean; messages?: MessageListItem[] }>(
      client,
      '/api/studio/messages/',
    ).then((r) => {
      if (!live) return;
      if (r.status === 503 || (r.body.ok && r.body.configured === false)) {
        return setState({ kind: 'off' });
      }
      if (!r.body.ok) return setState({ kind: 'failed' });
      setState({ kind: 'ok', fresh: (r.body.messages ?? []).filter((m) => m.status === 'new') });
    });
    return () => {
      live = false;
    };
  }, [client]);

  const inbox = linkTo({ tool: 'messages' });
  const model: RowModel = useMemo(() => {
    if (state.kind === 'loading') return { loading: true, summary: '', count: 0, items: [] };
    if (state.kind === 'off') {
      return { loading: false, summary: 'Forms are not set up yet', count: 0, items: [] };
    }
    if (state.kind === 'failed') {
      return { loading: false, summary: 'Could not load just now', count: 0, items: [] };
    }
    const sorted = [...state.fresh].sort(
      (a, b) => Date.parse(b.receivedAt) - Date.parse(a.receivedAt),
    );
    return {
      loading: false,
      summary: sorted.length === 0 ? 'None' : `${sorted.length} new`,
      count: sorted.length,
      items: sorted
        .slice(0, SHOWN)
        .map((m) => (
          <ArtRow
            key={m.key}
            meaning="message"
            title={m.from}
            meta={`${m.form}, ${timeAgo(m.receivedAt, now)}`}
            href={inbox.href}
            onClick={inbox.onClick}
          />
        )),
    };
  }, [state, inbox.href, inbox.onClick, now]);

  return (
    <GlanceRow
      meaning="message"
      label="New messages"
      model={model}
      open={{ text: 'Open inbox', link: inbox }}
    />
  );
}

function RsvpsRow() {
  const state = useRsvpOverview();
  const linkTo = useStudioLink();
  const tool = linkTo({ tool: 'rsvps' });
  const upcoming = state.kind === 'ok' ? state.events.filter((e) => isUpcoming(e)) : [];

  let model: RowModel;
  if (state.kind === 'loading') model = { loading: true, summary: '', count: 0, items: [] };
  else if (state.kind === 'off') {
    model = { loading: false, summary: 'No sign-ups yet', count: 0, items: [] };
  } else if (state.kind === 'failed') {
    model = { loading: false, summary: 'Could not load just now', count: 0, items: [] };
  } else {
    model = {
      loading: false,
      summary: upcoming.length === 0 ? 'None coming up' : `${upcoming.length} coming up`,
      count: upcoming.length,
      items: upcoming.slice(0, SHOWN).map((e) => {
        const link = e.docId ? linkTo({ doc: e.docId, type: e.docType ?? e.docId }) : tool;
        return (
          <ArtRow
            key={e.key}
            meaning="event"
            title={e.name}
            meta={countWords(e)}
            href={link.href}
            onClick={link.onClick}
          />
        );
      }),
    };
  }
  return (
    <GlanceRow
      meaning="event"
      label="RSVPs"
      model={model}
      open={{ text: 'See replies', link: tool }}
    />
  );
}

function StaleRow() {
  const fetchStale = useCallback(
    (client: SanityClient) => client.fetch<StaleInput>(STALE_QUERY, staleParams(Date.now())),
    [],
  );
  const state = useQueue(fetchStale);
  const schema = useSchema();
  const linkTo = useStudioLink();
  const structure = linkTo({ tool: 'structure' });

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

  let model: RowModel;
  if (state.kind === 'loading') model = { loading: true, summary: '', count: 0, items: [] };
  else if (state.kind === 'failed') {
    model = { loading: false, summary: 'Could not check just now', count: 0, items: [] };
  } else {
    model = {
      loading: false,
      summary: items.length === 0 ? 'None' : `${items.length} due`,
      count: items.length,
      items: items.slice(0, SHOWN).map((i) => {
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
      }),
    };
  }
  return (
    <GlanceRow
      meaning="journal"
      label="Due for a refresh"
      model={model}
      open={{ text: 'Open content', link: structure }}
    />
  );
}
