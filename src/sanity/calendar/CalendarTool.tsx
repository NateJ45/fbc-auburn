// Safe to edit by hand
// =============================================================================
// Calendar: one month of everything dated (FBC Auburn, 2026-12-12)
// =============================================================================
// Events (repeats included, through the site's own `occurrences`), sermons,
// notices, pages set to publish by themselves and "A different Sunday" changes,
// each a small coloured chip by kind. Click a chip to open its document; click a
// day to see everything on it and to add an event there. Under about 700px the
// grid becomes an agenda list. Times are the church's clock (America/New_York).
// All reads are with the editor's own Studio session; a failed read says so in
// words and leaves the rest. The logic is src/lib/studio-calendar.ts.
// =============================================================================
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useClient, useSchema, useWorkspace } from 'sanity';
import { useRouter } from 'sanity/router';
import { Box } from '@sanity/ui';
import { AddIcon } from '@sanity/icons/Add';
import { ChevronLeftIcon } from '@sanity/icons/ChevronLeft';
import { ChevronRightIcon } from '@sanity/icons/ChevronRight';
import { KitLoading, KitNotice, KitScope, ToolHead, useLookTokens } from '../kit/ui';
import { toCalendarEvents, type SanityEventDoc } from '../../lib/sanity-events';
import { canMove } from '../../lib/studio-week';
import { useMoveItem } from './moveItem';
import { addDays } from '../../lib/church-calendar';
import { studioTargetPath, type StudioTarget } from '../../lib/studio-kit';
import type { RawChurchFacts } from '../../lib/church-facts';
import type { ScheduledDoc } from '../../lib/studio-home';
import {
  KINDS,
  EVENT_ON_DAY_TEMPLATE,
  agendaDays,
  changeItems,
  churchToday,
  dayHeading,
  eventItems,
  gridRange,
  monthGrid,
  monthOf,
  monthTitle,
  newEventOn,
  noticeItems,
  pickLatest,
  placeItems,
  publishItems,
  sermonItems,
  shiftMonth,
  type CalendarItem,
  type ItemKind,
  type MonthCell,
  type NoticeDoc,
  type SermonDoc,
  type YearMonth,
} from '../../lib/studio-calendar';

const API_VERSION = '2025-02-19';
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEKDAYS_LONG = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];
/** Chips a day cell shows before "+ N more". */
const CHIPS_PER_DAY = 3;
const NARROW = '(max-width: 699px)';

// -----------------------------------------------------------------------------
// Reads
// -----------------------------------------------------------------------------

const QUERY = `{
  "events": *[_type == "event" && defined(title) && defined(start) && !(_id in path("versions.**"))]{
    _id, title, "slug": slug.current, start, end, allDay, days, location, summary, cancelled,
    repeats, weekdays, every, endsOn, skipDates
  },
  "sermons": *[_type == "sermon" && defined(date) && date >= $from && date <= $to && !(_id in path("versions.**"))]{ _id, title, date },
  "notices": *[_type == "announcement" && (defined(startDate) || defined(endDate)) && !(_id in path("versions.**"))]{
    _id, internalTitle, message, startDate, endDate, enabled
  },
  "scheduled": *[_type in $types && _id in path("drafts.**") && defined(publishAt)]{
    _id, _type, publishAt, "name": coalesce(title, name, heading, question, label, internalTitle)
  },
  "facts": *[_id in ["siteSettings", "drafts.siteSettings"]]{ _id, timeChanges }
}`;

interface Raw {
  events: SanityEventDoc[];
  sermons: SermonDoc[];
  notices: NoticeDoc[];
  scheduled: ScheduledDoc[];
  facts: Array<{ _id: string; timeChanges?: RawChurchFacts['timeChanges'] }>;
}

