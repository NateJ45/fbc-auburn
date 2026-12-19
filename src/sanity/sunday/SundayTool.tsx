// Foundation, edit with care
// =============================================================================
// This Sunday: get the coming Sunday ready, like a checklist (2026-12-12)
// =============================================================================
// Top to bottom, on a phone first:
//   1. The coming Sunday: its date and gatherings, and any different time.
//   2. The checklist. Each row's state is WORKED OUT from the documents
//      (src/lib/sunday-board.ts); nothing is ticked by hand. Each row has the
//      button that opens the document or makes it.
//   3. "Publish everything for Sunday": the drafts behind those rows, published
//      together with one transaction, then reportPublish() starts the publish card
//      and wakes the "Is it live?" line.
//   4. "New sermon from the livestream": the channel's newest videos (through
//      /api/studio/youtube-latest/); one press makes a sermon draft with the
//      title, the Sunday's date and the video link filled in, and opens it.
// A route that cannot answer (signed out, no channel, YouTube down) shows a calm
// sentence, never an error. Everything written here is a normal Sanity write
// made with the editor's own session.
// =============================================================================
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useClient } from 'sanity';
import { useToast } from '@sanity/ui/toast';
import { CalendarIcon } from '@sanity/icons/Calendar';
import { studioApi, WORKFLOW_API_VERSION } from '../workflow/studioApi';
import { useStudioLink } from '../kit/shared';
import { reportPublish } from '../editor/publishWatch';
import { BRICK_CSS } from '../ui/BrickWall';
import { SundayWall } from './SundayWall';
import {
  KitAction,
  KitBox,
  KitLoading,
  KitNotice,
  KitScope,
  StateStone,
  StoneTag,
  ToolHead,
} from '../kit/ui';
import { pathForDoc } from '../urls';
import type { StudioTarget } from '../../lib/studio-kit';
import { addDays, churchClock } from '../../lib/church-calendar';
import { monthDay } from '../../lib/church-facts';
import { PASTOR_QUERY, buildSermon } from '../../lib/quick-updates';
import { youtubeId } from '../../lib/sermons';
import type { FeedVideo } from '../../lib/youtube-feed';
import {
  buildBoard,
  draftIdOf,
  sundayTitle,
  versionsOf,
  type Board,
  type BoardData,
  type DraftItem,
  type Row,
  type RowKey,
  type SermonRead,
  type SettingsRead,
} from '../../lib/sunday-board';

export const YOUTUBE_API = '/api/studio/youtube-latest/';

// ── Reading ─────────────────────────────────────────────────────────────────

const SETTINGS_QUERY = `*[_type == "siteSettings"]{
  _id, _type, serviceTimes[]{ _key, label, day, time, note, dinnerTime, homeTime, confirmed },
  timeChanges[]{ _key, date, change, service, time, label, note },
  liveStreamUrl, youtubeChannelId, socialFacebook, socialLinks[]{ platform, url }, publishAt
}`;

const REST_QUERY = `{
  "sermons": *[_type == "sermon" && date == $sunday]{ _id, _type, title, date, passage, "slug": slug.current, videoUrl, publishAt },
  "bulletins": *[_type == "download" && category == "bulletin" && date >= $from && date <= $sunday]{ _id, _type, title, category, date, "hasFile": defined(file.asset), publishAt },
  "notices": *[_type == "announcement" && (!defined(endDate) || dateTime(endDate) >= dateTime($yesterday))]{ _id, _type, internalTitle, message, enabled, startDate, endDate, publishAt },
  "events": *[_type == "event" && defined(start) && (dateTime(start) >= dateTime($weekAgo) || (defined(repeats) && repeats != "none" && (!defined(endsOn) || endsOn >= $today)))]{ _id, _type, title, "slug": slug.current, start, end, allDay, days, location, cancelled, repeats, weekdays, every, endsOn, skipDates, publishAt },
  "usedVideos": *[_type == "sermon" && defined(videoUrl)] | order(date desc)[0...80]{ _id, videoUrl }
}`;

