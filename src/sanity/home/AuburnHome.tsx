// Foundation, edit with care (the words and the four quick actions are safe to edit)
// =============================================================================
// Studio Home, the calm version (FBC Auburn, 2026-12-12)
// =============================================================================
// Auburn's own Home tool. The kit's HomeTool (a PORTABLE starter copy) drew a
// banner, seven tiles and about a dozen cards that all competed. This one is
// modelled on the homes in Mintlify and Plane: one greeting, one "Your website"
// card, four quick actions, one "Needs you" list, and two short lists and a
// stats strip below. auburnShell (src/sanity/shell/AuburnShell.tsx) swaps it in
// for the kit's component on the 'home' tool, so the kit stays untouched.
//
//   Greeting band  "Good evening, Nathan", the date and the quick actions in
//                  one compact row (Add Sunday's sermon, Quick update, Page,
//                  Event, This Sunday), Auburn's stepping stones at the foot.
//   Your website   a live thumbnail of the home page (a scaled iframe of /,
//                  scripts off so no visit is counted), Live / Updating pill,
//                  "Updated 6 minutes ago" (/build-info.json), View the website,
//                  and the launch list as a bar with a disclosure.
//   Needs you      Checkup findings, open requests, new messages, unpublished
//                  changes and sign-ups, merged and ordered by mergeNeeds()
//                  (src/lib/studio-needs.ts, tested). Six, then "Show all".
//   Coming up      changes set to publish by themselves (from the same drafts
//                  read as Needs you).
//   Recent edits   the last five documents changed (shellData.ts).
//   Stats strip    visits this week and Google clicks, one slim row.
//
// Every card reserves its height while it loads and shows one skeleton, so the
// page never jumps; an empty list shows the church's own illustrated icon and
// one action (EmptyState). Only a card that needs attention gets a colour edge.
// Statuses use the one pill system (src/sanity/ui/status.tsx).
// CSS: home.css.ts on the shared surface system (src/sanity/ui/surface.ts);
// container queries on .ahm, so the layout follows the pane.
// Detail: docs/agent/studio-home-cards.md.
// =============================================================================

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
} from 'react';
import { useClient, useCurrentUser, useSchema, useWorkspace } from 'sanity';
import type { SanityClient } from 'sanity';
import { BoltIcon } from '@sanity/icons/Bolt';
import { CalendarIcon } from '@sanity/icons/Calendar';
import { CheckmarkIcon } from '@sanity/icons/Checkmark';
import { ChevronDownIcon } from '@sanity/icons/ChevronDown';
import { DocumentIcon } from '@sanity/icons/Document';
import { EarthGlobeIcon } from '@sanity/icons/EarthGlobe';
import { LaunchIcon } from '@sanity/icons/Launch';
import { MicrophoneIcon } from '@sanity/icons/Microphone';
import { SunIcon } from '@sanity/icons/Sun';
import { WarningOutlineIcon } from '@sanity/icons/WarningOutline';
import type { KitConfig } from '../kit/types';
import {
  API_VERSION,
  studioToken,
  useCheckup,
  useLiveData,
  useStaffView,
  useStudioLink,
  useTryAgain,
} from '../kit/shared';
import { WHATS_NEW_EVENT, startTour } from '../kit/StudioTour';
import {
  deployProblem,
  firstName,
  greeting,
  liveStatus,
  timeAgo,
  type StudioTarget,
} from '../../lib/studio-kit';
import { comingUp, fixItList, todayLine } from '../../lib/studio-home';
import { LAUNCH_QUERY, launchItems, launchProgress, parseTicked } from '../../lib/studio-launch';
import {
  mergeNeeds,
  needsAttention,
  needsSummary,
  type NeedDraft,
  type NeedFinding,
  type NeedMessage,
  type NeedRequest,
  type NeedRsvp,
  type NeedStale,
} from '../../lib/studio-needs';
import type { MessageListItem } from '../../lib/studio-messages';
import { STALE_QUERY, staleItems, staleParams, type StaleInput } from '../../lib/studio-stale';
import type { VisitorsReport } from '../../lib/studio-analytics';
import type { SearchReport } from '../../lib/studio-google';
import { NeedPill, StatusPill, TonePill, type PillTone } from '../ui/status';
import { EmptyState, Skeleton } from '../ui/EmptyState';
import { studioApi, WORKFLOW_API_VERSION } from '../workflow/studioApi';
import { loadRequests, REQUESTS_CHANGED } from '../requests/api';
import { useRsvpOverview } from '../mail/rsvpData';
import { useRecentDocsState, CONTENT_DOCS, NAME } from '../shell/shellData';
import { deskTypeIcon } from '../shell/deskIcons';
import { useQueue, type QueueState } from './useQueue';
import { HOME_CSS } from './home.css';
import { WeekCard } from './WeekCard';
import { DELIGHT_CSS, MOMENTS, ms, play, useOncePerSession, WordReveal } from '../ui/delight';
import { MOTION } from '../ui/surface';

const SHOWN = 6;

/**
 * Join class names. Not a template literal: the Tailwind prettier plugin trims the leading
 * space of a conditional class inside one (``a${x ? ' b' : ''}`` became `ab`), which broke
 * the alert edge before 2026-12-13.
 */
const cx = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).join(' ');

const has = (tools: { name: string }[], name: string) => tools.some((t) => t.name === name);

/** Where the site lives: the address the Studio is open on. */
const siteHome = () => (typeof window === 'undefined' ? '/' : `${window.location.origin}/`);

