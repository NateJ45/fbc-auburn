// Safe to edit by hand
// =============================================================================
// section-picker - the pure parts of the "Add a section" dialog
// =============================================================================
// The Studio editing plan, phase 1 (docs/agent/studio-editing-plan.md). The
// dialog itself is src/sanity/components/sectionPicker/; everything here is
// plain data and functions so node --test can hold it (section-picker.test.ts):
//
//   SECTION_CATALOG    a plain name, a one-line "use it for" and search words
//                      for every section a page can hold
//   describeSection    the catalog entry, or one made from the schema title
//   searchSections     plain-words search with synonyms ("money" finds giving)
//   suggestSections    what fits THIS page: its slug and type, and what it lacks
//   insertTarget       where a new section goes, as Sanity's insert event wants it
//   slotLabel          the same place in words ("between Welcome and Visit")
//   sectionHeadline    a section's own heading, for the card rows
//
// Nothing here imports the Studio, so the site build never pulls it in.
// =============================================================================

export interface SectionInfo {
  /** The plain name on the card: "Service times". */
  name: string;
  /** One short line: what it is for. */
  useFor: string;
  /** Extra words people might search with. */
  words?: string[];
}

/**
 * Every section on offer, in Jacob's words. A type missing from here still
 * works: describeSection() makes a name from its schema title.
 */