export interface Loaded {
  board: Board;
  data: BoardData;
  /** YouTube video id -> the sermon (published id) that already uses it. */
  usedVideos: Record<string, string>;
  now: Date;
}

type Load = { kind: 'loading' } | { kind: 'error' } | { kind: 'ready'; loaded: Loaded };

/** Today's date, then the coming Sunday from the settings, then everything dated by it. */
export async function readBoard(client: ReturnType<typeof useClient>, now: Date): Promise<Loaded> {
  const settings = (await client.fetch<SettingsRead[]>(SETTINGS_QUERY)) ?? [];
  // The first pass only finds the date; the board is built again once the rest is read.
  const first = buildBoard({ settings, sermons: [], bulletins: [], notices: [], events: [] }, now);
  const sunday = first.date;
  const today = churchClock(now).date;
  const rest = await client.fetch<
    Omit<BoardData, 'settings'> & { usedVideos: { _id: string; videoUrl: string }[] }
  >(REST_QUERY, {
    sunday,
    from: addDays(sunday, -6),
    today,
    weekAgo: `${addDays(today, -14)}T00:00:00Z`,
    yesterday: new Date(now.getTime() - 86_400_000).toISOString(),
  });
  const data: BoardData = {
    settings,
    sermons: rest?.sermons ?? [],
    bulletins: rest?.bulletins ?? [],
    notices: rest?.notices ?? [],
    events: rest?.events ?? [],
  };
  const usedVideos: Record<string, string> = {};
  for (const v of rest?.usedVideos ?? []) {
    const id = youtubeId(v.videoUrl);
    if (id) usedVideos[id] = v._id.replace(/^drafts\./, '');
  }
  return { board: buildBoard(data, now, pathForDoc), data, usedVideos, now };
}

// ── Writing ─────────────────────────────────────────────────────────────────

/** Publish drafts the way Sanity's own Publish does: copy each over its published id, drop the draft. */
async function publishDrafts(
  client: ReturnType<typeof useClient>,
  items: DraftItem[],
): Promise<void> {
  const drafts = await client.getDocuments<Record<string, unknown> & { _id: string }>(
    items.map((i) => draftIdOf(i.id)),
  );
  const tx = client.transaction();
  for (const d of drafts) {
    if (!d) continue;
    // System fields are Sanity's to set; everything else carries over unchanged.
    const { _rev, _updatedAt, ...rest } = d as Record<string, unknown> & { _id: string };
    void _rev;
    void _updatedAt;
    tx.createOrReplace({ ...rest, _id: d._id.replace(/^drafts\./, '') } as never);
    tx.delete(d._id);
  }
  await tx.commit();
}

const newId = () => `drafts.${crypto.randomUUID()}`;

// ── Words ───────────────────────────────────────────────────────────────────

const ROW_STONE: Record<Row['state'], 'done' | 'todo' | 'now'> = {
  done: 'done',
  draft: 'now',
  todo: 'todo',
  none: 'todo',
};

const POSTED = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  timeZone: 'America/New_York',
});

