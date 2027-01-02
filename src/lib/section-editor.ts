// Safe to edit by hand
// =============================================================================
// The section editor: field groups, position and links (FBC Auburn, 2026-12-12)
// =============================================================================
// Phase 2 of the Studio editing plan ("Editing a section"). When Jacob opens a
// section of a page, it opens in a wide editor whose fields are sorted into four
// tabs: Words, Pictures, Look and More. This file is the pure rule behind that:
//
//   - which tab every field of every section type sits in (FIELD_GROUPS, with a
//     few per-type exceptions in TYPE_FIELD_GROUPS);
//   - which tab a section opens on (TYPE_DEFAULT_GROUP, else the first tab with
//     anything in it);
//   - where a section sits in its page ("Section 3 of 9", the one before and
//     after it), and the link that shows it in the live preview.
//
// It changes no field and no data. A field's `group` is a Studio option only:
// the stored document is the same with or without it. The Studio side is
// src/sanity/sectionEditor/; the gate that every field of every section type is
// in exactly one tab is section-editor.test.ts (it reads src/lib/sanity.types.ts,
// so a new field fails the tests until someone decides where it goes).
// =============================================================================

export type SectionGroup = 'words' | 'pictures' | 'look' | 'more';

/** The tabs, in the order they show. */
export const SECTION_GROUP_ORDER: readonly SectionGroup[] = ['words', 'pictures', 'look', 'more'];

/** What each tab is called. */
export const SECTION_GROUP_TITLES: Record<SectionGroup, string> = {
  words: 'Words',
  pictures: 'Pictures',
  look: 'Look',
  more: 'More',
};

/**
 * Where a field goes, by its name. A name is in one list only (the test checks).
 * Buttons sit with the words: a button is a few words and the page it opens.
 * The lists inside a section (cards, steps, stops, tabs) are its words too: each
 * item opens with its own heading and text.
 */
export const FIELD_GROUPS: Readonly<Record<SectionGroup, readonly string[]>> = {
  words: [
    // Headings and the lines around them
    'eyebrow',
    'headline',
    'heading',
    'title',
    'subhead',
    'subheadRich',
    'intro',
    'welcome',
    'scriptAccent',
    'headingAccent',
    'earlierHeading',
    'endHeading',
    'columnHeading',
    'listHeading',
    'olderHeading',
    'servicesHeading',
    'servicesIntro',
    'closing',
    // Text
    'body',
    'text',
    'content',
    'description',
    'quote',
    'statement', // scaffold: porch-pages
    'before', // scaffold: porch-pages
    'buttonLabel', // scaffold: porch-pages
    'panelTitle', // scaffold: porch-pages
    'highlight',
    'after',
    'afterText',
    'duringText',
    'attribution',
    'detail',
    'caption',
    'line',
    'message',
    'label',
    'verse',
    'verseRef',
    'reference',
    'greeting',
    'person',
    'fromLine',
    'answerLine',
    'stepsHeading',
    'ledgerTitle',
    'footnote',
    'chooserLabel',
    'letter',
    'postscript',
    'psLinkLabel',
    'psLinkHref',
    'askLabel',
    'askHref',
    'peopleHeading',
    'nightHeading',
    'nightBody',
    'orderHeading',
    'signOff',
    'signedBy',
    'name',
    'role',
    'note',
    'place',
    'where',
    'eventName',
    'endBody',
    'emptyText',
    'confirmationNote',
    'credentialLine',
    'serviceAreaLine',
    'fallback',
    'lastUpdated',
    // Buttons and links
    'primaryCta',
    'secondaryCta',
    'cta',
    'link',
    'button',
    'links',
    'endLinkLabel',
    'endLinkHref',
    // The lists a section is made of
    'cards',
    'items',
    'stops',
    'ways',
    'steps',
    'stones',
    'answers',
    'order',
    'tabs',
    'entries',
    'beliefs',
    'days',
    'rows',
    'occurrences',
    'stats',
    'members',
    'textColumns',
    'groups',
    'years',
    'stages',
    'services',
    // Under the list (Children, by time of day)
    'promise',
    'handover',
    // An invitation (2027-01-02): what goes on the card, what the message says, and the friend's page.
    'sundayCard',
    'sundayWords',
    'wednesdayCard',
    'wednesdayWords',
    'eventCard',
    'eventWords',
    'sundayLine',
    'wednesdayLine',
    'wednesdayDoor',
  ],
  pictures: [
    'scene',
    'image',
    'images',
    'backgroundImage',
    'backgroundVideo',
    'backgroundVideoPhone',
    'portrait',
    'poster',
    'logos',
    'signedPhoto',
    'extraImages',
    'signature',
    'art',
    'drawing',
    'wayFront',
    'wayBack',
  ],
  look: [
    'look',
    'heroStyle',
    'size',
    'width',
    'align',
    'imageSide',
    'layout',
    'columns',
    'variant',
    'heightHint',
    'icon',
    'candles',
    'urgency',
    'sidebar',
    'callButtons',
  ],
  more: [
    'preset',
    'form',
    'source',
    'limit',
    'count',
    'keywords',
    'mode',
    'show',
    'sermon',
    'people',
    'category',
    'translation',
    'showSubscribe',
    'showCalendar',
    'showTimes',
    'showTravelFees',
    'showCategories',
    'showNewsletter',
    'showDates',
    'showBios',
    'featureBulletin',
    'hideWhenEmpty',
    'linkFaithAndMessage',
    'startDate',
    'endDate',
    'startsAt',
    'closesAt',
    'capacity',
    'waitlist',
    'maxParty',
    'recipient',
    'questions',
    'goal',
    'raised',
    'asOf',
    'signupUrl',
    'videoUrl',
    'url',
    'embedUrl',
    'embedCode',
    'runsOnPage',
    'textToGive',
    'lastMessage',
    'postedWhen',
    // "Hide this section" (2026-12-12): the switch on every section type.
    'hidden',
  ],
};

