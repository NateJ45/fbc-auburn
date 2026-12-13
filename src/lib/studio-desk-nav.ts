// Foundation, edit with care
// =============================================================================
// Moving through Content: where the sidebar links go, which thin desk paths are
// skipped on a wide screen, and what the editor's "< Sermons" back link says
// (FBC Auburn, 2026-12-12). Pure, so it is unit tested (studio-desk-nav.test.ts).
// =============================================================================
// A desk address is the part after /structure/: groups of panes split by ";"
// ("sermons;sermon;abc123,view=edit"). The first id in each group is the pane's
// own id; anything after a "," is that pane's settings and is kept as it was.
//
// On a wide screen Auburn's sidebar already lists the collections, so a desk
// address that would only show a thin list beside empty space is moved on to
// something useful: bare Content goes to the overview, and a folder on its own
// ("sermons") goes to its main table ("sermons;sermon"). Every old address keeps
// working, because the folder is still there: it is just skipped. Phones never
// move, so Sanity's Back still steps up one list at a time.
// =============================================================================

/** The overview pane (structure.ts), where bare Content lands on a wide screen. */
export const OVERVIEW_PANE = 'overview';

/** Each folder's main table: where a sidebar link, or the folder on its own, opens. */
export const FOLDER_HOMES: Record<string, string> = {
  pages: 'page',
  sermons: 'sermon',
  journal: 'journalEntry',
  content: 'announcement',
  people: 'person',
  downloads: 'download',
};

/** The name of each desk list, for the back link ("< Sermons"). Unknown ids say "Back". */
export const PANE_LABELS: Record<string, string> = {
  root: 'Content',
  [OVERVIEW_PANE]: 'Content',
  // Folders
  pages: 'Pages',
  sermons: 'Sermons',
  journal: 'News and notes',
  content: 'Questions and notices',
  people: 'Staff and leaders',
  downloads: 'Downloads',
  // Lists and tables
  page: 'Pages',
  privatePage: 'Private pages',
  sectionPreset: 'Saved sections',
  redirect: 'Redirects',
  shortLink: 'Short links',
  sermon: 'Sermons',
  sermonSeries: 'Sermon series',
  journalEntry: 'News and notes',
  journalCategory: 'Post categories',
  announcement: 'Notices',
  faqItem: 'Questions',
  faqCategory: 'Question groups',
  popup: 'Popups',
  form: 'Forms',
  newsletter: 'Newsletter',
  events: 'Events',
  person: 'Staff and leaders',
  'people-table': 'Staff and leaders',
  personGroup: 'Groups',
  download: 'Downloads',
  'downloads-table': 'Downloads',
  bulletins: 'Bulletins',
  trash: 'Trash',
};

/** The groups of a desk address, as written ("sermons", "sermon", "abc123,view=edit"). */
export function deskGroups(pathname: string): string[] | null {
  const m = /\/structure(?:\/([^/?#]*))?\/?(?:[?#]|$)/.exec(pathname);
  if (!m) return null;
  const rest = decodeURIComponent(m[1] ?? '');
  return rest ? rest.split(';').filter(Boolean) : [];
}

/** The pane id a group starts with ("abc123,view=edit" -> "abc123"; siblings split by "|"). */
export function groupId(group: string): string {
  return group
    .split('|')[0]
    .split(',')[0]
    .replace(/^__edit__/, '');
}

/**
 * Where a wide screen moves a thin desk address, as the new groups, or null to stay.
 * Bare Content -> the overview; a folder alone -> its main table.
 */
export function deskRedirect(groups: string[]): string[] | null {
  if (groups.length === 0) return [OVERVIEW_PANE];
  if (groups.length === 1) {
    const id = groupId(groups[0]);
    const home = FOLDER_HOMES[id];
    // Only the bare folder moves: a folder with settings (",view=...") is left alone.
    if (home && groups[0] === id) return [id, home];
  }
  return null;
}

/** The desk path for a set of groups ("/studio" + "/structure/sermons;sermon"). */
export function deskPath(basePath: string, groups: string[]): string {
  const base = basePath.replace(/\/+$/, '');
  return groups.length ? `${base}/structure/${groups.join(';')}` : `${base}/structure`;
}

/** Where a sidebar Content link opens: the folder's main table, or the pane itself. */
export function sidebarTarget(pane: string): string {
  return FOLDER_HOMES[pane] ? `${pane};${FOLDER_HOMES[pane]}` : pane;
}

export interface BackLink {
  /** "Sermons": the list the document was opened from. */
  label: string;
  /** The groups to go back to (the document's group and everything after it dropped). */
  groups: string[];
}

/**
 * The editor's back link. `paneIndex` is Sanity's index of the document pane (the root
 * list is 0, so the document's group is groups[paneIndex - 1]). Returns null when the
 * document is not in this address (a dialog, another tool).
 */
export function backLinkFor(groups: string[], paneIndex: number): BackLink | null {
  const at = paneIndex - 1;
  if (at < 0 || at >= groups.length) return null;
  const parent = at === 0 ? 'root' : groupId(groups[at - 1]);
  // A folder skipped on a wide screen is named by the folder (its own table carries the name).
  return { label: PANE_LABELS[parent] ?? 'Back', groups: groups.slice(0, at) };
}

/** "Sermons / Easter morning": the words a screen reader hears for the whole trail. */
export function breadcrumbText(back: BackLink | null, title: string | null | undefined): string {
  const name = (title ?? '').trim() || 'Untitled';
  return back ? `${back.label} / ${name}` : name;
}