export const SECTION_CATALOG: Record<string, SectionInfo> = {
  // Basics
  heroSection: {
    name: 'Opening banner',
    useFor: 'The big opener at the top of a page: a heading, a line and a photo.',
    words: ['hero', 'header', 'top', 'title', 'welcome', 'banner'],
  },
  richTextSection: {
    name: 'Text',
    useFor: 'A few paragraphs of words, with headings and links.',
    words: ['paragraph', 'words', 'article', 'writing', 'body'],
  },
  imageTextSection: {
    name: 'Photo beside words',
    useFor: 'A picture on one side and a few sentences on the other.',
    words: ['image', 'picture', 'side by side', 'feature'],
  },
  iconCardsSection: {
    name: 'Cards with stone icons',
    useFor: 'Three or four short points, each with a small icon.',
    words: ['cards', 'icons', 'features', 'points', 'grid'],
  },
  findYourPlaceSection: {
    name: 'Find your place',
    useFor: 'Groups of cards so people can find their class or ministry.',
    words: ['ministries', 'groups', 'classes', 'kids', 'youth', 'adults', 'filter'],
  },
  letterSection: {
    name: 'A letter',
    useFor: 'A personal note, signed, like a welcome from the pastor.',
    words: ['pastor', 'welcome', 'note', 'signature', 'message'],
  },
  spacerSection: {
    name: 'Space or divider',
    useFor: 'A little breathing room or a line between two sections.',
    words: ['gap', 'line', 'break', 'separator', 'rule'],
  },
  columnsSection: {
    name: 'Text in columns',
    useFor: 'Two to five short columns of words, with a small brick drawing over each if you like.',
    words: ['columns', 'side by side', 'three', 'drawing', 'bricks', 'through the year'],
  },
  buttonRowSection: {
    name: 'Row of buttons',
    useFor: 'Two to six links side by side, as buttons or small cards.',
    words: ['links', 'buttons', 'cards', 'navigation'],
  },
  photoSection: {
    name: 'One wide photo',
    useFor: 'A single photo across the page, with a caption.',
    words: ['image', 'picture', 'caption'],
  },
  photoCardsSection: {
    name: 'Cards with photos',
    useFor: 'Two to six cards, each a photo, a title and a few words.',
    words: ['cards', 'pictures', 'images', 'ministries', 'grid'],
  },
  // Your first visit
  stepsRailSection: {
    name: 'Steps along a path',
    useFor: 'Numbered steps down a path of stepping stones.',
    words: ['steps', 'how to', 'process', 'numbers', 'path'],
  },
  walkSection: {
    name: 'Walk in with us',
    useFor: 'Your first Sunday, stop by stop: parking, the door, coffee.',
    words: ['visit', 'first time', 'new', 'parking', 'sunday', 'what to expect'],
  },
  serviceTimesSection: {
    name: 'Service times',
    useFor: 'When Sunday worship and classes meet, filled in from Church facts.',
    words: ['times', 'schedule', 'worship', 'sunday', 'hours', 'when'],
  },
  mapSection: {
    name: 'Map and directions',
    useFor: 'The church address on a map, with buttons for directions.',
    words: ['map', 'directions', 'address', 'location', 'where', 'find us', 'parking'],
  },
  contactCardSection: {
    name: 'Contact details',
    useFor: 'Phone, email and address, side by side.',
    words: ['phone', 'email', 'address', 'contact', 'call', 'reach'],
  },
  // scaffold: porch-pages
  prayerNoteSection: {
    name: 'Prayer note',
    useFor:
      'A verse and a line from the pastor beside the prayer form, drawn as a handwritten note.',
    words: ['prayer', 'pray', 'request', 'note', 'letter', 'form'],
  },
  contactPorchSection: {
    name: 'Portrait and three ways in',
    useFor: 'A tall photo of the pastor beside big call, text and write buttons.',
    words: ['contact', 'call', 'text', 'phone', 'reach', 'pastor', 'portrait'],
  },
  sundaySpineSection: {
    name: 'A Sunday morning, step by step',
    useFor: 'The morning down a line of bricks, with times, photos and a small clock.',
    words: ['visit', 'sunday', 'first time', 'morning', 'timeline', 'times', 'steps'],
  },
  givingLedgerSection: {
    name: 'Where a gift goes',
    useFor: 'A verse beside a paper ledger of where a gift goes, in words, no amounts.',
    words: ['give', 'giving', 'ledger', 'offering', 'tithe', 'missions', 'budget'],
  },
  watchCinemaSection: {
    name: 'Watch: the cinema panel',
    useFor: 'A dark panel with a countdown to the live stream and the latest message, big.',
    words: ['watch', 'live', 'stream', 'sermon', 'video', 'message', 'countdown'],
  },
  stonePathSection: {
    name: 'Next steps: a brick path to the church',
    useFor: 'One numbered stop per step, and a Where are you? chooser that lights the right one.',
    words: ['next steps', 'steps', 'path', 'baptism', 'membership', 'faith', 'grow'],
  },
  leaderLetterSection: {
    name: 'Leadership: a letter and the people',
    useFor: 'A letter from the pastor, then everyone who serves, with or without photos.',
    words: ['leadership', 'leaders', 'pastor', 'letter', 'staff', 'team', 'people', 'deacons'],
  },
  careChooserSection: {
    name: 'Pastoral care: what has happened?',
    useFor:
      'A quiet card with the pastor’s number, then rows that say what to do when life happens.',
    words: ['pastoral care', 'pastor', 'hospital', 'funeral', 'wedding', 'help', 'care', 'crisis'],
  },
  noticeboardSection: {
    name: 'Events: the noticeboard',
    useFor: 'The coming weeks’ events on a ruled board, with a week strip that pins up a day.',
    words: ['events', 'calendar', 'week', 'whats on', 'noticeboard', 'coming up'],
  },
  bulletinFoldSection: {
    name: 'Bulletin: the folded bulletin',
    useFor: 'This week’s bulletin as a folded paper, with the order of service and its line lit.',
    words: ['bulletin', 'order of service', 'sunday', 'program', 'news', 'download'],
  },
  yearsBandSection: {
    name: 'About: our history in brick',
    useFor: 'The church’s years, with one brick drawing that is built as people read.',
    words: ['about', 'history', 'story', 'years', 'timeline', 'founded', 'drawing', 'building'],
  },
  gospelColumnSection: {
    name: 'What we believe: the reading column',
    useFor: 'Opens a page meant to be read, with the line that matters most set large.',
    words: ['beliefs', 'believe', 'faith', 'gospel', 'statement', 'doctrine'],
  },
  stageTabsSection: {
    name: 'Ministries: tabs by age or stage',
    useFor: 'A row of tabs, New here, Kids and youth and the rest, each showing its ministries.',
    words: ['ministries', 'groups', 'kids', 'youth', 'adults', 'serve', 'tabs'],
  },
  sermonShelfSection: {
    name: 'Sermons: the newest, then every sermon',
    useFor: 'The newest sermon large, then the rest in two columns with a pill for each series.',
    words: ['sermons', 'messages', 'series', 'preaching', 'archive', 'listen'],
  },
  notesLedgerSection: {
    name: 'News and notes: the newest, then ruled rows',
    useFor: 'The newest note beside its photo, then every other note as a dated row.',
    words: ['news', 'notes', 'journal', 'blog', 'stories', 'posts'],
  },
  christmasCardsSection: {
    name: 'Christmas: a card for each service',
    useFor:
      'A cream card for each Christmas service, its date written by hand, photos alternating.',
    words: ['christmas', 'advent', 'candlelight', 'services', 'carols', 'december'],
  },
  wideningHeroSection: {
    name: 'Plan your visit: the widening photo',
    useFor: 'A large title over a warm photo that widens to the edges as the page scrolls.',
    words: ['visit', 'first time', 'welcome', 'opening', 'photo', 'banner'],
  },
  textShowcaseSection: {
    name: 'Big statement',
    useFor: 'One sentence from the page set very large, inking in word by word as you scroll.',
    words: ['statement', 'mission', 'welcome', 'large', 'words', 'saying', 'quote'],
  },
  inviteMakerSection: {
    name: 'Invite a friend',
    useFor: 'A card a member makes and sends from their own phone, for Sunday or an event.',
    words: ['invite', 'friend', 'share', 'text', 'card', 'bring', 'neighbor', 'send'],
  },
  inviteWelcomeSection: {
    name: 'You’re invited',
    useFor: 'What a friend sees when they open an invitation: when, where and what to expect.',
    words: ['invited', 'friend', 'welcome', 'come', 'first time', 'visit', 'invitation'],
  },
  childrenTimesSection: {
    name: 'Children, by time of day',
    useFor: 'Where the children are at each time and who is with them, with a photo for each.',
    words: ['kids', 'children', 'family', 'nursery', 'Sunday School', 'schedule', 'where', 'visit'],
  },
  visitAnswersSection: {
    name: 'What to know before Sunday',
    useFor: 'Short answers a first-time family looks for: kids, times, parking, clothes.',
    words: ['visit', 'first time', 'kids', 'family', 'parking', 'wear', 'questions', 'expect'],
  },
  photoGrowSection: {
    name: 'Photo that opens wide',
    useFor: 'A small photo between two big lines that grows to the full width as you scroll.',
    words: ['photo', 'wide', 'grow', 'sanctuary', 'building', 'congregation', 'picture', 'full'],
  },
  travelTimeSection: {
    name: 'Travel times',
    useFor: 'Cards that say how many minutes the church is from nearby towns, with directions.',
    words: ['directions', 'drive', 'minutes', 'distance', 'travel', 'map', 'near', 'find us'],
  },
  stackedCardsSection: {
    name: 'Stacked cards',
    useFor: 'Tall cards that stack up as you scroll, one idea each, like the ministries.',
    words: ['ministries', 'cards', 'stack', 'list', 'groups', 'programs', 'scroll'],
  },
  pewNotesSection: {
    name: 'Notes from the pew',
    useFor: 'Short notes from members on quote cards with a tilted photo, one voice at a time.',
    words: ['quotes', 'testimony', 'members', 'stories', 'notes', 'voices', 'people'],
  },
  circleGallerySection: {
    name: 'Photo strip that curves',
    useFor: 'A row of photos that tilts along a curve as you scroll; tap one to see it large.',
    words: ['gallery', 'photos', 'life together', 'pictures', 'fellowship', 'album', 'strip'],
  },
  contactPanelSection: {
    name: 'Contact panel',
    useFor: 'A button that slides a contact form in from the side, so nobody leaves the page.',
    words: ['contact', 'form', 'message', 'reach', 'slide', 'panel', 'write', 'get in touch'],
  },
  // scaffold:end
  plannerSection: {
    name: 'Plan your Sunday',
    useFor: 'Visitors tap who is coming and see their morning, step by step.',
    words: ['visit', 'kids', 'family', 'first time', 'plan', 'sunday'],
  },
  // Voices and numbers
  quoteSection: {
    name: 'Quote',
    useFor: 'A verse or someone’s words, set large.',
    words: ['testimony', 'saying', 'words', 'verse'],
  },
  statSection: {
    name: 'Numbers row',
    useFor: 'Three or four numbers with a word under each.',
    words: ['stats', 'numbers', 'facts', 'figures', 'count'],
  },
  memberStoriesSection: {
    name: 'Why I stayed',
    useFor: 'Short quotes from members about the church.',
    words: ['testimony', 'stories', 'members', 'quotes', 'reviews'],
  },
  // Saved and synced
  syncedSection: {
    name: 'Synced saved section',
    useFor: 'Shows a saved section here and stays the same on every page.',
    words: ['saved', 'reuse', 'shared', 'synced', 'preset'],
  },
  // Media
  watchSection: {
    name: 'Watch',
    useFor: 'The latest message to watch, with the live stream link.',
    words: ['video', 'sermon', 'youtube', 'stream', 'message', 'watch'],
  },
  latestSermonSection: {
    name: 'Latest sermon',
    useFor: 'The newest sermon, filled in for you.',
    words: ['sermon', 'message', 'preaching', 'recent', 'video'],
  },
  sermonSeriesSection: {
    name: 'Sermon series',
    useFor: 'A grid of sermon series covers.',
    words: ['series', 'sermons', 'messages'],
  },
  sermonArchiveSection: {
    name: 'Every sermon',
    useFor: 'All the sermons, newest first, with filters.',
    words: ['archive', 'sermons', 'messages', 'library', 'search'],
  },
  podcastSection: {
    name: 'Podcast',
    useFor: 'How to get the sermons as a podcast.',
    words: ['podcast', 'audio', 'apple', 'spotify', 'listen'],
  },
  gallerySection: {
    name: 'Photo gallery',
    useFor: 'A grid of photos people can tap to see bigger.',
    words: ['photos', 'pictures', 'images', 'album', 'gallery'],
  },
  videoSection: {
    name: 'Video',
    useFor: 'One video from YouTube or Vimeo.',
    words: ['video', 'youtube', 'vimeo', 'film', 'clip'],
  },
  embedSection: {
    name: 'Custom code or embed',
    useFor: 'A form, calendar or widget from another website.',
    words: ['embed', 'code', 'widget', 'iframe', 'tithely', 'google'],
  },
  livestreamSection: {
    name: 'Live stream',
    useFor: 'A button to the live service, with the next service time.',
    words: ['live', 'stream', 'youtube', 'watch', 'online'],
  },
  photoBreakSection: {
    name: 'Photo break',
    useFor: 'A wide photo with one short line, between two long sections.',
    words: ['photo', 'picture', 'image', 'break', 'wide'],
  },
  // About the church
  faqSection: {
    name: 'Questions from the list',
    useFor: 'Questions picked from the questions list, tapped to open.',
    words: ['faq', 'questions', 'answers', 'help', 'ask'],
  },
  peopleSection: {
    name: 'People',
    useFor: 'Staff and leaders with their photos, from the people list.',
    words: ['staff', 'team', 'leaders', 'pastors', 'deacons', 'who'],
  },
  downloadsSection: {
    name: 'Downloads',
    useFor: 'Files people can download, like forms and guides.',
    words: ['files', 'pdf', 'documents', 'forms'],
  },
  bulletinSection: {
    name: 'This week’s bulletin',
    useFor: 'The newest bulletin to read or download.',
    words: ['bulletin', 'pdf', 'order of worship', 'weekly'],
  },
  journalPostsSection: {
    name: 'News and notes posts',
    useFor: 'Every post, newest first, with category buttons.',
    words: ['news', 'blog', 'posts', 'articles', 'notes'],
  },
  contactFormSection: {
    name: 'Contact form',
    useFor: 'The contact form with the phone, email and address beside it.',
    words: ['contact', 'message', 'email', 'form'],
  },
  privacyPolicySection: {
    name: 'Privacy policy text',
    useFor: 'The privacy policy, kept in one place.',
    words: ['privacy', 'policy', 'legal', 'cookies'],
  },
  thisWeekSection: {
    name: 'This week',
    useFor: 'This week’s times and what is on the calendar.',
    words: ['week', 'calendar', 'times', 'happening', 'schedule'],
  },
  dynamicListSection: {
    name: 'Latest posts or questions',
    useFor: 'The newest News and notes posts or a few questions, kept up to date.',
    words: ['news', 'latest', 'posts', 'recent', 'questions'],
  },
  ctaBandSection: {
    name: 'Invitation band',
    useFor: 'A strong closing line with a button, like “Plan your visit”.',
    words: ['call to action', 'invite', 'button', 'closing', 'banner', 'cta'],
  },
  // Dates and notices
  noticeSection: {
    name: 'Notice with dates',
    useFor: 'A short notice that shows only between two dates.',
    words: ['announcement', 'alert', 'snow', 'cancel', 'closed', 'change'],
  },
  countdownSection: {
    name: 'Countdown',
    useFor: 'Days left until an event like VBS or Easter.',
    words: ['countdown', 'days', 'until', 'vbs', 'easter', 'christmas'],
  },
  eventsSection: {
    name: 'Upcoming events',
    useFor: 'The next events from the Events list, updated every morning.',
    words: ['events', 'calendar', 'happening', 'dates', 'upcoming'],
  },
  calendarSubscribeSection: {
    name: 'Add our calendar',
    useFor: 'Buttons that put the church calendar on people’s phones.',
    words: ['calendar', 'subscribe', 'google', 'apple', 'outlook', 'phone'],
  },
  eventDetailsSection: {
    name: 'Event details',
    useFor: 'The date, time and place of one event, with directions.',
    words: ['event', 'when', 'where', 'date', 'time', 'place'],
  },
  scheduleSection: {
    name: 'Schedule',
    useFor: 'Times and what happens at each, grouped by day if you like.',
    words: ['schedule', 'times', 'program', 'agenda', 'order'],
  },
  candlelightSection: {
    name: 'Candlelight',
    useFor: 'A band of candles for Christmas Eve, with a “Lights down” switch.',
    words: ['christmas', 'candles', 'advent', 'eve'],
  },
  // Faith and history
  scriptureSection: {
    name: 'Bible verse',
    useFor: 'A verse set large, with a link to the passage.',
    words: ['bible', 'verse', 'scripture', 'passage'],
  },
  beliefsSection: {
    name: 'What we believe',
    useFor: 'A statement of faith, a few sentences per belief.',
    words: ['beliefs', 'faith', 'doctrine', 'statement', 'creed'],
  },
  timelineSection: {
    name: 'History timeline',
    useFor: 'Moments from the church’s history, year by year.',
    words: ['history', 'timeline', 'years', 'story', 'founded'],
  },
  affiliationsSection: {
    name: 'Our wider Baptist family',
    useFor: 'The groups the church belongs to, with links and logos.',
    words: ['sbc', 'baptist', 'partners', 'affiliations', 'missions'],
  },
  // Fold-outs and tabs
  accordionSection: {
    name: 'Fold-out questions',
    useFor: 'Questions typed right here that people tap to open.',
    words: ['faq', 'questions', 'answers', 'accordion', 'expand'],
  },
  tabsSection: {
    name: 'Tabs',
    useFor: 'Two to five labeled tabs, like Kids, Students, Adults.',
    words: ['tabs', 'switch', 'kids', 'students', 'adults'],
  },
  // Giving and sign-ups
  givingSection: {
    name: 'Ways to give',
    useFor: 'In person, by mail and online, filled in from Church facts.',
    words: ['give', 'giving', 'donate', 'offering', 'tithe', 'money'],
  },
  progressSection: {
    name: 'Progress toward a goal',
    useFor: 'A bar that fills toward a goal, like a building fund.',
    words: ['goal', 'fund', 'campaign', 'raise', 'money', 'progress'],
  },
  formSection: {
    name: 'Form',
    useFor: 'One of your forms, like prayer requests or sign-ups.',
    words: ['form', 'sign up', 'register', 'prayer', 'request'],
  },
  newsletterSection: {
    name: 'Newsletter sign-up',
    useFor: 'An email sign-up box for the newsletter.',
    words: ['email', 'newsletter', 'subscribe', 'mailing list', 'sign up'],
  },
  rsvpSection: {
    name: 'RSVP',
    useFor: 'A short form for people to say they are coming, with a headcount.',
    words: ['rsvp', 'coming', 'attend', 'headcount', 'register', 'sign up'],
  },
};