/**
 * The few fields that mean something different in one section. Keyed
 * `type.field`; each key must name a real field (the test checks).
 */
export const TYPE_FIELD_GROUPS: Readonly<Record<string, SectionGroup>> = {
  // The People block picks WHO to show: groups of people, not cards it writes.
  'peopleSection.groups': 'more',
  // A video block's video is its picture.
  'videoSection.url': 'pictures',
  // A countdown counts down to its dates, and a progress bar is its numbers: content, not settings.
  'countdownSection.startDate': 'words',
  'countdownSection.endDate': 'words',
  'progressSection.goal': 'words',
  'progressSection.raised': 'words',
  'progressSection.asOf': 'words',
  // When the event starts is what the RSVP form says; when sign-ups close stays a setting.
  'rsvpSection.startsAt': 'words',
};

/** Sections whose main job is in a tab other than Words, so they open there. */
export const TYPE_DEFAULT_GROUP: Readonly<Record<string, SectionGroup>> = {
  gallerySection: 'pictures',
  photoSection: 'pictures',
  photoBreakSection: 'pictures',
  logoStripSection: 'pictures',
  videoSection: 'pictures',
  embedSection: 'more',
};

const BY_NAME: ReadonlyMap<string, SectionGroup> = new Map(
  SECTION_GROUP_ORDER.flatMap((g) => FIELD_GROUPS[g].map((name) => [name, g] as const)),
);

/** The tab a field sits in, or undefined when nobody has placed it yet. */
export function groupForField(type: string, field: string): SectionGroup | undefined {
  return TYPE_FIELD_GROUPS[`${type}.${field}`] ?? BY_NAME.get(field);
}

export interface SectionGroupPlan {
  /** The tabs this section shows, in order; exactly one is the default. */
  groups: { name: SectionGroup; title: string; default?: true }[];
  /** Field name to tab, for every field given. */
  fieldGroups: Record<string, SectionGroup>;
}

/**
 * The tabs for one section type. Returns null when tabs would not help: every
 * field lands in the same tab (a heading and an intro, say), so the section
 * keeps Sanity's plain single form. A field nobody has placed goes to More, so
 * the Studio never hides a field; the test makes sure that never happens.
 */