const STYLE = `
.sun{display:grid;gap:20px;max-width:760px;margin:0 auto;padding:16px 16px 56px;min-width:0}
.sun *{box-sizing:border-box}
.sun__when{display:grid;gap:10px;padding:20px;background:var(--ui-surface);border:1px solid var(--ui-rule);border-radius:var(--ui-radius)}
.sun__date{font-family:var(--ui-display);font-weight:var(--ui-display-weight);font-size:clamp(26px,5vw + 8px,36px);line-height:1.1;color:var(--ui-heading);overflow-wrap:anywhere}
.sun__gatherings{list-style:none;margin:0;padding:0;display:grid;gap:6px;font-size:17px}
.sun__gatherings li{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:baseline}
.sun__time{font-weight:700;color:var(--ui-heading);min-width:5.4em}
.sun__note{color:var(--ui-muted);font-size:15px}
.sun__left{margin:0;font-size:17px;color:var(--ui-muted)}
.sun__rows{list-style:none;margin:0;padding:0;display:grid}
.sun__row{display:grid;grid-template-columns:40px minmax(0,1fr);gap:4px 14px;padding:16px 0;border-top:1px solid var(--ui-rule)}
.sun__row:first-child{border-top:0;padding-top:4px}
.sun__stone{grid-row:1 / span 2;width:40px}
.sun__words{min-width:0}
.sun__headline{margin:0;font-size:17px;font-weight:700;color:var(--ui-heading);line-height:1.3;display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center}
.sun__detail{margin:4px 0 0;color:var(--ui-muted);font-size:15.5px;line-height:1.5;overflow-wrap:anywhere}
.sun__actions{grid-column:2;display:flex;flex-wrap:wrap;gap:8px;margin-top:6px}
.sun__drafts{list-style:none;margin:0 0 14px;padding:0;display:grid}
.sun__draft{display:grid;grid-template-columns:28px minmax(0,1fr);gap:2px 12px;padding:12px 0;border-top:1px solid var(--ui-rule)}
.sun__draft:first-child{border-top:0}
.sun__box{width:26px;height:26px;margin:0;padding:0;border:2px solid var(--ui-heading);border-radius:6px;background:var(--ui-surface);color:var(--ui-surface);display:grid;place-items:center;cursor:pointer}
.sun__box[aria-checked=true]{background:var(--ui-heading)}
.sun__box:disabled{opacity:.5;cursor:default}
.sun__box:focus-visible{outline:3px solid var(--ui-focus);outline-offset:3px}
.sun__box svg{width:16px;height:16px;display:none}
.sun__box[aria-checked=true] svg{display:block}
.sun__gap{display:block;width:26px;height:2px;margin-top:12px;background:var(--ui-rule);border-radius:2px}
.sun__draft label{display:block;font-size:16.5px;font-weight:650;color:var(--ui-heading);overflow-wrap:anywhere;cursor:pointer}
.sun__draft p{grid-column:2;margin:0;font-size:15px;color:var(--ui-muted)}
.sun__draft--off label{font-weight:500;color:var(--ui-muted)}
.sun__video{display:grid;gap:8px;padding:14px 0;border-top:1px solid var(--ui-rule)}
.sun__video:first-child{border-top:0;padding-top:2px}
.sun__video-title{margin:0;font-size:17px;font-weight:700;color:var(--ui-heading);overflow-wrap:anywhere}
.sun__muted{margin:0;font-size:15.5px;color:var(--ui-muted);line-height:1.5}
.sun__stack{display:grid;gap:12px}
@media (min-width:640px){.sun{padding:24px 24px 64px}.sun__row{padding:18px 0}.sun__actions{margin-top:8px}}
`;

// ── The tool ────────────────────────────────────────────────────────────────