/**
 * Where the picture of each kind of section lives. `npm run thumbnails` shoots
 * them from /styleguide/sections/ into public/section-thumbnails/, and the site
 * serves them on the Studio's own origin. A synced section has no picture of its
 * own (it shows whatever was saved), so it gets its icon instead.
 */
export function sectionThumbnailPath(type: string): string | undefined {
  return type === 'syncedSection' ? undefined : `/section-thumbnails/${type}.webp`;
}

/** "Opening banner (big page opener)" -> name and use-for, for a type not in the catalog. */
export function splitTitle(title: string): { name: string; useFor: string } {
  const m = /^(.*?)\s*\(([^)]*)\)\s*$/.exec(title.trim());
  if (!m) return { name: title.trim(), useFor: '' };
  const useFor = m[2].charAt(0).toUpperCase() + m[2].slice(1);
  return { name: m[1], useFor: /[.!?]$/.test(useFor) ? useFor : `${useFor}.` };
}

/** The card's words for one type: the catalog's, or ones made from its schema title. */
export function describeSection(type: string, schemaTitle?: string): SectionInfo {
  const known = SECTION_CATALOG[type];
  if (known) return known;
  if (schemaTitle) return splitTitle(schemaTitle);
  const words = type.replace(/Section$/, '').replace(/([a-z0-9])([A-Z])/g, '$1 $2');
  return { name: words.charAt(0).toUpperCase() + words.slice(1).toLowerCase(), useFor: '' };
}