export function planSectionGroups(
  type: string,
  fieldNames: readonly string[],
): SectionGroupPlan | null {
  const fieldGroups: Record<string, SectionGroup> = {};
  for (const name of fieldNames) fieldGroups[name] = groupForField(type, name) ?? 'more';
  const used = SECTION_GROUP_ORDER.filter((g) => Object.values(fieldGroups).includes(g));
  if (used.length < 2) return null;
  const wanted = TYPE_DEFAULT_GROUP[type];
  const opening = wanted && used.includes(wanted) ? wanted : used[0];
  return {
    groups: used.map((name) => ({
      name,
      title: SECTION_GROUP_TITLES[name],
      ...(name === opening ? { default: true as const } : {}),
    })),
    fieldGroups,
  };
}

// -----------------------------------------------------------------------------
// Where a section sits on its page
// -----------------------------------------------------------------------------

export interface SectionPosition {
  /** 1-based, for "Section 3 of 9". */
  number: number;
  total: number;
  prevKey?: string;
  nextKey?: string;
}

/** Where the section with this key sits in its list, or null when it is not there. */
export function sectionPosition(
  items: ReadonlyArray<{ _key?: string } | null | undefined> | undefined,
  key: string | undefined,
): SectionPosition | null {
  if (!Array.isArray(items) || !key) return null;
  const keys = items.map((i) => i?._key).filter((k): k is string => typeof k === 'string');
  const index = keys.indexOf(key);
  if (index < 0) return null;
  return {
    number: index + 1,
    total: keys.length,
    ...(index > 0 ? { prevKey: keys[index - 1] } : {}),
    ...(index < keys.length - 1 ? { nextKey: keys[index + 1] } : {}),
  };
}

/** "Section 3 of 9", or "The only section" for a page of one. */
export function positionLabel(pos: SectionPosition): string {
  return pos.total === 1 ? 'The only section' : `Section ${pos.number} of ${pos.total}`;
}

/** A section's path in the document's own string form: `pageBuilder[_key=="abc"]`. */
export function sectionPathString(arrayField: string, key: string): string {
  return `${arrayField}[_key=="${key}"]`;
}

/**
 * The Studio link that opens the live preview (the Presentation tool) at this
 * page with the section focused, which scrolls the preview to it. Built as an
 * edit intent with `mode=presentation`, the form Sanity's Presentation tool
 * answers; the extra `preview` param is the page it shows.
 */
export function presentationIntentHref(opts: {
  basePath: string;
  id: string;
  type: string;
  arrayField: string;
  key: string;
  previewPath: string;
}): string {
  const base = opts.basePath.replace(/\/+$/, '');
  const id = opts.id.replace(/^drafts\./, '');
  const path = sectionPathString(opts.arrayField, opts.key);
  return (
    `${base}/intent/edit/id=${encodeURIComponent(id)};type=${encodeURIComponent(opts.type)}` +
    `;mode=presentation;path=${encodeURIComponent(path)}` +
    `;preview=${encodeURIComponent(opts.previewPath)}`
  );
}

// -----------------------------------------------------------------------------
// The header's words
// -----------------------------------------------------------------------------

/** A section type's name without the explanation in brackets: "Opening banner". */
export function plainTypeTitle(title: string | undefined, fallback: string): string {
  const t = (title ?? '').replace(/\s*\([^)]*\)\s*$/, '').trim();
  return t || fallback;
}

/** The fields a section's own name is read from, first one with words wins. */
const NAME_FIELDS = [
  'headline',
  'heading',
  'title',
  'eventName',
  'greeting',
  'message',
  'quote',
  'verse',
  'line',
  'caption',
  'eyebrow',
] as const;

/** The section's own heading for the editor header, or undefined when it has none yet. */
export function sectionDisplayName(value: unknown, max = 70): string | undefined {
  if (!value || typeof value !== 'object') return undefined;
  const v = value as Record<string, unknown>;
  for (const f of NAME_FIELDS) {
    const s = v[f];
    if (typeof s === 'string' && s.trim()) {
      const one = s.trim().replace(/\s+/g, ' ');
      return one.length > max ? `${one.slice(0, max - 1).trimEnd()}…` : one;
    }
  }
  return undefined;
}