/** Document types whose schema has a publishAt field (the Home card's own test). */
function useScheduledTypes(): string[] {
  const schema = useSchema();
  return useMemo(
    () =>
      schema.getTypeNames().filter((name) => {
        const t = schema.get(name) as
          { type?: { name?: string }; fields?: Array<{ name: string }> } | undefined;
        return (
          t?.type?.name === 'document' && Boolean(t.fields?.some((f) => f.name === 'publishAt'))
        );
      }),
    [schema],
  );
}

/** The router's links, the kit's way (hash-routed Studio: go through the router). */
function useLinks() {
  const router = useRouter();
  const { basePath } = useWorkspace();
  const linkTo = useCallback(
    (target: StudioTarget) => {
      const path = studioTargetPath(basePath, target);
      const hashRouted = typeof window !== 'undefined' && window.location.hash.startsWith('#/');
      return {
        href: hashRouted ? `${window.location.pathname}#${path}` : path,
        onClick: (e: { preventDefault: () => void; metaKey?: boolean; ctrlKey?: boolean }) => {
          if (e.metaKey || e.ctrlKey) return;
          e.preventDefault();
          router.navigateUrl({ path });
        },
      };
    },
    [router, basePath],
  );
  /** A new event on `day`: the template fills the date; the editor sets the time. */
  const addEventOn = useCallback(
    (day: string) =>
      router.navigateIntent('create', [
        { type: 'event', template: EVENT_ON_DAY_TEMPLATE },
        { start: newEventOn(day).start },
      ]),
    [router],
  );
  return { linkTo, addEventOn };
}