// -----------------------------------------------------------------------------
// Search in plain words
// -----------------------------------------------------------------------------

/**
 * Words people type, and what they mean here. Each key also finds its values,
 * so "money" finds anything that mentions giving. Kept small and plain: the
 * catalog's own `words` do most of the work.
 */
export const SYNONYMS: Record<string, string[]> = {
  money: ['give', 'giving', 'donate', 'offering', 'tithe', 'fund'],
  donation: ['give', 'giving', 'donate'],
  tithe: ['give', 'giving'],
  map: ['directions', 'address', 'location', 'where'],
  directions: ['map', 'address', 'where'],
  address: ['map', 'directions', 'contact'],
  where: ['map', 'directions', 'address'],
  find: ['map', 'directions', 'find your place'],
  times: ['service times', 'schedule', 'when', 'hours'],
  time: ['service times', 'schedule', 'when'],
  when: ['times', 'schedule', 'date'],
  hours: ['times', 'schedule'],
  picture: ['photo', 'image', 'gallery'],
  pic: ['photo', 'image'],
  photo: ['picture', 'image', 'gallery'],
  image: ['photo', 'picture'],
  video: ['watch', 'youtube', 'stream', 'sermon'],
  youtube: ['video', 'watch', 'stream'],
  sermon: ['message', 'preaching', 'watch'],
  message: ['sermon', 'watch'],
  preach: ['sermon', 'message'],
  question: ['faq', 'answers', 'questions'],
  faq: ['questions', 'answers'],
  signup: ['form', 'register', 'newsletter', 'rsvp'],
  register: ['form', 'rsvp', 'sign up'],
  email: ['newsletter', 'contact', 'form'],
  phone: ['contact', 'call'],
  call: ['contact', 'phone'],
  staff: ['people', 'team', 'leaders'],
  pastor: ['people', 'letter', 'staff'],
  team: ['people', 'staff'],
  event: ['events', 'calendar', 'dates'],
  calendar: ['events', 'dates', 'subscribe'],
  announcement: ['notice', 'alert'],
  news: ['posts', 'notes', 'blog'],
  blog: ['news', 'posts'],
  bible: ['verse', 'scripture'],
  verse: ['bible', 'scripture', 'quote'],
  kids: ['children', 'find your place', 'tabs'],
  children: ['kids', 'find your place'],
  welcome: ['opening banner', 'letter', 'hero'],
  header: ['opening banner', 'hero'],
  button: ['buttons', 'links', 'invitation'],
  link: ['buttons', 'links'],
  christmas: ['candlelight', 'countdown', 'schedule'],
  easter: ['countdown', 'schedule'],
};

