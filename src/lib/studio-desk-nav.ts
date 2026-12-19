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
  event: 'Events',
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

/**
 * Each document type's own table (or list), as the desk groups that open it. Used when a
 * document is opened by intent, so it has no list before it in the address.
 */
export const TYPE_TABLES: Record<string, string[]> = {
  page: ['pages', 'page'],
  privatePage: ['pages', 'privatePage'],
  sectionPreset: ['pages', 'sectionPreset'],
  redirect: ['pages', 'redirect'],
  shortLink: ['pages', 'shortLink'],
  sermon: ['sermons', 'sermon'],
  sermonSeries: ['sermons', 'sermonSeries'],
  journalEntry: ['journal', 'journalEntry'],
  journalCategory: ['journal', 'journalCategory'],
  announcement: ['content', 'announcement'],
  faqItem: ['content', 'faqItem'],
  faqCategory: ['content', 'faqCategory'],
  popup: ['content', 'popup'],
  person: ['people', 'person'],
  personGroup: ['people', 'personGroup'],
  download: ['downloads', 'download'],
  event: ['events'],
};

/** The groups of a document type's table, or null when the type has none of its own. */
export function tableForType(type: string | null | undefined): string[] | null {
  return (type && TYPE_TABLES[type]) || null;
}

/**
 * A document opened by a link rather than from its list. "__edit__<id>" is the open document;
 * "__resolve__<id>" is the same document for the moment Sanity 7 is still finding its list, which
 * on a slow connection lasts seconds. Neither is an address Content does not know.
 */
const BY_LINK = /^__(edit|resolve)__/;

/** "__edit__abc,type=sermon" -> { id: 'abc', type: 'sermon' }; null for any other group. */
export function parseIntentGroup(group: string | undefined): { id: string; type: string } | null {
  if (!group || !BY_LINK.test(group)) return null;
  const [head, ...settings] = group.split('|')[0].split(',');
  const type = settings.find((p) => p.startsWith('type='))?.slice(5);
  return type ? { id: head.replace(BY_LINK, ''), type } : null;
}

/** The pane id a group starts with ("abc123,view=edit" -> "abc123"; siblings split by "|"). */
export function groupId(group: string): string {
  return group.split('|')[0].split(',')[0].replace(BY_LINK, '');
}

/**
 * Pane ids that exist at the top of Content besides the ones named above (the document type
 * lists and singleton documents are known by their schema type: see unknownPaneRedirect).
 */
const OTHER_ROOT_PANES = ['church-at-a-glance', 'brand-kit', 'siteSettings'];

/**
 * An address whose first pane is not one Content has ("#/structure/staff") shows Sanity's bare
 * list. Send it to the overview instead. `isType` says whether a name is a document type (a
 * type's own list or singleton document). Returns the new groups, or null to stay.
 */
export function unknownPaneRedirect(
  groups: string[],
  isType: (name: string) => boolean = () => false,
): string[] | null {
  if (groups.length === 0) return null;
  if (BY_LINK.test(groups[0])) return null;
  const id = groupId(groups[0]);
  if (!id) return null;
  if (id in PANE_LABELS || id in FOLDER_HOMES || OTHER_ROOT_PANES.includes(id)) return null;
  if (isType(id)) return null;
  return [OVERVIEW_PANE];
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
export function backLinkFor(
  groups: string[],
  paneIndex: number,
  documentType?: string | null,
): BackLink | null {
  const at = paneIndex - 1;
  if (at < 0 || at >= groups.length) return null;
  // A document opened by intent (a New button, the New menu, a guide link) arrives as the
  // only group ("__edit__<id>,type=sermon"): the list it belongs to comes from its type.
  const byIntent = at === 0 && BY_LINK.test(groups[0]);
  const table = byIntent ? tableForType(parseIntentGroup(groups[0])?.type ?? documentType) : null;
  if (table) {
    return { label: PANE_LABELS[table[table.length - 1]] ?? 'Back', groups: table };
  }
  const parent = at === 0 ? 'root' : groupId(groups[at - 1]);
  // A folder skipped on a wide screen is named by the folder (its own table carries the name).
  return { label: PANE_LABELS[parent] ?? 'Back', groups: groups.slice(0, at) };
}

/** "Sermons / Easter morning": the words a screen reader hears for the whole trail. */
export function breadcrumbText(back: BackLink | null, title: string | null | undefined): string {
  const name = (title ?? '').trim() || 'Untitled';
  return back ? `${back.label} / ${name}` : name;
}