function useNarrow(): boolean {
  const [narrow, setNarrow] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(NARROW).matches,
  );
  useEffect(() => {
    const mq = window.matchMedia(NARROW);
    const on = () => setNarrow(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return narrow;
}

type Load = { kind: 'loading' } | { kind: 'error' } | { kind: 'ready'; raw: Raw };

// -----------------------------------------------------------------------------
// Styles
// -----------------------------------------------------------------------------

const CSS = `
.cal{display:grid;gap:20px}
.cal-bar{display:flex;flex-wrap:wrap;align-items:center;gap:12px 16px}
.cal-title{font-family:var(--ui-display);font-weight:var(--ui-display-weight);font-size:clamp(24px,2vw + 14px,32px);line-height:1.15;color:var(--ui-heading);margin-right:auto;min-width:0}
.cal-nav{display:flex;gap:8px}
.cal-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;min-width:44px;padding:0 16px;border:1px solid var(--chip-border);border-radius:var(--ui-tag-radius);background:var(--chip-bg);color:var(--chip-fg);font:600 15px/1.2 var(--ui-body);cursor:pointer;transition:background-color .15s ease,border-color .15s ease}
.cal-btn:hover{border-color:var(--ui-heading)}
.cal-btn--solid{background:var(--ui-heading);border-color:var(--ui-heading);color:var(--ui-paper)}
.cal-btn svg{font-size:20px}
.cal-legend{display:flex;flex-wrap:wrap;gap:8px 18px;margin:0;padding:0;list-style:none;font-size:14px;color:var(--ui-muted)}
.cal-legend li{display:inline-flex;align-items:center;gap:8px}
.cal-key{display:inline-block;width:22px;height:14px;border-radius:4px;border-left:5px solid var(--k-edge);background:var(--k-bg)}
.cal-key--dashed{border:1.5px dashed var(--ui-heading);background:transparent}
.cal-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));border:1px solid var(--ui-rule);border-radius:var(--ui-radius);overflow:hidden;background:var(--ui-surface)}
.cal-dow{padding:10px 8px;font-size:12.5px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--ui-muted);background:var(--ui-paper);border-bottom:1px solid var(--ui-rule);text-align:left}
.cal-cell{position:relative;min-height:124px;min-width:0;padding:6px 6px 8px;border-top:1px solid var(--ui-rule);border-left:1px solid var(--ui-rule);display:flex;flex-direction:column;gap:4px;cursor:pointer;background:var(--ui-surface)}
.cal-cell:nth-child(7n+8){border-left:0}
.cal-cell--out{background:var(--ui-paper)}
.cal-cell--out .cal-num{color:var(--ui-muted);opacity:.7}
.cal-cell--sel{outline:3px solid var(--ui-focus);outline-offset:-3px}
.cal-num{align-self:flex-start;min-width:28px;height:28px;padding:0 6px;border:0;border-radius:999px;background:transparent;color:var(--ui-ink);font:600 15px/28px var(--ui-body);cursor:pointer;text-align:center}
.cal-num:hover{background:var(--ui-paper)}
.cal-cell--today .cal-num{background:var(--ui-heading);color:var(--ui-paper)}
.cal-chip{display:block;min-width:0;overflow-wrap:break-word;padding:3px 6px 3px 7px;border-left:4px solid var(--k-edge);border-radius:4px;background:var(--k-bg);color:var(--k-ink);font:600 12.5px/1.3 var(--ui-body);text-decoration:none}
.cal-chip:hover{filter:brightness(.96);text-decoration:underline}
.cal-chip__time{font-weight:500;opacity:.85;margin-right:5px;white-space:nowrap}
.cal-chip__title{min-width:0}
.cal-chip--muted .cal-chip__title{text-decoration:line-through}
.cal-chip--draft{border-top:1px dashed var(--k-edge);border-right:1px dashed var(--k-edge);border-bottom:1px dashed var(--k-edge)}
.cal-chip--change{background:transparent;border:1.5px dashed var(--ui-heading);color:var(--ui-ink)}
.cal-cell .cal-chip--cont-l{border-top-left-radius:0;border-bottom-left-radius:0;margin-left:-6px}
.cal-cell .cal-chip--cont-r{border-top-right-radius:0;border-bottom-right-radius:0;margin-right:-6px}
.cal-more{align-self:flex-start;border:0;background:transparent;padding:2px 4px;color:var(--ui-heading);font:600 12.5px/1.3 var(--ui-body);cursor:pointer;text-decoration:underline}
.cal-day{display:grid;gap:14px;padding:20px;border:1px solid var(--ui-rule);border-radius:var(--ui-radius);background:var(--ui-surface)}
.cal-day h3{font-family:var(--ui-display);font-weight:var(--ui-display-weight);font-size:24px;line-height:1.2;color:var(--ui-heading)}
.cal-list{display:grid;gap:8px;margin:0;padding:0;list-style:none}
.cal-list .cal-chip{font-size:15px;padding:8px 10px}
.cal-note{font-weight:400;color:inherit;opacity:.85;margin-left:6px}
.cal-empty{color:var(--ui-muted);font-size:16px}
.cal-agenda{display:grid;gap:18px}
.cal-agenda__day{display:grid;gap:8px;padding:14px;border:1px solid var(--ui-rule);border-radius:var(--ui-radius);background:var(--ui-surface)}
.cal-agenda__day--today{border-color:var(--ui-heading);border-width:2px}
.cal-agenda__head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.cal-agenda__head h3{font-family:var(--ui-display);font-weight:var(--ui-display-weight);font-size:19px;line-height:1.25;color:var(--ui-heading)}
.cal-chip[draggable=true]{cursor:grab}
.cal-chip[draggable=true]:active{cursor:grabbing}
.cal-cell--drop{background:color-mix(in srgb,var(--ui-heading) 9%,var(--ui-surface));box-shadow:inset 0 0 0 2px var(--ui-heading)}
.cal-agenda .cal-btn{flex:none;min-height:40px;padding:0 12px;font-size:14px}
@media (max-width:699px){.cal-btn{flex:1 1 auto}.cal-nav{width:100%}.cal-title{width:100%}}
`;

// -----------------------------------------------------------------------------
// Pieces
// -----------------------------------------------------------------------------

type KindVars = Record<ItemKind, { bg: string; edge: string; ink: string }>;

/** Each kind's colours from the Studio look's tones (brick for notices, and so on). */
function useKindVars(): KindVars {
  const t = useLookTokens();
  return useMemo(() => {
    const tone = (k: 'note' | 'tip') => ({
      bg: t.tones[k].bg,
      edge: t.tones[k].edge,
      ink: t.tones[k].title,
    });
    return {
      event: tone('note'),
      sermon: tone('tip'),
      // Two more hues so five kinds never look alike: gold for notices, sage for publishing.
      notice: { bg: '#F6ECD3', edge: '#A8792A', ink: '#5C4010' },
      publish: { bg: '#E3EDE4', edge: '#4E7D5B', ink: '#264A33' },
      change: { bg: 'transparent', edge: t.heading, ink: t.ink },
    };
  }, [t]);
}

const chipVars = (v: KindVars, kind: ItemKind) =>
  ({
    '--k-bg': v[kind].bg,
    '--k-edge': v[kind].edge,
    '--k-ink': v[kind].ink,
  }) as React.CSSProperties;

/** The words a screen reader gets for a chip. */
function chipLabel(i: CalendarItem, kindLabel: string): string {
  return [
    kindLabel,
    i.title,
    i.time,
    i.muted ? 'cancelled' : '',
    i.unpublished ? 'not published yet' : '',
    i.note ?? '',
  ]
    .filter(Boolean)
    .join(', ');
}

function Chip({
  item,
  vars,
  link,
  full,
  move,
}: {
  item: CalendarItem;
  vars: KindVars;
  link: { href: string; onClick: (e: React.MouseEvent) => void } | null;
  full?: boolean;
  /** Given in the month grid: how to pick this one up, by mouse or by Alt and an arrow key. */
  move?: Mover;
}) {
  const kindLabel = KINDS.find((k) => k.kind === item.kind)?.label.replace(/s$/, '') ?? '';
  const cls = [
    'cal-chip',
    item.muted ? 'cal-chip--muted' : '',
    item.unpublished ? 'cal-chip--draft' : '',
    item.kind === 'change' ? 'cal-chip--change' : '',
    item.span === 'middle' || item.span === 'end' ? 'cal-chip--cont-l' : '',
    item.span === 'middle' || item.span === 'start' ? 'cal-chip--cont-r' : '',
  ]
    .filter(Boolean)
    .join(' ');
  const text = (
    <>
      {item.time && !(item.span && item.span !== 'start') && (
        <span className="cal-chip__time">{item.time}</span>
      )}
      <span className="cal-chip__title" data-morph="">
        {item.title}
      </span>
      {full && item.note && <span className="cal-note">{`(${item.note})`}</span>}
      {full && item.unpublished && <span className="cal-note">(not published yet)</span>}
    </>
  );
  const title = [item.title, item.time, item.note, item.unpublished ? 'Not published yet' : '']
    .filter(Boolean)
    .join(' - ');
  return link ? (
    <a
      className={cls}
      style={chipVars(vars, item.kind)}
      href={link.href}
      onClick={link.onClick}
      title={title}
      aria-label={chipLabel(item, kindLabel)}
      data-kind={item.kind}
      draggable={move ? true : undefined}
      onDragStart={
        move
          ? (e) => {
              e.dataTransfer.effectAllowed = 'move';
              e.dataTransfer.setData('text/plain', item.title);
              move.pick(item);
            }
          : undefined
      }
      onDragEnd={move ? () => move.pick(null) : undefined}
      onKeyDown={
        move
          ? (e) => {
              const days = e.altKey ? ARROW_DAYS[e.key] : undefined;
              if (!days) return;
              e.preventDefault();
              move.by(item, addDays(item.day, days));
            }
          : undefined
      }
      aria-keyshortcuts={
        move ? 'Alt+ArrowLeft Alt+ArrowRight Alt+ArrowUp Alt+ArrowDown' : undefined
      }
    >
      {text}
    </a>
  ) : (
    <span className={cls} style={chipVars(vars, item.kind)} title={title} data-kind={item.kind}>
      {text}
    </span>
  );
}

/** Moving a chip: pick it up (or put it down), or move it straight to a day. */
interface Mover {
  pick: (item: CalendarItem | null) => void;
  by: (item: CalendarItem, to: string) => void;
}
const ARROW_DAYS: Record<string, number | undefined> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -7,
  ArrowDown: 7,
};

function Legend({ vars }: { vars: KindVars }) {
  return (
    <ul className="cal-legend" aria-label="What the colors mean">
      {KINDS.map((k) => (
        <li key={k.kind} title={k.hint}>
          <span
            className={`cal-key${k.kind === 'change' ? 'cal-key--dashed' : ''}`}
            style={chipVars(vars, k.kind)}
            aria-hidden="true"
          />
          {k.label}
        </li>
      ))}
    </ul>
  );
}

function DayPanel({
  cell,
  vars,
  linkTo,
  onAdd,
}: {
  cell: MonthCell;
  vars: KindVars;
  linkTo: (t: StudioTarget) => { href: string; onClick: (e: React.MouseEvent) => void };
  onAdd: (day: string) => void;
}) {
  return (
    <section className="cal-day" aria-label={dayHeading(cell.day)}>
      <h3>{dayHeading(cell.day)}</h3>
      {cell.items.length === 0 ? (
        <p className="cal-empty">Nothing is planned for this day.</p>
      ) : (
        <ul className="cal-list">
          {cell.items.map((i) => (
            <li key={i.key}>
              <Chip item={i} vars={vars} link={i.target ? linkTo(i.target) : null} full />
            </li>
          ))}
        </ul>
      )}
      <div>
        <button type="button" className="cal-btn cal-btn--solid" onClick={() => onAdd(cell.day)}>
          <AddIcon aria-hidden="true" />
          Add an event on this day
        </button>
      </div>
    </section>
  );
}

// -----------------------------------------------------------------------------
// The tool
// -----------------------------------------------------------------------------

export function CalendarTool() {
  const client = useClient({ apiVersion: API_VERSION });
  const types = useScheduledTypes();
  const schema = useSchema();
  const { linkTo, addEventOn } = useLinks();
  const narrow = useNarrow();
  const vars = useKindVars();

  const [today, setToday] = useState(() => churchToday(new Date()));
  const [ym, setYm] = useState<YearMonth>(() => monthOf(churchToday(new Date())));
  const [selected, setSelected] = useState<string | null>(null);
  const [load, setLoad] = useState<Load>({ kind: 'loading' });

  const [held, setHeld] = useState<CalendarItem | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const [reads, setReads] = useState(0);
  const moveItem = useMoveItem(useCallback(() => setReads((n) => n + 1), []));
  const mover = useMemo<Mover>(() => ({ pick: setHeld, by: moveItem }), [moveItem]);

  const { from, to } = useMemo(() => gridRange(ym), [ym]);
  const typesKey = types.join(',');

  useEffect(() => {
    let live = true;
    const read = () => {
      setToday(churchToday(new Date()));
      client
        .fetch<Raw>(QUERY, { from, to, types: typesKey ? typesKey.split(',') : [] })
        .then((raw) => live && setLoad({ kind: 'ready', raw }))
        .catch(() => live && setLoad((prev) => (prev.kind === 'ready' ? prev : { kind: 'error' })));
    };
    read();
    window.addEventListener('focus', read);
    return () => {
      live = false;
      window.removeEventListener('focus', read);
    };
  }, [client, from, to, typesKey, reads]);

  const typeTitle = useCallback(
    (type: string) => {
      const t = schema.get(type)?.title;
      return typeof t === 'string' && t ? t : type;
    },
    [schema],
  );

  const cells = useMemo(() => {
    const base = monthGrid(ym, today);
    if (load.kind !== 'ready') return base;
    const { raw } = load;
    const events = pickLatest(raw.events);
    const facts = pickLatest(raw.facts)[0];
    const items = [
      ...eventItems(
        toCalendarEvents(events),
        from,
        to,
        new Set(events.filter((e) => e.unpublished).map((e) => e._id)),
      ),
      ...sermonItems(pickLatest(raw.sermons), from, to),
      ...noticeItems(pickLatest(raw.notices), from, to),
      ...publishItems(raw.scheduled ?? [], from, to, typeTitle),
      ...changeItems(facts?.timeChanges, from, to),
    ];
    return placeItems(base, items);
  }, [load, ym, today, from, to, typeTitle]);

  const selectedCell = cells.find((c) => c.day === selected) ?? null;
  const thisMonth = monthOf(today);
  const onThisMonth = ym.year === thisMonth.year && ym.month === thisMonth.month;
  const go = (delta: number) => {
    setYm((m) => shiftMonth(m, delta));
    setSelected(null);
  };
  const monthItems = cells.filter((c) => c.inMonth).reduce((n, c) => n + c.items.length, 0);

  return (
    <KitScope>
      <style>{CSS}</style>
      <Box padding={[3, 4, 5]} style={{ maxWidth: 1180, margin: '0 auto' }}>
        <div className="cal">
          <ToolHead
            title="Calendar"
            label="Everything dated"
            lead={
              narrow
                ? 'Events, sermons, notices, pages set to publish and changed Sundays, all in one month. Tap anything to open it.'
                : 'Events, sermons, notices, pages set to publish and changed Sundays, all in one month. Click anything to open it, drag it to another day to move it, or click a day to add an event there.'
            }
          />

          <div className="cal-bar">
            <h2 className="cal-title" aria-live="polite">
              {monthTitle(ym)}
            </h2>
            <div className="cal-nav">
              <button
                type="button"
                className="cal-btn"
                onClick={() => go(-1)}
                aria-label="Previous month"
              >
                <ChevronLeftIcon aria-hidden="true" />
                {narrow ? '' : 'Back'}
              </button>
              <button
                type="button"
                className="cal-btn"
                disabled={onThisMonth && selected === null}
                onClick={() => {
                  setYm(thisMonth);
                  setSelected(null);
                }}
              >
                Today
              </button>
              <button
                type="button"
                className="cal-btn"
                onClick={() => go(1)}
                aria-label="Next month"
              >
                {narrow ? '' : 'Forward'}
                <ChevronRightIcon aria-hidden="true" />
              </button>
            </div>
          </div>

          <Legend vars={vars} />

          {load.kind === 'error' && (
            <KitNotice tone="careful" title="The calendar could not load just now">
              Check your connection and come back to this page, or click Today to try again.
            </KitNotice>
          )}
          {load.kind === 'loading' && <KitLoading label="Loading the calendar" />}

          {load.kind === 'ready' &&
            (narrow ? (
              <Agenda
                cells={cells}
                today={today}
                vars={vars}
                linkTo={linkTo}
                onAdd={addEventOn}
                empty={monthItems === 0}
              />
            ) : (
              <>
                <div className="cal-grid" role="grid" aria-label={monthTitle(ym)}>
                  <div role="row" style={{ display: 'contents' }}>
                    {WEEKDAYS.map((d, i) => (
                      <div
                        key={d}
                        className="cal-dow"
                        role="columnheader"
                        aria-label={WEEKDAYS_LONG[i]}
                      >
                        {d}
                      </div>
                    ))}
                  </div>
                  {cells.map((c) => {
                    const shown = c.items.slice(
                      0,
                      c.items.length > CHIPS_PER_DAY ? CHIPS_PER_DAY - 1 : CHIPS_PER_DAY,
                    );
                    const more = c.items.length - shown.length;
                    return (
                      <div
                        key={c.day}
                        role="gridcell"
                        className={[
                          'cal-cell',
                          c.inMonth ? '' : 'cal-cell--out',
                          c.isToday ? 'cal-cell--today' : '',
                          selected === c.day ? 'cal-cell--sel' : '',
                          held && over === c.day && held.day !== c.day ? 'cal-cell--drop' : '',
                        ]
                          .filter(Boolean)
                          .join(' ')}
                        onClick={() => setSelected(c.day)}
                        onDragOver={(e) => {
                          if (!held) return;
                          e.preventDefault();
                          e.dataTransfer.dropEffect = 'move';
                          if (over !== c.day) setOver(c.day);
                        }}
                        onDrop={(e) => {
                          if (!held) return;
                          e.preventDefault();
                          if (held.day !== c.day) moveItem(held, c.day);
                          setHeld(null);
                          setOver(null);
                        }}
                      >
                        <button
                          type="button"
                          className="cal-num"
                          aria-label={`${dayHeading(c.day)}${c.isToday ? ', today' : ''}, ${c.items.length} ${c.items.length === 1 ? 'item' : 'items'}`}
                          aria-pressed={selected === c.day}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelected(c.day);
                          }}
                        >
                          {c.dayOfMonth}
                        </button>
                        {shown.map((i) => (
                          <div key={i.key} onClick={(e) => e.stopPropagation()}>
                            <Chip
                              item={i}
                              vars={vars}
                              link={i.target ? linkTo(i.target) : null}
                              move={i.target && canMove(i.kind) ? mover : undefined}
                            />
                          </div>
                        ))}
                        {more > 0 && (
                          <button
                            type="button"
                            className="cal-more"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelected(c.day);
                            }}
                          >{`+ ${more} more`}</button>
                        )}
                      </div>
                    );
                  })}
                </div>
                {selectedCell ? (
                  <DayPanel cell={selectedCell} vars={vars} linkTo={linkTo} onAdd={addEventOn} />
                ) : monthItems === 0 ? (
                  <p className="cal-empty">
                    Nothing is dated this month yet. Click a day to add an event.
                  </p>
                ) : null}
              </>
            ))}
        </div>
      </Box>
    </KitScope>
  );
}