export interface SearchEntry {
  type: string;
  name: string;
  useFor: string;
  words?: string[];
  /** The group's title ("Media"), searched too. */
  group?: string;
}

const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/[’'"“”]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/** "photos" -> "photo", "directions" stays findable from "direction". */
const stem = (w: string) =>
  w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w;

function termsFor(word: string): string[] {
  const out = new Set([word, stem(word)]);
  for (const key of [word, stem(word)]) {
    for (const syn of SYNONYMS[key] ?? []) out.add(normalize(syn));
  }
  return [...out];
}

/** How well one entry matches one typed word: 0 is no match. */
function scoreWord(entry: SearchEntry, word: string): number {
  const name = normalize(entry.name);
  const nameWords = name.split(' ').map(stem);
  const extra = (entry.words ?? []).map(normalize);
  const use = normalize(entry.useFor);
  const group = normalize(entry.group ?? '');
  let best = 0;
  termsFor(word).forEach((term, i) => {
    // The typed word itself counts more than one of its synonyms.
    const weight = i < 2 ? 1 : 0.6;
    const t = stem(term);
    let s = 0;
    if (name === term) s = 10;
    else if (nameWords.includes(t) || name.startsWith(term)) s = 8;
    else if (name.includes(term)) s = 6;
    else if (extra.some((w) => w === term || stem(w) === t)) s = 5;
    else if (extra.some((w) => w.includes(term))) s = 4;
    else if (use.split(' ').map(stem).includes(t)) s = 3;
    else if (group.includes(term)) s = 2;
    best = Math.max(best, s * weight);
  });
  return best;
}

/**
 * Plain-words search. Every typed word must match something (so "photo
 * gallery" narrows), and the results come best match first. An empty query
 * returns the entries as they were.
 */
export function searchSections<T extends SearchEntry>(query: string, entries: T[]): T[] {
  const words = normalize(query).split(' ').filter(Boolean);
  if (words.length === 0) return entries;
  const scored: { entry: T; score: number; order: number }[] = [];
  entries.forEach((entry, order) => {
    let total = 0;
    for (const word of words) {
      const s = scoreWord(entry, word);
      if (s === 0) return;
      total += s;
    }
    scored.push({ entry, score: total, order });
  });
  return scored.sort((a, b) => b.score - a.score || a.order - b.order).map((s) => s.entry);
}

// -----------------------------------------------------------------------------
// Suggested for this page
// -----------------------------------------------------------------------------

export interface PageContext {
  /** The document type: "page", "homePage", "contactPage". */
  docType?: string;
  /** The page's address: "plan-your-visit". */
  slug?: string;
  /** The page's name: "Plan your visit". */
  title?: string;
  /** The types already on the page, in order. */
  present: string[];
  /** The types this list can hold. */
  allowed: string[];
}

export interface Suggestion {
  type: string;
  /** Why it is suggested, in a few words: "For a visit page". */
  why: string;
}

/** Sections a page only needs once. A page that has one is not offered another. */
const ONCE = new Set([
  'heroSection',
  'serviceTimesSection',
  'mapSection',
  'givingSection',
  'contactFormSection',
  'privacyPolicySection',
  'plannerSection',
  'walkSection',
  // scaffold: porch-pages
  'prayerNoteSection',
  'contactPorchSection',
  'sundaySpineSection',
  'givingLedgerSection',
  'watchCinemaSection',
  'stonePathSection',
  'leaderLetterSection',
  'careChooserSection',
  'noticeboardSection',
  'bulletinFoldSection',
  'yearsBandSection',
  'gospelColumnSection',
  'stageTabsSection',
  'sermonShelfSection',
  'notesLedgerSection',
  'christmasCardsSection',
  'wideningHeroSection',
  'inviteMakerSection',
  'inviteWelcomeSection',
  // scaffold:end
  'sermonArchiveSection',
  'journalPostsSection',
  'calendarSubscribeSection',
  'ctaBandSection',
  'beliefsSection',
  'podcastSection',
  'livestreamSection',
  'bulletinSection',
]);

interface PageRule {
  /** Matched against the slug, the title and the document type. */
  match: RegExp;
  why: string;
  types: string[];
}

/** What a page of each kind usually holds, most useful first. */
export const PAGE_RULES: PageRule[] = [
  {
    match: /home/,
    why: 'For the home page',
    types: [
      'serviceTimesSection',
      'watchSection',
      'eventsSection',
      'letterSection',
      'ctaBandSection',
    ],
  },
  {
    match: /visit|new|first|plan|expect|welcome/,
    why: 'For a visit page',
    types: [
      'serviceTimesSection',
      'mapSection',
      'walkSection',
      'sundaySpineSection', // scaffold: porch-pages
      'plannerSection',
      'visitAnswersSection', // scaffold: porch-pages
      'childrenTimesSection', // scaffold: porch-pages
      'travelTimeSection', // scaffold: porch-pages
      'accordionSection',
      'contactCardSection',
    ],
  },
  // scaffold: porch-pages
  {
    match: /invit|friend|neighbou?r|^come$/,
    why: 'For an invitation page',
    types: ['inviteMakerSection', 'inviteWelcomeSection'],
  },
  // scaffold:end
  {
    match: /give|giving|donat|tithe|offering/,
    why: 'For a giving page',
    types: [
      'givingSection',
      'givingLedgerSection', // scaffold: porch-pages
      'progressSection',
      'scriptureSection',
      'accordionSection',
    ],
  },
  {
    match: /event|calendar|vbs|christmas|easter|advent|camp|retreat/,
    why: 'For an event page',
    types: [
      'noticeboardSection', // scaffold: porch-pages
      'christmasCardsSection', // scaffold: porch-pages
      'eventDetailsSection',
      'scheduleSection',
      'countdownSection',
      'eventsSection',
      'rsvpSection',
      'calendarSubscribeSection',
    ],
  },
  {
    match: /about|history|story|believe|belief|faith|staff|leader|who/,
    why: 'For an about page',
    types: [
      'leaderLetterSection', // scaffold: porch-pages
      'yearsBandSection', // scaffold: porch-pages
      'gospelColumnSection', // scaffold: porch-pages
      'textShowcaseSection', // scaffold: porch-pages
      'photoGrowSection', // scaffold: porch-pages
      'pewNotesSection', // scaffold: porch-pages
      'circleGallerySection', // scaffold: porch-pages
      'beliefsSection',
      'timelineSection',
      'peopleSection',
      'affiliationsSection',
      'quoteSection',
    ],
  },
  {
    match: /sermon|watch|media|listen|podcast|live|stream/,
    why: 'For a sermons page',
    types: [
      'watchCinemaSection', // scaffold: porch-pages
      'sermonShelfSection', // scaffold: porch-pages
      'latestSermonSection',
      'sermonSeriesSection',
      'livestreamSection',
      'podcastSection',
      'sermonArchiveSection',
    ],
  },
  {
    match: /contact|reach|connect/,
    why: 'For a contact page',
    types: [
      'contactPorchSection', // scaffold: porch-pages
      'contactFormSection',
      'contactCardSection',
      'mapSection',
      'formSection',
    ],
  },
  {
    match: /kid|child|youth|student|teen|nursery|ministr|group|class|women|men|senior/,
    why: 'For a ministry page',
    types: [
      'stageTabsSection', // scaffold: porch-pages
      'stackedCardsSection', // scaffold: porch-pages
      'photoCardsSection',
      'scheduleSection',
      'tabsSection',
      'accordionSection',
      'formSection',
    ],
  },
  {
    match: /pray/,
    why: 'For a prayer page',
    types: [
      'prayerNoteSection', // scaffold: porch-pages
      'formSection',
      'scriptureSection',
      'quoteSection',
    ],
  },
  // scaffold: porch-pages
  {
    match: /next step|steps|baptis|member|grow|belong/,
    why: 'For a next steps page',
    types: ['stonePathSection', 'stepsRailSection', 'ctaBandSection'],
  },
  {
    match: /care|hospital|funeral|wedding|need the pastor/,
    why: 'For a pastoral care page',
    types: ['careChooserSection', 'contactCardSection', 'buttonRowSection'],
  },
  {
    match: /bulletin|order of service/,
    why: 'For a bulletin page',
    types: ['bulletinFoldSection', 'bulletinSection'],
  },
  // scaffold:end
  {
    match: /news|journal|notes|blog/,
    why: 'For a news page',
    types: [
      'notesLedgerSection', // scaffold: porch-pages
      'journalPostsSection',
      'newsletterSection',
      'dynamicListSection',
    ],
  },
];

/**
 * Up to `limit` sections that fit this page: first what its kind of page
 * usually holds, then an opening banner if it has none at the top and an
 * invitation band if it has no closing line. Only types this list can hold,
 * and never a second copy of a once-a-page section.
 */
export function suggestSections(page: PageContext, limit = 6): Suggestion[] {
  const allowed = new Set(page.allowed);
  const present = new Set(page.present);
  const out: Suggestion[] = [];
  const seen = new Set<string>();
  const add = (type: string, why: string) => {
    if (seen.has(type) || !allowed.has(type)) return;
    if (ONCE.has(type) && present.has(type)) return;
    seen.add(type);
    out.push({ type, why });
  };

  const haystack = normalize(
    [page.slug ?? '', page.title ?? '', (page.docType ?? '').replace(/Page$/, '')].join(' '),
  );
  for (const rule of PAGE_RULES) {
    if (rule.match.test(haystack)) for (const t of rule.types) add(t, rule.why);
  }
  if (page.present[0] !== 'heroSection' && !present.has('heroSection')) {
    add('heroSection', 'Every page opens with one');
  }
  if (!present.has('ctaBandSection')) add('ctaBandSection', 'A closing invitation');
  // A page with nothing yet: the plain building blocks.
  if (page.present.length === 0) {
    for (const t of ['richTextSection', 'imageTextSection', 'photoCardsSection']) {
      add(t, 'A good place to start');
    }
  }
  return out.slice(0, limit);
}

// -----------------------------------------------------------------------------
// Where a new section goes
// -----------------------------------------------------------------------------

export type ReferenceItem = { _key: string } | number;

export interface InsertTarget {
  position: 'before' | 'after';
  referenceItem: ReferenceItem;
}

/**
 * Slot 0 is the top of the list, slot N (the number of sections) the end; slot
 * i sits just above section i. The answer is what Sanity's own insert event
 * takes (ArrayOfObjectsInputProps.onInsert), keyed to a section rather than an
 * index, so it still lands in the right place if someone else edits the list
 * while the dialog is open. An empty list (or one whose sections have no
 * keys) appends, which is what Sanity's own "Add item" does.
 */
export function insertTarget(keys: (string | undefined)[], slot: number): InsertTarget {
  const n = keys.length;
  const at = Math.max(0, Math.min(Math.trunc(Number.isFinite(slot) ? slot : n), n));
  if (n === 0) return { position: 'after', referenceItem: -1 };
  if (at < n) {
    const key = keys[at];
    return { position: 'before', referenceItem: key ? { _key: key } : at };
  }
  const last = keys[n - 1];
  return { position: 'after', referenceItem: last ? { _key: last } : -1 };
}

/** The same place in words, for the dialog's header. `names` are the sections' names in order. */
export function slotLabel(names: string[], slot: number): string {
  const n = names.length;
  if (n === 0) return 'It will be the first section on this page.';
  const at = Math.max(0, Math.min(slot, n));
  if (at === 0) return `It goes at the top, above ${quote(names[0])}.`;
  if (at === n) return `It goes at the end, after ${quote(names[n - 1])}.`;
  return `It goes between ${quote(names[at - 1])} and ${quote(names[at])}.`;
}

const quote = (s: string) => `“${s.length > 40 ? `${s.slice(0, 38).trimEnd()}...` : s}”`;

// -----------------------------------------------------------------------------
// A section's own heading, for the card rows
// -----------------------------------------------------------------------------

const HEADING_KEYS = [
  'heading',
  'title',
  'headline',
  'eyebrow',
  'label',
  'quote',
  'caption',
  'text',
];

/** Plain text from a string or a Portable Text array. */
function plain(value: unknown): string {
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) {
    return value
      .map((block) => {
        if (
          block &&
          typeof block === 'object' &&
          Array.isArray((block as { children?: unknown }).children)
        ) {
          return ((block as { children: { text?: unknown }[] }).children ?? [])
            .map((c) => (typeof c?.text === 'string' ? c.text : ''))
            .join('');
        }
        return '';
      })
      .join(' ');
  }
  return '';
}