export function SundayTool() {
  const client = useClient({ apiVersion: WORKFLOW_API_VERSION });
  const [load, setLoad] = useState<Load>({ kind: 'loading' });

  const reload = useCallback(async () => {
    try {
      const loaded = await readBoard(client, new Date());
      setLoad({ kind: 'ready', loaded });
    } catch {
      setLoad((prev) => (prev.kind === 'ready' ? prev : { kind: 'error' }));
    }
  }, [client]);

  useEffect(() => {
    void reload();
    // Coming back from editing a document: read it again.
    const onFocus = () => void reload();
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [reload]);

  return (
    <KitScope>
      <style>{STYLE + BRICK_CSS}</style>
      <div className="sun">
        <ToolHead
          title="This Sunday"
          lead="Everything for the coming Sunday in one place. Each line checks itself, so you can see what is ready and what is waiting."
          icon={CalendarIcon}
        />
        {load.kind === 'loading' && <KitLoading label="Looking at Sunday" />}
        {load.kind === 'error' && (
          <KitNotice tone="plain" title="Sunday could not be read just now">
            The Studio could not reach the website&apos;s content. Check the connection, then open
            this page again.
          </KitNotice>
        )}
        {load.kind === 'ready' && <Ready loaded={load.loaded} reload={reload} />}
      </div>
    </KitScope>
  );
}

function Ready({ loaded, reload }: { loaded: Loaded; reload: () => Promise<void> }) {
  const { board } = loaded;
  const linkTo = useStudioLink();
  const client = useClient({ apiVersion: WORKFLOW_API_VERSION });
  const [busy, setBusy] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  const go = useCallback(
    (target: StudioTarget) => linkTo(target).onClick({ preventDefault: () => undefined }),
    [linkTo],
  );

  // Make a draft with the Sunday's date already in it, then open it.
  const make = async (key: string, doc: Record<string, unknown>, type: string) => {
    setBusy(key);
    setProblem(null);
    try {
      const id = newId();
      await client.create({ ...doc, _id: id, _type: type } as never);
      go({ doc: id.replace(/^drafts\./, ''), type });
    } catch {
      setProblem('The Studio could not start that just now. Try again in a moment.');
      setBusy(null);
    }
  };

  const sunday = board.sunday;
  const date = board.date;

  const addSermon = async () => {
    let pastor: string | null = null;
    try {
      pastor = await client.fetch<string | null>(PASTOR_QUERY);
    } catch {
      pastor = null;
    }
    await make(
      'sermon',
      {
        date,
        service: 'sunday-morning',
        ...(pastor ? { preacher: { _type: 'reference', _ref: pastor } } : {}),
      },
      'sermon',
    );
  };
  const addBulletin = () =>
    make(
      'bulletin',
      { category: 'bulletin', date, title: `Bulletin for ${monthDay(date)}` },
      'download',
    );

  const actions = (row: Row): ReactNode => {
    const open = row.open;
    switch (row.key as RowKey) {
      case 'sermon':
        return open ? (
          <KitAction {...linkTo({ doc: open.id, type: open.type })}>Open the sermon</KitAction>
        ) : (
          <KitAction strong onClick={addSermon} disabled={busy === 'sermon'}>
            Add the sermon
          </KitAction>
        );
      case 'bulletin':
        return open ? (
          <KitAction {...linkTo({ doc: open.id, type: open.type })}>Open the bulletin</KitAction>
        ) : (
          <KitAction strong onClick={addBulletin} disabled={busy === 'bulletin'}>
            Add the bulletin
          </KitAction>
        );
      case 'notices':
        return (
          <>
            <KitAction {...linkTo({ pane: 'content;announcement' })}>See notices</KitAction>
            <KitAction {...linkTo({ create: 'announcement' })}>Add a notice</KitAction>
          </>
        );
      case 'events':
        return (
          <>
            <KitAction {...linkTo({ pane: 'events;event' })}>See events</KitAction>
            <KitAction {...linkTo({ create: 'event' })}>Add an event</KitAction>
          </>
        );
      case 'times':
        return (
          <KitAction
            {...linkTo({ doc: 'siteSettings', type: 'siteSettings', field: 'timeChanges' })}
          >
            {sunday?.changed ? 'Change it' : 'Set a different time'}
          </KitAction>
        );
      case 'live':
        return (
          <KitAction
            {...linkTo({ doc: 'siteSettings', type: 'siteSettings', field: 'liveStreamUrl' })}
          >
            {board.facts.liveUrl ? 'Check the link' : 'Add the link'}
          </KitAction>
        );
    }
  };

  const left = board.left;
  return (
    <>
      <section className="sun__when" aria-label="The coming Sunday">
        {sunday ? (
          <>
            <h2 className="sun__date">{sundayTitle(sunday)}</h2>
            <ul className="sun__gatherings">
              {board.gatherings.map((g) => (
                <li key={`${g.time}-${g.label}`}>
                  <span className="sun__time">{g.time}</span>
                  <span>{g.label}</span>
                  {g.note && <span className="sun__note">{g.note}</span>}
                </li>
              ))}
              {board.gatherings.length === 0 && (
                <li>
                  <span>No gathering this Sunday.</span>
                </li>
              )}
            </ul>
            {sunday.changed && (
              <KitNotice tone="tip" title="A different Sunday">
                {sunday.change || 'The usual times are changed for this Sunday.'}
              </KitNotice>
            )}
          </>
        ) : (
          <KitNotice tone="plain" title="No Sunday gathering is set yet">
            Add the Sunday times under Church facts and this page will name the day.
          </KitNotice>
        )}
        <SundayWall board={board} />
        <p className="sun__left" role="status">
          {left === 0
            ? 'The wall is up. Everything needed for Sunday is ready.'
            : left === 1
              ? 'One thing left to finish.'
              : `${left} things left to finish.`}
        </p>
      </section>

      {problem && (
        <KitNotice tone="careful" title="That did not work">
          {problem}
        </KitNotice>
      )}

      <KitBox title="Ready for Sunday" edge>
        <ol className="sun__rows">
          {board.rows.map((row, i) => (
            <li key={row.key} className="sun__row">
              <span
                className="sun__stone"
                role="img"
                aria-label={
                  row.state === 'done'
                    ? 'Ready'
                    : row.state === 'draft'
                      ? 'Started'
                      : row.state === 'none'
                        ? 'Nothing needed'
                        : 'To do'
                }
              >
                <StateStone state={ROW_STONE[row.state]} index={i} n={i + 1} size={40} />
              </span>
              <div className="sun__words">
                <p className="sun__headline">
                  {row.headline}
                  {row.optional && <StoneTag>Optional</StoneTag>}
                </p>
                <p className="sun__detail">{row.detail}</p>
              </div>
              <div className="sun__actions">{actions(row)}</div>
            </li>
          ))}
        </ol>
      </KitBox>

      <PublishBox drafts={board.drafts} now={loaded.now} reload={reload} />

      <LivestreamBox loaded={loaded} reload={reload} go={go} />
    </>
  );
}

// ── Publish everything ──────────────────────────────────────────────────────

function PublishBox({
  drafts,
  now,
  reload,
}: {
  drafts: DraftItem[];
  now: Date;
  reload: () => Promise<void>;
}) {
  const client = useClient({ apiVersion: WORKFLOW_API_VERSION });
  const toast = useToast();
  const linkTo = useStudioLink();
  void now;
  // Church facts carries every other unpublished change too, so it starts unticked.
  const [off, setOff] = useState<Set<string>>(
    () => new Set(drafts.filter((d) => d.wide).map((d) => d.id)),
  );
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: 'note' | 'careful'; text: string } | null>(null);

  const ready = useMemo(
    () => drafts.filter((d) => d.problems.length === 0 && !d.scheduled && !d.addressChanged),
    [drafts],
  );
  const picked = ready.filter((d) => !off.has(d.id));

  const toggle = (id: string, on: boolean) =>
    setOff((prev) => {
      const next = new Set(prev);
      if (on) next.delete(id);
      else next.add(id);
      return next;
    });

  const publish = async () => {
    setBusy(true);
    setMessage(null);
    try {
      await publishDrafts(client, picked);
      // The bricks in the corner follow it to the website (it also tells Home and the status line).
      reportPublish(toast.push, null, new Date().toISOString());
      const n = picked.length;
      const text = `${n === 1 ? 'One item is' : `${n} items are`} published. The website updates itself in a few minutes.`;
      setMessage({ tone: 'note', text });
      await reload();
    } catch {
      setMessage({
        tone: 'careful',
        text: 'Nothing was published. One of them probably points at something that is not published yet. Open each one and press Publish to see what it needs.',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <KitBox title="Publish everything for Sunday">
      {drafts.length === 0 ? (
        <p className="sun__muted">
          Nothing is waiting. Everything saved for this Sunday is already published.
        </p>
      ) : (
        <>
          <p className="sun__muted" style={{ marginBottom: 8 }}>
            These are saved but not on the website yet. Tick what to publish, then press the button.
          </p>
          <ul className="sun__drafts">
            {drafts.map((d) => {
              const blocked = d.problems.length > 0 || d.scheduled || d.addressChanged;
              const id = `sun-pub-${d.id}`;
              return (
                <li key={d.id} className={blocked ? 'sun__draft sun__draft--off' : 'sun__draft'}>
                  {blocked ? (
                    <span className="sun__gap" aria-hidden />
                  ) : (
                    <button
                      type="button"
                      id={id}
                      role="checkbox"
                      className="sun__box"
                      aria-checked={!off.has(d.id)}
                      aria-labelledby={`${id}-label`}
                      disabled={busy}
                      onClick={() => toggle(d.id, off.has(d.id))}
                    >
                      <svg
                        viewBox="0 0 16 16"
                        aria-hidden
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M3 8.5l3.2 3.2L13 4.8" />
                      </svg>
                    </button>
                  )}
                  <label id={`${id}-label`} htmlFor={id}>
                    {d.kind === d.name ? d.name : `${d.kind}: ${d.name}`}
                  </label>
                  {d.scheduled && <p>This one is set to publish itself, so it is left alone.</p>}
                  {d.addressChanged && !d.scheduled && (
                    <p>
                      Its web address changed: open it and publish there.{' '}
                      <a {...linkTo({ doc: d.id, type: d.type })}>Open it</a>
                    </p>
                  )}
                  {!d.scheduled && !d.addressChanged && d.problems.length > 0 && (
                    <p>
                      Needs {d.problems.join(', ')} first.{' '}
                      <a {...linkTo({ doc: d.id, type: d.type })}>Open it</a>
                    </p>
                  )}
                  {d.wide && d.problems.length === 0 && !d.scheduled && (
                    <p>This also publishes any other changes waiting in Church facts.</p>
                  )}
                </li>
              );
            })}
          </ul>
          <KitAction strong onClick={publish} disabled={busy || picked.length === 0}>
            {busy
              ? 'Publishing'
              : picked.length === 0
                ? 'Nothing ticked'
                : `Publish ${picked.length === 1 ? 'this one' : `these ${picked.length}`}`}
          </KitAction>
        </>
      )}
      {message && (
        <div style={{ marginTop: 14 }}>
          <KitNotice tone={message.tone}>{message.text}</KitNotice>
        </div>
      )}
    </KitBox>
  );
}

// ── The livestream ──────────────────────────────────────────────────────────

type Feed =
  | { kind: 'loading' }
  | { kind: 'ready'; videos: FeedVideo[] }
  | { kind: 'unset' }
  | { kind: 'unavailable'; text: string };

function LivestreamBox({
  loaded,
  reload,
  go,
}: {
  loaded: Loaded;
  reload: () => Promise<void>;
  go: (target: StudioTarget) => void;
}) {
  const client = useClient({ apiVersion: WORKFLOW_API_VERSION });
  const linkTo = useStudioLink();
  const [feed, setFeed] = useState<Feed>({ kind: 'loading' });
  const [busy, setBusy] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const sunday = loaded.board.date;

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const r = await studioApi<{ configured?: boolean; videos?: FeedVideo[] }>(
        client,
        YOUTUBE_API,
      );
      if (cancelled) return;
      if (r.body.ok && r.body.configured === false) setFeed({ kind: 'unset' });
      else if (r.body.ok) setFeed({ kind: 'ready', videos: r.body.videos ?? [] });
      else
        setFeed({
          kind: 'unavailable',
          text:
            r.status === 401 || r.status === 0
              ? (r.body.error ?? 'The Studio could not check YouTube from here just now.')
              : 'YouTube did not answer just now. Try again in a little while.',
        });
    })();
    return () => {
      cancelled = true;
    };
  }, [client]);

  // This Sunday's sermon, when one is already started: the video goes onto it.
  const existing = useMemo(() => {
    const [v] = versionsOf(loaded.data.sermons as SermonRead[]);
    return v && !v.current.videoUrl ? v : null;
  }, [loaded.data.sermons]);

  const useVideo = async (video: FeedVideo) => {
    setBusy(video.id);
    setProblem(null);
    try {
      if (existing) {
        const draftId = draftIdOf(existing.id);
        const full = await client.getDocument<Record<string, unknown> & { _id: string }>(
          existing.draft ? draftId : existing.id,
        );
        if (!full) throw new Error('gone');
        const { _rev, _updatedAt, _createdAt, ...rest } = full as Record<string, unknown>;
        void _rev;
        void _updatedAt;
        void _createdAt;
        await client
          .transaction()
          .createIfNotExists({ ...rest, _id: draftId } as never)
          .patch(draftId, { set: { videoUrl: video.url } })
          .commit();
        go({ doc: existing.id, type: 'sermon' });
        return;
      }
      let pastor: string | null = null;
      try {
        pastor = await client.fetch<string | null>(PASTOR_QUERY);
      } catch {
        pastor = null;
      }
      const doc = buildSermon({ title: video.title, date: sunday, videoUrl: video.url }, pastor);
      const id = crypto.randomUUID();
      await client.create({ ...doc, _id: `drafts.${id}` } as never);
      go({ doc: id, type: 'sermon' });
    } catch {
      setProblem('The Studio could not make the sermon just now. Try again in a moment.');
      setBusy(null);
      void reload();
    }
  };

  return (
    <KitBox title="New sermon from the livestream">
      {feed.kind === 'loading' && <KitLoading label="Looking at YouTube" />}
      {feed.kind === 'unset' && (
        <div className="sun__stack">
          <p className="sun__muted">
            Add the church&apos;s YouTube channel in Church facts and its newest video will show
            here, ready to become a sermon.
          </p>
          <div>
            <KitAction
              {...linkTo({ doc: 'siteSettings', type: 'siteSettings', field: 'youtubeChannelId' })}
            >
              Add the YouTube channel
            </KitAction>
          </div>
        </div>
      )}
      {feed.kind === 'unavailable' && <p className="sun__muted">{feed.text}</p>}
      {feed.kind === 'ready' && feed.videos.length === 0 && (
        <p className="sun__muted">No videos found on the channel yet.</p>
      )}
      {feed.kind === 'ready' && feed.videos.length > 0 && (
        <div>
          <p className="sun__muted" style={{ marginBottom: 6 }}>
            {existing
              ? "Pick the video to put on this Sunday's sermon."
              : 'Pick a video to start a sermon draft. The title and the video link are filled in for you.'}
          </p>
          {feed.videos.map((v, i) => {
            const used = loaded.usedVideos[v.id];
            return (
              <div key={v.id} className="sun__video">
                <p className="sun__video-title">{v.title}</p>
                <p className="sun__muted">Posted {POSTED.format(new Date(v.published))}</p>
                <div className="sun__actions" style={{ gridColumn: 'auto', marginTop: 0 }}>
                  {used ? (
                    <>
                      <StoneTag>Already a sermon</StoneTag>
                      <KitAction {...linkTo({ doc: used, type: 'sermon' })}>Open it</KitAction>
                    </>
                  ) : (
                    <KitAction
                      strong={i === 0}
                      onClick={() => void useVideo(v)}
                      disabled={busy !== null}
                    >
                      {busy === v.id
                        ? 'Starting'
                        : existing
                          ? "Add to this Sunday's sermon"
                          : 'Make a sermon draft'}
                    </KitAction>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
      {problem && (
        <div style={{ marginTop: 12 }}>
          <KitNotice tone="careful">{problem}</KitNotice>
        </div>
      )}
    </KitBox>
  );
}
