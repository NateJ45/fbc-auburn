// Safe to edit by hand
// =============================================================================
// A collection as a full-width table (FBC Auburn, 2026-12-12)
// =============================================================================
// The drawing half of the collection tables: no Sanity reads in here, so the dev bench
// (/kit-harness/collections/) can show it with pretend rows. The pane that feeds it real
// documents and links each row to the editor is CollectionPane.tsx; the logic (rows, tabs,
// search, sorting) is src/lib/studio-collections.ts.
//
// Layout follows the pane's own width, not the screen's, because the editor opens in a pane to
// its right and the list gets narrow on a laptop: 960px and up shows every column; 700 to 960
// drops the "extra" column; under 700 each row is a stacked card (title, status, date).
// Rows are 52px. A row is one link (the title) stretched over the whole row, so it is one tab
// stop, and the open document's row is tinted.
// =============================================================================
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AddIcon } from '@sanity/icons/Add';
import { SearchIcon } from '@sanity/icons/Search';
import { ArrowDownIcon } from '@sanity/icons/ArrowDown';
import { ArrowUpIcon } from '@sanity/icons/ArrowUp';
import { EmptyState, KitAction, KitLoading, KitNotice, KitScope, useLookTokens } from '../kit/ui';
import { StatusPill } from '../ui/status';
import {
  tabsFor,
  filterRows,
  nextSort,
  sortRows,
  sortWords,
  tabCounts,
  type CollectionDef,
  type CollectionRow,
  type SortDir,
  type SortKey,
  type TabKey,
} from '../../lib/studio-collections';

export interface CollectionTableViewProps {
  def: CollectionDef;
  /** null while loading. */
  rows: CollectionRow[] | null;
  /** The read failed (no connection, or not signed in). */
  error?: boolean;
  /** The published id of the document open in the editor pane, if any. */
  openId?: string | null;
  /** Wraps the title in the link that opens the document. */
  renderLink: (row: CollectionRow, children: ReactNode, className: string) => ReactNode;
  onNew: () => void;
}

type Mode = 'wide' | 'mid' | 'cards';

/** The pane's own width decides the layout. */
function useMode(): [React.RefObject<HTMLDivElement | null>, Mode] {
  const ref = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>('wide');
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const pick = (w: number): Mode => (w < 700 ? 'cards' : w < 960 ? 'mid' : 'wide');
    setMode(pick(el.getBoundingClientRect().width));
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (w) setMode(pick(w));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, mode];
}