/**
 * The words a section opens with: its heading, else its title, eyebrow and
 * so on. Accent markers (`*word*`, `_word_`) are dropped. Empty when the
 * section has no words yet.
 */
export function sectionHeadline(value: unknown, max = 80): string {
  if (!value || typeof value !== 'object') return '';
  const rec = value as Record<string, unknown>;
  for (const key of HEADING_KEYS) {
    const text = plain(rec[key]).replace(/[*_~]/g, '').replace(/\s+/g, ' ').trim();
    if (text) return text.length > max ? `${text.slice(0, max - 3).trimEnd()}...` : text;
  }
  return '';
}

// -----------------------------------------------------------------------------
// Row position, move buttons, and a problem named by its field (2026-12-12)
// -----------------------------------------------------------------------------

export interface RowPosition {
  /** Zero-based place in the list right now, or -1 when the key is not in it. */
  index: number;
  /** How many sections the list holds right now. */
  count: number;
}

/**
 * Where a row is, read from the list's live keys rather than the index Sanity
 * last handed the row. After a remove or a drag a row can keep drawing with its
 * old index for a moment ("section 4 of 3"), so the card asks the current list.
 */
export function rowPosition(
  keys: ReadonlyArray<string | undefined>,
  key: string,
  fallbackIndex = 0,
): RowPosition {
  const index = keys.indexOf(key);
  return { index: index < 0 ? fallbackIndex : index, count: keys.length };
}