// -----------------------------------------------------------------------------
// The phone's agenda
// -----------------------------------------------------------------------------

function Agenda({
  cells,
  today,
  vars,
  linkTo,
  onAdd,
  empty,
}: {
  cells: MonthCell[];
  today: string;
  vars: KindVars;
  linkTo: (t: StudioTarget) => { href: string; onClick: (e: React.MouseEvent) => void };
  onAdd: (day: string) => void;
  empty: boolean;
}) {
  const days = agendaDays(cells);
  // Today stays on the page even with nothing on it, so the pastor sees where "now" is.
  const todayCell = cells.find((c) => c.day === today && c.inMonth && c.items.length === 0);
  const shown = todayCell ? [...days, todayCell].sort((a, b) => a.day.localeCompare(b.day)) : days;
  return (
    <div className="cal-agenda">
      {empty && <p className="cal-empty">Nothing is dated this month yet.</p>}
      {shown.map((c) => (
        <section
          key={c.day}
          className={`cal-agenda__day${c.isToday ? 'cal-agenda__day--today' : ''}`}
          aria-label={dayHeading(c.day)}
        >
          <div className="cal-agenda__head">
            <h3>{c.isToday ? `Today, ${dayHeading(c.day)}` : dayHeading(c.day)}</h3>
            <button type="button" className="cal-btn" onClick={() => onAdd(c.day)}>
              <AddIcon aria-hidden="true" />
              Add an event
            </button>
          </div>
          {c.items.length === 0 ? (
            <p className="cal-empty">Nothing planned.</p>
          ) : (
            <ul className="cal-list">
              {c.items.map((i) => (
                <li key={i.key}>
                  <Chip item={i} vars={vars} link={i.target ? linkTo(i.target) : null} full />
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}