// -----------------------------------------------------------------------------
// The card frame: a white card, a display-face title, an optional note and link.
// `alert` is the only way to get the colour edge and the icon.
// -----------------------------------------------------------------------------

function Card({
  title,
  count,
  note,
  link,
  alert,
  tour,
  className,
  children,
}: {
  title: string;
  /** A number beside the title (tabular figures), brick when the card is on alert. */
  count?: number;
  note?: ReactNode;
  link?: ReactNode;
  alert?: boolean;
  tour?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={cx('asu-card', alert && 'asu-card--alert', className)}
      data-tour={tour}
      aria-label={title}
    >
      <header className="ahm-card__head">
        <h2 className="ahm-card__title">
          {alert ? <WarningOutlineIcon aria-hidden style={{ color: 'currentColor' }} /> : null}
          {title}
          {count ? <span className="ahm-card__count asu-num">{count}</span> : null}
        </h2>
        {note ? <span className="ahm-card__note">{note}</span> : null}
        {link ? <span className="ahm-card__link">{link}</span> : null}
      </header>
      {children}
    </section>
  );
}

function Calm({ children }: { children: ReactNode }) {
  return <p className="ahm-calm">{children}</p>;
}

/** A link inside the Studio (the router does the work; Ctrl-click opens a tab). */
function Go({
  target,
  className,
  children,
}: {
  target: StudioTarget;
  className?: string;
  children: ReactNode;
}) {
  const linkTo = useStudioLink();
  const link = linkTo(target);
  return (
    <a href={link.href} onClick={link.onClick} className={className ?? 'ahm-link'}>
      {children}
    </a>
  );
}

// -----------------------------------------------------------------------------
// Greeting
// -----------------------------------------------------------------------------

/** The verse the site already shows (Site settings, Footer: the verse), when one is typed. */
interface Verse {
  text?: string;
  reference?: string;
}
const VERSE_QUERY = `*[_id == "siteSettings"][0].footerVerse{text, reference}`;

/** Reads the verse once; nothing shows until it arrives, and a failed read shows nothing. */
function useVerse(): Verse | null {
  const client = useClient({ apiVersion: WORKFLOW_API_VERSION });
  const [verse, setVerse] = useState<Verse | null>(null);
  useEffect(() => {
    let live = true;
    client
      .fetch<Verse | null>(VERSE_QUERY, {}, { perspective: 'published' })
      .then((v) => live && setVerse(v?.text?.trim() ? v : null))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [client]);
  return verse;
}

function Greeting() {
  const user = useCurrentUser();
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(id);
  }, []);
  // The hello rises in word by word once per browser session (text-reveal-01), never
  // on later visits to Home and never with reduced motion. It switches to plain text
  // once played, so the minute tick never replays it.
  const first = useOncePerSession('auburn-home-greeted');
  const [reveal, setReveal] = useState(first);
  useEffect(() => {
    if (!reveal) return;
    const t = window.setTimeout(() => setReveal(false), 2500);
    return () => window.clearTimeout(t);
  }, [reveal]);
  const verse = useVerse();
  const hello = `${greeting(now)}, ${firstName(user?.name)}`;
  return (
    <section className="ahm-band" aria-label="Welcome">
      <header className="ahm-greet" data-tour="home-banner">
        <h1 className="ahm-greet__hello">
          <WordReveal text={hello} play={reveal} />
        </h1>
        <p className="ahm-greet__date">
          {todayLine(now)}
          <span className="ahm-greet__sep" aria-hidden>
            ·
          </span>
          <span className="ahm-greet__safe">Nothing is public until you press Publish.</span>
        </p>
        {verse?.text ? (
          <p className="ahm-greet__verse">
            <span className="ahm-greet__verse-text">
              <WordReveal text={verse.text} play={reveal} delay={180} stagger={12} />
            </span>
            {verse.reference ? (
              <span className="ahm-greet__verse-ref">{verse.reference}</span>
            ) : null}
          </p>
        ) : null}
      </header>
      <QuickActions />
    </section>
  );
}

// -----------------------------------------------------------------------------
// Your website
// -----------------------------------------------------------------------------

/** The page's virtual size inside the thumbnail: a laptop screen. */
const SHOT_W = 1440;
const SHOT_H = 900;

/**
 * The live home page, scaled to the card. Scripts are off (sandbox without allow-scripts),
 * so the visitor counter never runs and nothing moves; pointer events are off, so the
 * whole picture is just a link. A skeleton holds the space until the page has painted.
 */