// -----------------------------------------------------------------------------
// The tab bar's problem counts
// -----------------------------------------------------------------------------

export interface MarkerLike {
  level: 'error' | 'warning' | 'info';
  path: ReadonlyArray<unknown>;
}

export interface GroupProblems {
  errors: number;
  warnings: number;
  /** The first problem's path, for "jump to it". */
  first?: ReadonlyArray<unknown>;
}

function samePrefix(path: ReadonlyArray<unknown>, prefix: ReadonlyArray<unknown>): boolean {
  if (path.length < prefix.length) return false;
  return prefix.every((seg, i) => {
    const p = path[i];
    if (typeof seg === 'object' && seg && typeof p === 'object' && p) {
      return (seg as { _key?: string })._key === (p as { _key?: string })._key;
    }
    return seg === p;
  });
}

/**
 * Count the errors and warnings under one form (the document, or one section)
 * by the tab each falls in. `fieldGroupsOf(name)` says which tabs a field is in
 * (a field may sit in several, and "All fields" holds every one).
 */
export function problemsByGroup(
  markers: readonly MarkerLike[],
  basePath: ReadonlyArray<unknown>,
  fieldGroupsOf: (field: string) => readonly string[],
): Record<string, GroupProblems> {
  const out: Record<string, GroupProblems> = {};
  for (const m of markers) {
    if (m.level === 'info' || !samePrefix(m.path, basePath)) continue;
    const field = m.path[basePath.length];
    if (typeof field !== 'string') continue;
    for (const g of fieldGroupsOf(field)) {
      const entry = (out[g] ??= { errors: 0, warnings: 0 });
      if (m.level === 'error') entry.errors++;
      else entry.warnings++;
      if (!entry.first || (m.level === 'error' && entry.errors === 1 && entry.warnings > 0)) {
        entry.first = m.path;
      }
    }
  }
  return out;
}

// -----------------------------------------------------------------------------
// Picture choices
// -----------------------------------------------------------------------------

/**
 * The choices drawn as small picture cards instead of radio text (the drawings
 * live in src/sanity/sectionEditor/choicePictures.tsx, one per option value).
 * Each is a field that already has an option list; the card writes exactly the
 * value the radio wrote. `*.columns` means every section's "How many across".
 * None of them is a colour (rule 9): they show a shape, a side or a size.
 */
export const PICTURE_CHOICE_FIELDS: readonly string[] = [
  'heroSection.scene',
  'heroSection.heroStyle',
  'heroSection.size',
  'richTextSection.width',
  'richTextSection.align',
  'imageTextSection.art',
  'imageTextSection.imageSide',
  'imageTextSection.layout',
  'spacerSection.variant',
  'logoStripSection.layout',
  'embedSection.heightHint',
  'buttonRowSection.layout',
  '*.columns',
];

/** Whether this field's choice is drawn as picture cards. */
export function isPictureChoice(type: string, field: string): boolean {
  return (
    PICTURE_CHOICE_FIELDS.includes(`${type}.${field}`) ||
    PICTURE_CHOICE_FIELDS.includes(`*.${field}`)
  );
}

/** The key a field's drawings are filed under: `type.field`, or `*.field` for a shared one. */
export function pictureChoiceKey(type: string, field: string): string | undefined {
  if (PICTURE_CHOICE_FIELDS.includes(`${type}.${field}`)) return `${type}.${field}`;
  if (PICTURE_CHOICE_FIELDS.includes(`*.${field}`)) return `*.${field}`;
  return undefined;
}

/**
 * The preview page a document shows on, for "See it on the page": a singleton's
 * fixed path (the map in src/sanity/resolve.ts is passed in), a page from its
 * slug. Undefined for anything without a page of its own (a saved section, a
 * private page), and the header then leaves the link out.
 */
export function previewPathFor(
  type: string | undefined,
  slug: string | undefined,
  singletonPaths: Readonly<Record<string, string>>,
): string | undefined {
  if (!type) return undefined;
  if (singletonPaths[type]) return singletonPaths[type];
  if (type === 'page' && slug) return slug === 'home' ? '/preview' : `/preview/${slug}`;
  return undefined;
}