const CSS = `
.ct{display:grid;grid-template-columns:minmax(0,1fr);gap:18px;box-sizing:border-box;padding:clamp(14px,2.2vw,28px);max-width:1500px;margin:0 auto;font-family:var(--ui-body);color:var(--ui-ink)}
.ct-head{display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px}
.ct-title{margin:0;font-family:var(--ui-display);font-weight:var(--ui-display-weight);font-size:clamp(26px,2vw + 14px,36px);line-height:1.1;color:var(--ui-heading)}
.ct-count{padding:2px 10px;border-radius:999px;background:var(--ui-paper);border:1px solid var(--ui-rule);font-size:14px;font-weight:650;color:var(--ui-muted)}
.ct-head .ui-action{margin-left:auto}
.ct-bar{display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px;justify-content:space-between}
.ct-tabs{display:flex;gap:4px;flex-wrap:wrap}
.ct-tab{display:inline-flex;align-items:center;gap:7px;min-height:40px;padding:0 14px;border:1px solid transparent;border-radius:999px;background:transparent;color:var(--ui-muted);font:650 15px/1 var(--ui-body);cursor:pointer}
.ct-tab:hover{background:var(--ui-paper);color:var(--ui-ink)}
.ct-tab[aria-selected=true]{background:var(--ui-heading);color:var(--ui-paper)}
.ct-tab:focus-visible,.ct-sort:focus-visible,.ct-search input:focus-visible,.ct-select:focus-visible{outline:3px solid var(--ui-focus);outline-offset:2px}
.ct-tab small{font:650 13px/1 var(--ui-body);padding:3px 7px;border-radius:999px;background:color-mix(in srgb,currentColor 14%,transparent)}
.ct-tools{display:flex;gap:10px;align-items:center;flex:1 1 240px;justify-content:flex-end;min-width:0}
.ct-search{position:relative;flex:1 1 220px;max-width:340px;min-width:0}
.ct-search svg{position:absolute;left:11px;top:50%;transform:translateY(-50%);font-size:20px;color:var(--ui-muted);pointer-events:none}
.ct-search input{box-sizing:border-box;width:100%;min-height:42px;padding:0 12px 0 38px;border:1px solid var(--ui-rule);border-radius:var(--ui-radius);background:var(--ui-surface);color:var(--ui-ink);font:400 16px/1.2 var(--ui-body)}
.ct-select{display:none;min-height:42px;padding:0 10px;border:1px solid var(--ui-rule);border-radius:var(--ui-radius);background:var(--ui-surface);color:var(--ui-ink);font:400 15px var(--ui-body)}
.ct-table{border:1px solid var(--ui-rule);border-radius:var(--ui-radius);background:var(--ui-surface);overflow:hidden}
.ct-row{box-sizing:border-box;position:relative;display:grid;grid-template-columns:var(--ct-cols);align-items:center;gap:0 16px;min-height:52px;padding:0 16px;border-top:1px solid var(--ui-rule);content-visibility:auto;contain-intrinsic-size:auto 52px}
.ct-row--head{min-height:44px;border-top:0;background:var(--ui-paper);content-visibility:visible}
.ct-body .ct-row:hover{background:color-mix(in srgb,var(--ui-heading) 6%,var(--ui-surface))}
.ct-row[data-open=true],.ct-body .ct-row[data-open=true]:hover{background:var(--ct-tint);box-shadow:inset 4px 0 0 var(--ui-heading)}
.ct-row:focus-within{outline:3px solid var(--ui-focus);outline-offset:-3px}
.ct-cell{min-width:0;font-size:15px;line-height:1.3}
.ct-muted{color:var(--ui-muted)}
.ct-hcell{font-size:12.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--ui-muted)}
.ct-sort{display:inline-flex;align-items:center;gap:4px;margin:0 0 0 -8px;padding:6px 8px;border:0;border-radius:6px;background:transparent;color:inherit;font:inherit;letter-spacing:inherit;text-transform:inherit;cursor:pointer}
.ct-sort:hover{background:color-mix(in srgb,var(--ui-heading) 8%,transparent);color:var(--ui-ink)}
.ct-sort[data-active=true]{color:var(--ui-heading)}
.ct-sort svg{font-size:16px}
.ct-name{display:flex;align-items:center;gap:12px;min-width:0}
.ct-thumb{flex:none;width:36px;height:36px;border-radius:6px;object-fit:cover;background:var(--ui-paper);border:1px solid var(--ui-rule)}
.ct-thumb--none{display:block}
.ct-text{min-width:0;display:grid;gap:2px}
.ct-link{display:block;min-width:0}
.ct-link a{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--ui-ink);font-weight:650;font-size:16px;text-decoration:none}
.ct-link a::after{content:"";position:absolute;inset:0}
.ct-row:hover .ct-link a{color:var(--ui-heading);text-decoration:underline}
.ct-addr{font-size:13px;color:var(--ui-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ct-clip{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ct-empty{padding:28px 20px;text-align:center;color:var(--ui-muted);font-size:16px;display:grid;gap:10px;justify-items:center}
.ct-empty button{border:0;background:transparent;color:var(--ui-heading);font:650 15px var(--ui-body);text-decoration:underline;cursor:pointer;min-height:40px}
.ct[data-mode=mid] .ct-x{display:none}
.ct[data-mode=cards] .ct-row--head{display:none}
.ct[data-mode=cards] .ct-select{display:block}
.ct[data-mode=cards] .ct-row{grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"name state" "date date";gap:2px 12px;padding:12px 14px;min-height:52px;align-items:start}
.ct[data-mode=cards] .ct-c-name{grid-area:name}
.ct[data-mode=cards] .ct-c-state{grid-area:state}
.ct[data-mode=cards] .ct-c-date{grid-area:date;padding-left:48px;font-size:14px;color:var(--ui-muted)}
.ct[data-mode=cards] .ct-c-date:empty{display:none}
.ct[data-mode=cards] .ct-c-x,.ct[data-mode=cards] .ct-c-upd{display:none}
.ct[data-mode=cards] .ct-tools{flex-basis:100%;justify-content:stretch}
.ct[data-mode=cards] .ct-search{max-width:none}
.ct[data-mode=cards] .ct-head .ui-action{margin-left:0;flex:1 1 100%;justify-content:center;min-height:48px}
.ct[data-mode=cards] .ct-tab{min-height:44px;padding:0 9px;gap:5px;font-size:14px}
.ct[data-mode=cards] .ct-tabs{gap:0;flex-wrap:nowrap;max-width:100%;overflow-x:auto}
.ct[data-mode=cards] .ct-tab small{padding:3px 6px}
`;