export interface MoveState {
  canMoveUp: boolean;
  canMoveDown: boolean;
}

/** The first row cannot go up and the last cannot go down. */
export function moveState(index: number, count: number): MoveState {
  return { canMoveUp: index > 0 && index < count, canMoveDown: index >= 0 && index < count - 1 };
}

/** What Sanity's array `onItemMove` takes, or null when the row cannot go that way. */
export function moveEvent(
  index: number,
  count: number,
  direction: 'up' | 'down',
): { fromIndex: number; toIndex: number } | null {
  const s = moveState(index, count);
  if (direction === 'up') return s.canMoveUp ? { fromIndex: index, toIndex: index - 1 } : null;
  return s.canMoveDown ? { fromIndex: index, toIndex: index + 1 } : null;
}

/** `goalAmount` or `goal_amount` as "Goal amount". */
export function humanizeFieldName(name: string): string {
  const words = name
    .replace(/[_-]+/g, ' ')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .trim()
    .toLowerCase();
  return words ? words.charAt(0).toUpperCase() + words.slice(1) : '';
}

/** The slice of a Sanity schema type that field-title lookup reads. */
export interface FieldTypeLike {
  title?: string;
  fields?: { name: string; type: FieldTypeLike }[];
  of?: FieldTypeLike[];
}