function SiteShot() {
  const view = useRef<HTMLSpanElement>(null);
  const [scale, setScale] = useState(0);
  // 'wait' until the page has painted, 'shown' once it has, 'none' when it never does:
  // then the card drops the frame rather than show an empty box.
  const [state, setState] = useState<'wait' | 'shown' | 'none'>('wait');
  const frame = useRef<HTMLIFrameElement>(null);
  // Show the page once its HTML has been read, not after every picture and font (the
  // load event can wait seconds on a slow phone). Same origin, so the frame's document
  // can be looked at. The frame is lazy, so on a phone it loads only when scrolled near:
  // until then the skeleton holds the space. A page that loads with an empty body is 'none'.
  useEffect(() => {
    if (state !== 'wait' || scale === 0) return;
    const id = window.setInterval(() => {
      let painted = false;
      try {
        const doc = frame.current?.contentDocument;
        // Painted once the header and the top of the page have been laid out (the parser
        // can still be reading the rest, so readyState may say loading).
        painted = Boolean(doc && doc.URL !== 'about:blank' && (doc.body?.scrollHeight ?? 0) > 600);
      } catch {
        painted = true;
      }
      if (painted) setState('shown');
    }, 200);
    return () => window.clearInterval(id);
  }, [state, scale]);
  useLayoutEffect(() => {
    const el = view.current;
    if (!el) return;
    const measure = () => setScale(el.clientWidth / SHOT_W);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  if (state === 'none') return null;
  const host = typeof window === 'undefined' ? '' : window.location.host;
  return (
    <a
      className="ahm-shot"
      href={siteHome()}
      target="_blank"
      rel="noopener"
      aria-label="Open the website in a new tab"
    >
      <span className="ahm-shot__bar" aria-hidden>
        <EarthGlobeIcon />
        {host}
      </span>
      <span ref={view} className="ahm-shot__view">
        {state === 'wait' ? (
          <span className="ahm-shot__skel" aria-hidden>
            <span className="asu-skel__line" />
            <span className="asu-skel__line" />
            <span className="asu-skel__line" />
            <span className="asu-skel__line" />
          </span>
        ) : null}
        {scale > 0 ? (
          <iframe
            ref={frame}
            title="The website's home page"
            src="/"
            tabIndex={-1}
            aria-hidden
            loading="lazy"
            sandbox="allow-same-origin"
            onLoad={() => {
              try {
                const h = frame.current?.contentDocument?.body?.scrollHeight ?? 0;
                setState(h > 200 ? 'shown' : 'none');
              } catch {
                setState('shown');
              }
            }}
            className="ahm-shot__frame"
            style={{
              width: SHOT_W,
              height: SHOT_H,
              transform: `scale(${scale})`,
              opacity: state === 'shown' ? 1 : 0,
            }}
          />
        ) : null}
      </span>
    </a>
  );
}

type LivePill = { label: string; tone: PillTone; hint: string } | null;

function SiteCard({ config }: { config: KitConfig }) {
  const { tools } = useWorkspace();
  const live = useLiveData();
  const retry = useTryAgain();
  const now = live?.now ?? Date.now();
  const status = live
    ? liveStatus(live.builtAt, live.lastPublish, now, config.liveSlowAfterMinutes)
    : null;
  const problem = live ? deployProblem(live.deploy, config.helper.name) : null;

  const pill: LivePill = problem
    ? { label: 'Update failed', tone: 'alert', hint: 'The last update did not go live' }
    : !status
      ? null
      : status.state === 'live'
        ? { label: 'Live', tone: 'ok', hint: 'The website shows your latest published changes' }
        : status.state === 'on-its-way'
          ? { label: 'Updating', tone: 'warn', hint: 'Your latest changes are on their way' }
          : status.state === 'slow'
            ? { label: 'Taking a while', tone: 'warn', hint: 'The update is slower than usual' }
            : null;

  return (
    <Card
      title="Your website"
      tour="home-is-it-live"
      className="ahm-site"
      alert={Boolean(problem)}
      note={
        pill ? (
          <TonePill tone={pill.tone} label={pill.label} hint={pill.hint} />
        ) : (
          <span className="ahm-pill-wait" aria-hidden />
        )
      }
    >
      <SiteShot />
      <div className="ahm-site__row">
        <p className="ahm-site__when">
          {!live ? (
            <span className="ahm-skel-inline" aria-label="Checking" />
          ) : live.builtAt ? (
            <>Updated {timeAgo(live.builtAt, now)}</>
          ) : (
            'Not built yet'
          )}
        </p>
        <a className="ahm-btn ahm-btn--solid" href={siteHome()} target="_blank" rel="noopener">
          View the website
          <LaunchIcon aria-hidden />
        </a>
      </div>
      {problem ? (
        <div className="ahm-site__problem">
          <p>{problem.message}</p>
          <button
            type="button"
            className="ahm-btn"
            disabled={retry.busy}
            onClick={() => void retry.tryAgain()}
          >
            Try again
          </button>
          {retry.note ? <p className="ahm-calm">{retry.note}</p> : null}
        </div>
      ) : status && status.state !== 'live' && status.state !== 'unknown' ? (
        <p className="ahm-calm">{status.message}</p>
      ) : null}
      {has(tools, 'structure') ? <LaunchPart config={config} /> : null}
    </Card>
  );
}

const fetchLaunch = (client: SanityClient) => client.fetch<Record<string, unknown>[]>(LAUNCH_QUERY);

/**
 * The tick box. When an item turns done while Home is open (Mark done, or the data
 * catching up), the box pops and the tick fades in: a short flourish, nothing to wait for.
 */
function CheckBox({ done }: { done: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const was = useRef(done);
  useEffect(() => {
    if (done && !was.current) {
      play(ref.current, MOMENTS.pop, ms(MOTION.glide));
      play(
        ref.current?.querySelector('svg'),
        [
          { opacity: 0, transform: 'scale(.4) rotate(-20deg)' },
          { opacity: 1, transform: 'none' },
        ],
        ms(MOTION.glide),
      );
    }
    was.current = done;
  }, [done]);
  return (
    <span className="ahm-check__box" aria-hidden ref={ref}>
      {done ? <CheckmarkIcon /> : null}
    </span>
  );
}

/** Where the "tell us" ticks live: this browser only, never a document. */
const TICKED_KEY = 'auburn-setup-ticked';

/**
 * The pastor's setup checklist, a "Getting started" card (Expensify, Square): a bar and
 * "N of 6 done", then each step as a row that opens in place to one line on how and the
 * button to the place to do it. The first step still to do starts open; finished steps wear
 * a quiet Done chip. When all six are done it folds into a small "Setup complete" chip, with
 * the steps a click away.
 */
function LaunchPart({ config }: { config: KitConfig }) {
  const state = useQueue(useCallback(fetchLaunch, []));
  const [ticked, setTicked] = useState<string[]>(() =>
    typeof window === 'undefined' ? [] : parseTicked(window.localStorage.getItem(TICKED_KEY)),
  );
  /** The open step; undefined until someone picks one (then the first step to do is open). */
  const [picked, setPicked] = useState<string | null | undefined>(undefined);
  const [showDone, setShowDone] = useState(false);
  const baseId = useId();
  const tick = (id: string, on: boolean) => {
    const next = on ? [...new Set([...ticked, id])] : ticked.filter((t) => t !== id);
    setTicked(next);
    try {
      window.localStorage.setItem(TICKED_KEY, JSON.stringify(next));
    } catch {
      /* storage blocked: the tick lasts until the page closes */
    }
  };
  const items = useMemo(
    () => (state.kind === 'ok' ? launchItems(state.data ?? [], ticked) : []),
    [state, ticked],
  );
  const progress = launchProgress(items);
  if (state.kind === 'failed') return null;
  const openId = picked === undefined ? (items.find((i) => !i.done)?.id ?? null) : picked;
  const ask = (subject: string) =>
    config.helper.email
      ? `mailto:${config.helper.email}?subject=${encodeURIComponent(subject)}`
      : null;

  // All done: one small line, the steps a click away.
  if (state.kind === 'ok' && progress.complete && !showDone) {
    return (
      <div className="ahm-launch ahm-launch--folded asu-fade" data-tour="home-setup">
        <TonePill tone="ok" label="Setup complete" />
        <span className="ahm-calm">Everything only you could give is in. Thank you.</span>
        <button type="button" className="ahm-link" onClick={() => setShowDone(true)}>
          See the steps
        </button>
      </div>
    );
  }

  return (
    <div className="ahm-launch" data-tour="home-setup">
      <div className="ahm-launch__top">
        <span className="ahm-launch__label">Your setup checklist</span>
        <span className="ahm-launch__count asu-num">
          {state.kind === 'ok' ? `${progress.done} of ${progress.total} done` : ''}
        </span>
      </div>
      <p className="ahm-calm">What only you can give, so the website can be finished.</p>
      <div
        className="ahm-bar"
        role="progressbar"
        aria-label="Setup checklist progress"
        aria-valuemin={0}
        aria-valuemax={progress.total || 1}
        aria-valuenow={progress.done}
        aria-valuetext={
          state.kind === 'ok' ? `${progress.done} of ${progress.total} done` : 'Checking'
        }
      >
        <span className="ahm-bar__fill" style={{ width: `${progress.percent}%` }} />
      </div>
      {state.kind !== 'ok' ? (
        <Skeleton lines={3} rows label="Checking your setup" />
      ) : (
        <ul className="ahm-list ahm-list--check">
          {items.map((i) => {
            const mail = i.ask ? ask(i.ask) : null;
            const isOpen = openId === i.id;
            const panel = `${baseId}-${i.id}`;
            return (
              <li key={i.id} className={cx('ahm-check', i.done && 'ahm-check--done')}>
                <button
                  type="button"
                  className="ahm-check__head"
                  aria-expanded={isOpen}
                  aria-controls={panel}
                  onClick={() => setPicked(isOpen ? null : i.id)}
                >
                  <CheckBox done={i.done} />
                  <span className="ahm-check__title">{i.title}</span>
                  {i.done ? <TonePill tone="ok" label="Done" /> : null}
                  <ChevronDownIcon className="ahm-check__chev" aria-hidden />
                </button>
                <div className="ahm-check__panel" id={panel} hidden={!isOpen}>
                  <span className="ahm-check__why">{i.why}</span>
                  <span className="ahm-row__meta">{i.detail}</span>
                  {!i.done ? (
                    <span className="ahm-check__acts">
                      {i.target ? (
                        <Go target={i.target} className="ahm-btn ahm-btn--small">
                          Do it<span className="ahm-sr">: {i.title}</span>
                        </Go>
                      ) : mail ? (
                        <a className="ahm-btn ahm-btn--small" href={mail}>
                          Do it<span className="ahm-sr">: {i.title}</span>
                        </a>
                      ) : null}
                      {i.tickId ? (
                        <button
                          type="button"
                          className="ahm-link"
                          onClick={() => tick(i.tickId as string, true)}
                        >
                          Mark done<span className="ahm-sr">: {i.title}</span>
                        </button>
                      ) : null}
                    </span>
                  ) : i.tickId && ticked.includes(i.tickId) ? (
                    <span className="ahm-check__acts">
                      <button
                        type="button"
                        className="ahm-link"
                        onClick={() => tick(i.tickId as string, false)}
                      >
                        Undo<span className="ahm-sr">: {i.title}</span>
                      </button>
                    </span>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {progress.complete && showDone ? (
        <button type="button" className="ahm-link" onClick={() => setShowDone(false)}>
          Fold the list away
        </button>
      ) : null}
    </div>
  );
}

// -----------------------------------------------------------------------------
// Quick actions: the four jobs Jacob does most
// -----------------------------------------------------------------------------

function Action({
  Icon,
  label,
  target,
  main,
  tour,
}: {
  Icon: ComponentType;
  label: string;
  target: StudioTarget;
  /** The one solid button in the row (the week's main job). */
  main?: boolean;
  /** A spotlight-tour hook (data-tour). */
  tour?: string;
}) {
  const linkTo = useStudioLink();
  const link = linkTo(target);
  return (
    <a
      className={cx('ahm-act', main && 'ahm-act--main')}
      href={link.href}
      onClick={link.onClick}
      data-tour={tour}
    >
      <Icon aria-hidden />
      {label}
    </a>
  );
}

function QuickActions() {
  const { tools } = useWorkspace();
  const schema = useSchema();
  const hasType = (t: string) => Boolean(schema.get(t));
  return (
    <nav className="ahm-actions" aria-label="Quick actions" data-tour="home-quick-actions">
      {hasType('sermon') ? (
        <Action
          Icon={MicrophoneIcon}
          label="Add Sunday's sermon"
          target={{ create: 'sermon' }}
          main
        />
      ) : null}
      {has(tools, 'quick-update') ? (
        <Action Icon={BoltIcon} label="Quick update" target={{ tool: 'quick-update' }} />
      ) : null}
      {hasType('page') ? (
        <Action Icon={DocumentIcon} label="New page" target={{ pane: 'pages;page' }} />
      ) : null}
      {hasType('event') ? (
        <Action Icon={CalendarIcon} label="New event" target={{ create: 'event' }} />
      ) : null}
      {has(tools, 'sunday') ? (
        <Action
          Icon={SunIcon}
          label="This Sunday"
          target={{ tool: 'sunday' }}
          tour="home-this-week"
        />
      ) : null}
    </nav>
  );
}

// -----------------------------------------------------------------------------
// The drafts read: Needs you (unpublished changes) and Coming up (scheduled) share it
// -----------------------------------------------------------------------------

interface DraftDoc {
  id: string;
  type: string;
  name: string | null;
  updatedAt: string;
  published: boolean;
  publishAt: string | null;
}

const DRAFTS_QUERY = `*[_id in path("drafts.**") && ${CONTENT_DOCS}] | order(_updatedAt desc)[0...60]{
  "id": _id, "type": _type, "updatedAt": _updatedAt, publishAt,
  "name": ${NAME},
  "published": count(*[_id == string::split(^._id, "drafts.")[1]]) > 0
}`;

const fetchDrafts = (client: SanityClient) => client.fetch<DraftDoc[]>(DRAFTS_QUERY);

/** A singleton (id = type) goes by its type's name, never a stray title. */
function draftName(d: DraftDoc, typeTitle: string): string {
  const id = d.id.replace(/^drafts\./, '');
  return id !== d.type && typeof d.name === 'string' && d.name.trim() ? d.name.trim() : typeTitle;
}

// -----------------------------------------------------------------------------
// Needs you
// -----------------------------------------------------------------------------

type Source<T> = T[] | null | 'off';

/** New form messages (D1 through /api/studio/messages/), newest first. */
function useMessages(enabled: boolean): Source<NeedMessage> {
  const client = useClient({ apiVersion: WORKFLOW_API_VERSION });
  const [rows, setRows] = useState<Source<NeedMessage>>(enabled ? null : 'off');
  useEffect(() => {
    if (!enabled) return;
    let live = true;
    void studioApi<{ messages?: MessageListItem[] }>(client, '/api/studio/messages/').then((r) => {
      if (!live) return;
      if (!r.body.ok) return setRows('off');
      setRows(
        (r.body.messages ?? [])
          .filter((m) => m.status === 'new')
          .map((m) => ({ key: m.key, from: m.from, form: m.form, receivedAt: m.receivedAt })),
      );
    });
    return () => {
      live = false;
    };
  }, [client, enabled]);
  return rows;
}

/** Open requests, read again whenever the Requests tool or a dialog changes one. */
function useRequests(enabled: boolean): Source<NeedRequest> {
  const client = useClient({ apiVersion: WORKFLOW_API_VERSION });
  const [rows, setRows] = useState<Source<NeedRequest>>(enabled ? null : 'off');
  useEffect(() => {
    if (!enabled) return;
    let live = true;
    const load = () =>
      void loadRequests(client).then((r) => {
        if (!live) return;
        if (!r.body.ok) return setRows('off');
        setRows(r.body.open ?? []);
      });
    load();
    window.addEventListener(REQUESTS_CHANGED, load);
    return () => {
      live = false;
      window.removeEventListener(REQUESTS_CHANGED, load);
    };
  }, [client, enabled]);
  return rows;
}

const fetchStale = (client: SanityClient) =>
  client.fetch<StaleInput>(STALE_QUERY, staleParams(Date.now()));

/** Pages, notices and the sermon list due for a refresh. Mounted only for people with Content. */
function StaleSource({ onRows }: { onRows: (rows: Source<NeedStale>) => void }) {
  const state = useQueue(useCallback(fetchStale, []));
  const schema = useSchema();
  useEffect(() => {
    if (state.kind === 'loading') return;
    if (state.kind === 'failed') return onRows('off');
    onRows(
      staleItems(
        {
          pages: state.data?.pages ?? [],
          notices: state.data?.notices ?? [],
          latestSermon: state.data?.latestSermon ?? null,
        },
        Date.now(),
        (type) => schema.get(type)?.title ?? 'Document',
      ),
    );
  }, [state, schema, onRows]);
  return null;
}

/** Upcoming events with sign-ups. Mounted only for people with the RSVPs tool. */
function RsvpSource({ onRows }: { onRows: (rows: Source<NeedRsvp>) => void }) {
  const state = useRsvpOverview();
  useEffect(() => {
    if (state.kind === 'loading') return;
    onRows(state.kind === 'ok' ? state.events : 'off');
  }, [state, onRows]);
  return null;
}

function NeedsCard({
  config,
  drafts,
}: {
  config: KitConfig;
  drafts: QueueState<DraftDoc[]> | null;
}) {
  const { tools } = useWorkspace();
  const schema = useSchema();
  const [now] = useState(() => Date.now());
  const [all, setAll] = useState(false);
  const checkup = useCheckup(config);
  const messages = useMessages(has(tools, 'messages'));
  const requests = useRequests(has(tools, 'requests'));
  const rsvpTool = has(tools, 'rsvps');
  const [rsvps, setRsvps] = useState<Source<NeedRsvp>>(rsvpTool ? null : 'off');
  const staleOn = drafts !== null;
  const [stale, setStale] = useState<Source<NeedStale>>(staleOn ? null : 'off');
  // The Checkup can take a few seconds; past this, show what has arrived.
  const [patience, setPatience] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setPatience(true), 6000);
    return () => window.clearTimeout(id);
  }, []);

  const checkupOn = config.features.checkup;
  const findings = useMemo<NeedFinding[] | null>(() => {
    if (!checkupOn) return [];
    if (checkup.results) return fixItList(checkup.results, 200).rows;
    return checkup.failed ? [] : null;
  }, [checkupOn, checkup.results, checkup.failed]);
  const draftRows = useMemo<NeedDraft[] | null>(() => {
    if (drafts === null || drafts.kind === 'failed') return [];
    if (drafts.kind === 'loading') return null;
    return drafts.data.map((d) => {
      const typeTitle = schema.get(d.type)?.title ?? 'Document';
      return {
        id: d.id.replace(/^drafts\./, ''),
        type: d.type,
        typeTitle,
        name: draftName(d, typeTitle),
        updatedAt: d.updatedAt,
        published: d.published,
        publishAt: d.publishAt,
      };
    });
  }, [drafts, schema]);

  const sources = useMemo(() => {
    const val = <T,>(src: Source<T>) => (src === 'off' ? [] : src);
    return {
      findings,
      drafts: draftRows,
      messages: val(messages),
      requests: val(requests),
      rsvps: val(rsvps),
      stale: val(stale),
    };
  }, [findings, draftRows, messages, requests, rsvps, stale]);
  const waiting = Object.values(sources).some((src) => src === null);
  const ready = !waiting || patience;
  const items = useMemo(() => (ready ? mergeNeeds(sources, now) : []), [ready, sources, now]);
  const shown = all ? items : items.slice(0, SHOWN);
  const summary = needsSummary(items);

  return (
    <Card
      title="Needs you"
      tour="home-fix-it"
      className="ahm-needs"
      alert={ready && needsAttention(items)}
      count={ready ? items.length : undefined}
      note={ready && summary ? summary : undefined}
    >
      {rsvpTool ? <RsvpSource onRows={setRsvps} /> : null}
      {staleOn ? <StaleSource onRows={setStale} /> : null}
      {!ready ? (
        <Skeleton lines={5} rows label="Looking for anything that needs you" />
      ) : items.length === 0 ? (
        <EmptyState
          icon="checkup"
          title="Nothing needs you right now"
          action={
            has(tools, 'structure') ? (
              <Go target={{ tool: 'structure' }} className="ahm-btn ahm-btn--small">
                Open Content
              </Go>
            ) : undefined
          }
        >
          Every change is published and nothing on the website is broken.
        </EmptyState>
      ) : (
        <>
          <ul
            className="ahm-list asu-fade"
            aria-label="Needs you, most urgent first"
            data-tour="home-pick-up"
          >
            {shown.map((item) => (
              <li key={item.key} className="ahm-row ahm-row--need">
                <NeedPill state={item.pill} style={{ flex: 'none' }} />
                <span className="ahm-row__words">
                  <span className="ahm-row__title">{item.title}</span>
                  <span className="ahm-row__meta">
                    {item.detail}
                    {item.at && item.kind !== 'rsvp' ? `, ${timeAgo(item.at, now)}` : ''}
                  </span>
                </span>
                <Go target={item.target} className="ahm-btn ahm-btn--small">
                  {item.action}
                </Go>
              </li>
            ))}
          </ul>
          {items.length > SHOWN ? (
            <button type="button" className="ahm-showall" onClick={() => setAll((v) => !v)}>
              {all ? 'Show fewer' : `Show all ${items.length}`}
            </button>
          ) : null}
          {waiting ? (
            <p className="ahm-calm ahm-calm--small">Still checking a few things...</p>
          ) : null}
        </>
      )}
    </Card>
  );
}

// -----------------------------------------------------------------------------
// Coming up and Recent edits: compact lists
// -----------------------------------------------------------------------------

function DateChip({ iso }: { iso: string }) {
  const d = new Date(iso);
  return (
    <span className="ahm-date" aria-hidden>
      <span className="ahm-date__mon">{d.toLocaleDateString('en-US', { month: 'short' })}</span>
      <span className="ahm-date__day">{d.getDate()}</span>
    </span>
  );
}

function ComingCard({ drafts }: { drafts: QueueState<DraftDoc[]> }) {
  const schema = useSchema();
  const { tools } = useWorkspace();
  const rows = useMemo(
    () =>
      drafts.kind === 'ok'
        ? comingUp(
            drafts.data.map((d) => ({
              _id: d.id,
              _type: d.type,
              publishAt: d.publishAt,
              name: d.name,
            })),
            new Date(),
          )
            .filter((r) => Date.parse(r.publishAt) > Date.now() - 3_600_000)
            .slice(0, 4)
        : [],
    [drafts],
  );
  const title = (t: string) => schema.get(t)?.title ?? 'Document';
  return (
    <Card
      title="Coming up"
      tour="home-coming-up"
      className="ahm-coming"
      link={has(tools, 'calendar') ? <Go target={{ tool: 'calendar' }}>Calendar</Go> : undefined}
    >
      {drafts.kind === 'loading' ? (
        <Skeleton lines={2} rows label="Loading what is coming up" />
      ) : drafts.kind === 'failed' ? (
        <Calm>The list could not load just now.</Calm>
      ) : rows.length === 0 ? (
        <EmptyState icon="publishing" title="Nothing scheduled">
          Fill in &quot;Publish automatically at&quot; on a draft and it shows here.
        </EmptyState>
      ) : (
        <ul className="ahm-list asu-fade" aria-label="Publishing by itself, soonest first">
          {rows.map((r) => (
            <li key={r.id} className="ahm-row">
              <DateChip iso={r.publishAt} />
              <span className="ahm-row__words">
                <Go target={{ doc: r.id, type: r.type }} className="ahm-row__title ahm-row__hit">
                  {r.name || title(r.type)}
                </Go>
                <span className="ahm-row__meta">
                  {r.when}, {title(r.type)}
                </span>
              </span>
              <StatusPill state="scheduled" style={{ flex: 'none' }} />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function RecentCard() {
  const recent = useRecentDocsState(5);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => setNow(Date.now()), [recent]);
  return (
    <Card title="Recent edits" tour="home-recent" className="ahm-recent">
      {recent === null ? (
        <Skeleton lines={4} rows label="Loading recent edits" />
      ) : recent.length === 0 ? (
        <EmptyState
          icon="page"
          title="Nothing edited yet"
          action={
            <Go target={{ pane: 'pages;page' }} className="ahm-btn ahm-btn--small">
              Open your pages
            </Go>
          }
        >
          The last five things anyone changed show here.
        </EmptyState>
      ) : (
        <ul className="ahm-list asu-fade" aria-label="Recent edits, newest first">
          {recent.map((d) => {
            const Icon = deskTypeIcon(d.type) as ComponentType;
            return (
              <li key={d.id} className="ahm-row">
                <span className="ahm-row__icon" aria-hidden>
                  <Icon />
                </span>
                <span className="ahm-row__words">
                  <Go target={{ doc: d.id, type: d.type }} className="ahm-row__title ahm-row__hit">
                    {d.name}
                  </Go>
                  <span className="ahm-row__meta">{timeAgo(d.updatedAt, now)}</span>
                </span>
                <StatusPill
                  state={d.draft ? (d.published ? 'changes' : 'draft') : 'live'}
                  style={{ flex: 'none' }}
                />
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

// -----------------------------------------------------------------------------
// Visitors and Found on Google: one slim strip
// -----------------------------------------------------------------------------

type Report<T> = { kind: 'loading' } | { kind: 'off' } | { kind: 'ok'; report: T };

function useReport<T>(path: string, enabled: boolean, valid: (j: unknown) => boolean): Report<T> {
  const client = useClient({ apiVersion: API_VERSION });
  const [state, setState] = useState<Report<T>>(enabled ? { kind: 'loading' } : { kind: 'off' });
  useEffect(() => {
    if (!enabled) return;
    let live = true;
    const token = studioToken(client);
    fetch(path, { cache: 'no-store', headers: token ? { Authorization: `Bearer ${token}` } : {} })
      .then(async (r) => {
        const j = (await r.json().catch(() => null)) as Record<string, unknown> | null;
        if (!r.ok || !j || j.configured === false || j.error || !valid(j)) {
          return { kind: 'off' } as const;
        }
        return { kind: 'ok', report: j as T } as const;
      })
      .catch(() => ({ kind: 'off' }) as const)
      .then((s) => live && setState(s));
    return () => {
      live = false;
    };
  }, [client, path, enabled, valid]);
  return state;
}

const isVisitors = (j: unknown) => Array.isArray((j as { days?: unknown }).days);
const isSearch = (j: unknown) => Array.isArray((j as { queries?: unknown }).queries);

/** "up 12%" / "down 4%" / "about the same", or null with nothing to compare. */
function change(
  now: number,
  before: number,
): { words: string; dir: 'up' | 'down' | 'flat' } | null {
  if (before === 0) return null;
  const pct = Math.round(((now - before) / before) * 100);
  if (Math.abs(pct) < 5) return { words: 'about the same', dir: 'flat' };
  return pct > 0 ? { words: `up ${pct}%`, dir: 'up' } : { words: `down ${-pct}%`, dir: 'down' };
}

function Stat({
  label,
  value,
  delta,
  sub,
}: {
  label: string;
  value: string;
  delta?: ReturnType<typeof change>;
  sub?: string;
}) {
  return (
    <div className="ahm-stat">
      <span className="asu-eyebrow">{label}</span>
      <span className="ahm-stat__value asu-num">{value}</span>
      <span className="ahm-stat__sub">
        {delta ? <span className={`ahm-delta ahm-delta--${delta.dir}`}>{delta.words}</span> : null}
        {sub ? <span>{sub}</span> : null}
      </span>
    </div>
  );
}

function StatsStrip({ config }: { config: KitConfig }) {
  const { tools } = useWorkspace();
  const visitors = useReport<VisitorsReport>(
    '/api/studio/visitors/',
    config.features.visitors,
    isVisitors,
  );
  const search = useReport<SearchReport>('/api/studio/search/', config.features.visitors, isSearch);
  if (!config.features.visitors) return null;
  const loading = visitors.kind === 'loading' || search.kind === 'loading';
  const top = visitors.kind === 'ok' ? visitors.report.pages[0] : undefined;
  const fmt = (n: number) => n.toLocaleString('en-US');
  return (
    <section
      className="asu-card ahm-stats"
      aria-label="Visitors and Google"
      data-tour="home-visitors"
    >
      {loading ? (
        <Skeleton lines={1} label="Loading visitor numbers" />
      ) : visitors.kind === 'off' && search.kind === 'off' ? (
        <p className="ahm-calm">
          Visitor numbers are not switched on yet. Once {config.helper.name} connects them, this
          shows visits this week and how people find the church on Google.
        </p>
      ) : (
        <div className="ahm-stats__row asu-fade">
          {visitors.kind === 'ok' ? (
            <>
              <Stat
                label="Visits this week"
                value={fmt(visitors.report.thisWeek)}
                delta={change(visitors.report.thisWeek, visitors.report.lastWeek)}
                sub="on the week before"
              />
              {top ? (
                <Stat label="Most read" value={top.path} sub={`${fmt(top.views)} views`} />
              ) : null}
            </>
          ) : null}
          {search.kind === 'ok' ? (
            <>
              <Stat
                label="Clicks from Google"
                value={fmt(search.report.clicks)}
                delta={change(search.report.clicks, search.report.clicksBefore)}
                sub="last four weeks"
              />
              <Stat
                label="Average place on Google"
                value={
                  search.report.position === null ? 'None yet' : String(search.report.position)
                }
                sub="lower is better"
              />
            </>
          ) : null}
          {has(tools, 'report') ? (
            <Go target={{ tool: 'report' }} className="ahm-link ahm-stats__more">
              The full report
            </Go>
          ) : null}
        </div>
      )}
    </section>
  );
}

// -----------------------------------------------------------------------------
// The foot: help, the tours and the staff view switch
// -----------------------------------------------------------------------------

function Foot({ config }: { config: KitConfig }) {
  const { staffView, switchTo, reset, overridden } = useStaffView(config);
  const ask = config.helper.email
    ? `mailto:${config.helper.email}?subject=${encodeURIComponent(`Help with ${config.siteName}`)}&body=${encodeURIComponent(
        `What I was trying to do:\n\nWhat happened:\n\n(Sent from the website editor, ${typeof window === 'undefined' ? '' : window.location.href})`,
      )}`
    : null;
  return (
    <footer className="ahm-foot" data-tour="home-help">
      <span>Need a hand?</span>
      {config.features.guide ? <Go target={{ tool: 'site-guide' }}>Site Guide</Go> : null}
      {ask ? (
        <a className="ahm-link" href={ask} data-tour="home-ask">{`Email ${config.helper.name}`}</a>
      ) : null}
      {config.features.tour ? (
        <button type="button" className="ahm-link" onClick={() => startTour()}>
          Show me around
        </button>
      ) : null}
      {config.features.tour ? (
        <button type="button" className="ahm-link" onClick={() => startTour('home')}>
          How this screen works
        </button>
      ) : null}
      {config.features.tour && config.whatsNew?.length ? (
        <button
          type="button"
          className="ahm-link"
          onClick={() => window.dispatchEvent(new Event(WHATS_NEW_EVENT))}
        >
          What&apos;s new
        </button>
      ) : null}
      <button
        type="button"
        className="ahm-link"
        onClick={() => (overridden ? reset() : switchTo(staffView ? 'full' : 'staff'))}
      >
        {staffView ? 'Show the full Studio' : 'See the staff view'}
      </button>
    </footer>
  );
}

// -----------------------------------------------------------------------------
// The tool
// -----------------------------------------------------------------------------

export function makeAuburnHome(config: KitConfig) {
  return function AuburnHome() {
    const { tools } = useWorkspace();
    const content = has(tools, 'structure');
    return (
      <div className="ahm-scroll">
        <style>{HOME_CSS + DELIGHT_CSS}</style>
        <div className="ahm">
          <div className="ahm__in">
            <Greeting />
            {content && has(tools, 'sunday') ? <WeekCard /> : null}
            {content ? <WithDrafts config={config} /> : <Columns config={config} drafts={null} />}
            <Foot config={config} />
          </div>
        </div>
      </div>
    );
  };
}

/** The drafts read is shared by Needs you and Coming up; only people with Content make it. */
function WithDrafts({ config }: { config: KitConfig }) {
  const drafts = useQueue(useCallback(fetchDrafts, []));
  return <Columns config={config} drafts={drafts} />;
}

function Columns({ config, drafts }: { config: KitConfig; drafts: QueueState<DraftDoc[]> | null }) {
  const { tools } = useWorkspace();
  return (
    <div className="ahm-cols">
      <div className="ahm-col ahm-col--a">
        <SiteCard config={config} />
        <StatsStrip config={config} />
      </div>
      <div className="ahm-col ahm-col--bc">
        <div className="ahm-col ahm-col--b">
          <NeedsCard config={config} drafts={drafts} />
        </div>
        <div className="ahm-col ahm-col--c">
          {drafts ? <ComingCard drafts={drafts} /> : null}
          {has(tools, 'structure') ? <RecentCard /> : null}
        </div>
      </div>
    </div>
  );
}