export function CollectionTableView({
  def,
  rows,
  error,
  openId,
  renderLink,
  onNew,
}: CollectionTableViewProps) {
  const t = useLookTokens();
  const [wrap, mode] = useMode();
  const [tab, setTab] = useState<TabKey>(def.defaultTab ?? tabsFor(def)[0].key);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<{ key: SortKey; dir: SortDir }>(
    def.tabSort?.[def.defaultTab ?? 'all'] ?? def.defaultSort,
  );
  const tabs = tabsFor(def);
  const pickTab = (key: TabKey) => {
    setTab(key);
    const next = def.tabSort?.[key];
    if (next) setSort(next);
  };

  const counts = useMemo(() => (rows ? tabCounts(rows, def) : null), [rows, def]);
  const shown = useMemo(
    () => (rows ? sortRows(filterRows(rows, tab, query), sort.key, sort.dir) : []),
    [rows, tab, query, sort],
  );

  // Columns present for this collection: title, status, date, extra, updated.
  const cols = [
    'minmax(0,1fr)',
    '116px',
    def.dateLabel ? (def.dateIsRange ? '230px' : def.showTime ? '190px' : '140px') : null,
    def.extraLabel ? 'minmax(0,170px)' : null,
    '120px',
  ].filter(Boolean);
  const colsMid = cols.filter((_, i) => !(def.extraLabel && i === (def.dateLabel ? 3 : 2)));
  const style = {
    '--ct-cols': (mode === 'wide' ? cols : colsMid).join(' '),
    '--ct-tint': t.tones.note.bg,
  } as React.CSSProperties;

  const sortButton = (key: SortKey, label: string) => {
    const active = sort.key === key;
    return (
      <button
        type="button"
        className="ct-sort"
        data-active={active}
        onClick={() => setSort((s) => nextSort(s, key))}
        title={active ? `Sorted ${sortWords(key, sort.dir)}. Click to flip.` : `Sort by ${label}`}
      >
        {label}
        {active && (sort.dir === 'asc' ? <ArrowUpIcon /> : <ArrowDownIcon />)}
      </button>
    );
  };
  const ariaSort = (key: SortKey) =>
    sort.key === key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none';

  const total = rows?.length ?? 0;
  const countText =
    rows && (tab !== 'all' || query) ? `${shown.length} of ${total}` : String(total);

  return (
    <KitScope>
      <style>{CSS}</style>
      <div className="ct" data-mode={mode} ref={wrap}>
        <div className="ct-head">
          <h1 className="ct-title">{def.title}</h1>
          {rows && (
            <span className="ct-count" aria-label={`${countText} ${def.noun}`}>
              {countText}
            </span>
          )}
          <KitAction strong onClick={onNew}>
            <AddIcon style={{ fontSize: 20, marginRight: 4 }} />
            {def.newLabel}
          </KitAction>
        </div>

        {error && (
          <KitNotice tone="careful">
            The list could not load just now. Check your connection and open it again.
          </KitNotice>
        )}
        {!rows && !error && <KitLoading label={`Loading ${def.noun}...`} />}

        {rows && total === 0 && (
          <EmptyState
            title={`Nothing in ${def.title} yet`}
            lead={def.explain}
            action={
              <KitAction strong onClick={onNew}>
                {`+ ${def.newLabel}`}
              </KitAction>
            }
          />
        )}

        {rows && total > 0 && counts && (
          <>
            <div className="ct-bar">
              <div className="ct-tabs" role="tablist" aria-label={`Show ${def.noun}`}>
                {tabs.map((x) => (
                  <button
                    key={x.key}
                    type="button"
                    role="tab"
                    className="ct-tab"
                    aria-selected={tab === x.key}
                    onClick={() => pickTab(x.key)}
                  >
                    {x.label}
                    <small>{counts[x.key]}</small>
                  </button>
                ))}
              </div>
              <div className="ct-tools">
                <select
                  className="ct-select"
                  aria-label="Sort by"
                  value={`${sort.key}:${sort.dir}`}
                  onChange={(e) => {
                    const [key, dir] = e.target.value.split(':') as [SortKey, SortDir];
                    setSort({ key, dir });
                  }}
                >
                  <option value="title:asc">Title, A to Z</option>
                  <option value="title:desc">Title, Z to A</option>
                  {def.dateLabel && <option value="date:desc">{def.dateLabel}, newest</option>}
                  {def.dateLabel && <option value="date:asc">{def.dateLabel}, oldest</option>}
                  <option value="updated:desc">Updated, newest</option>
                  <option value="updated:asc">Updated, oldest</option>
                </select>
                <label className="ct-search">
                  <SearchIcon aria-hidden />
                  <input
                    type="search"
                    placeholder={`Search ${def.noun}`}
                    aria-label={`Search ${def.noun} by title`}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </label>
              </div>
            </div>

            <div className="ct-table" role="table" aria-label={def.title} style={style}>
              <div className="ct-row ct-row--head" role="row">
                <div className="ct-cell ct-hcell" role="columnheader" aria-sort={ariaSort('title')}>
                  {sortButton('title', 'Title')}
                </div>
                <div className="ct-cell ct-hcell" role="columnheader">
                  Status
                </div>
                {def.dateLabel && (
                  <div
                    className="ct-cell ct-hcell"
                    role="columnheader"
                    aria-sort={ariaSort('date')}
                  >
                    {sortButton('date', def.dateLabel)}
                  </div>
                )}
                {def.extraLabel && (
                  <div className="ct-cell ct-hcell ct-x" role="columnheader">
                    {def.extraLabel}
                  </div>
                )}
                <div
                  className="ct-cell ct-hcell"
                  role="columnheader"
                  aria-sort={ariaSort('updated')}
                >
                  {sortButton('updated', 'Updated')}
                </div>
              </div>

              <div className="ct-body" role="rowgroup">
                {shown.map((r) => (
                  <div
                    key={r.id}
                    className="ct-row"
                    role="row"
                    data-open={openId === r.id}
                    aria-current={openId === r.id ? 'true' : undefined}
                  >
                    <div className="ct-cell ct-c-name" role="cell">
                      <div className="ct-name">
                        {def.hasThumb &&
                          (r.thumb ? (
                            <img className="ct-thumb" src={r.thumb} alt="" loading="lazy" />
                          ) : (
                            <span className="ct-thumb ct-thumb--none" aria-hidden />
                          ))}
                        <div className="ct-text">
                          {renderLink(r, r.title, 'ct-link')}
                          {r.address && <span className="ct-addr">{r.address}</span>}
                        </div>
                      </div>
                    </div>
                    <div className="ct-cell ct-c-state" role="cell">
                      <StatusPill state={r.state} />
                    </div>
                    {def.dateLabel && (
                      <div className="ct-cell ct-c-date" role="cell">
                        {r.dateText}
                      </div>
                    )}
                    {def.extraLabel && (
                      <div className="ct-cell ct-c-x ct-x ct-muted ct-clip" role="cell">
                        {r.extra}
                      </div>
                    )}
                    <div className="ct-cell ct-c-upd ct-muted" role="cell">
                      {r.updatedText}
                    </div>
                  </div>
                ))}
              </div>

              {shown.length === 0 && (
                <div className="ct-empty">
                  <span>
                    {query
                      ? `No ${def.noun} match "${query}".`
                      : `Nothing under ${tabs.find((x) => x.key === tab)?.label} yet.`}
                  </span>
                  {query && (
                    <button type="button" onClick={() => setQuery('')}>
                      Clear the search
                    </button>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </KitScope>
  );
}