/**
 * The title of the field a validation path ends at, walking the section's
 * schema from the path inside the section (`['goalAmount']`, or
 * `['cards', { _key }, 'title']`). Falls back to the humanized last field name
 * when the schema walk runs out; empty when the path names no field at all
 * (a warning about the whole section).
 */
export function fieldTitleForPath(type: FieldTypeLike | undefined, path: unknown[]): string {
  let current = type;
  let title = '';
  let lastName = '';
  for (const seg of path) {
    if (typeof seg === 'string') {
      lastName = seg;
      const field = current?.fields?.find((f) => f.name === seg);
      current = field?.type;
      title = field?.type?.title ?? '';
    } else if (current?.of && current.of.length === 1) {
      current = current.of[0];
    } else if (current?.of) {
      current = undefined;
    }
  }
  if (!lastName) return '';
  return title || humanizeFieldName(lastName);
}

/**
 * A row's problem in words. Sanity's bare "Required" says nothing on a card
 * that holds nine fields, so it becomes "Goal amount is missing"; every other
 * message is already a sentence and passes through.
 */
export function problemMessage(message: string, fieldTitle: string): string {
  const bare = message.trim().replace(/\.$/, '');
  if (fieldTitle && /^required$/i.test(bare)) return `${fieldTitle} is missing`;
  return message;
}
