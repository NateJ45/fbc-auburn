// Foundation, edit with care
// =============================================================================
// Sanity Studio configuration - loaded by the EMBEDDED /studio
// =============================================================================
// The studio lives in the SAME package as the site (folded in from the old
// nested studio/ package on 2026-08-28). One node_modules, one copy of every
// module, which is what keeps the styled-components / @sanity/ui theme context
// intact: a nested studio package gives two module instances of
// styled-components, so the ThemeProvider mounted by one is invisible to
// useTheme in the other and the desk dies on its first custom-component render
// (styled-components error #18, then "Cannot read properties of undefined
// (reading 'v2')") while the login screen renders fine. That was presacademy's
// 2026-08-26 production outage; see PORTS.md card 10.
//
// @sanity/astro mounts this config at /studio (see astro.config.mjs); the
// sanity CLI (sanity.cli.ts) uses it for typegen and dataset commands.
//
// FOR A NEW PROJECT: set PUBLIC_SANITY_PROJECT_ID in .env (and
// SANITY_STUDIO_PROJECT_ID if you also drive the CLI), change `name` below
// (the title comes from brand.config.json), and add your deployed origin to the project's CORS allow list
// (`npx sanity cors add https://your-site.workers.dev --credentials`).

import { defineConfig } from 'sanity';
import { defineLocaleResourceBundle } from 'sanity/i18n';
import { structureTool } from 'sanity/structure';
import { presentationTool } from 'sanity/presentation';
import { visionTool } from '@sanity/vision';
import { media } from 'sanity-plugin-media';
import { unsplashImageAsset } from 'sanity-plugin-asset-source-unsplash';
import { schemaTypes } from './src/sanity/schemaTypes';
import { PAGE_TEMPLATES, templateMenuTitle } from './src/sanity/pageTemplates';
import { deskStructure } from './src/sanity/structure';
import { resolve } from './src/sanity/resolve';
import { PreviewNavigator } from './src/sanity/components/PreviewNavigator';
import { PreviewToolbar } from './src/sanity/preview/PreviewToolbar';
import { envVal } from './src/sanity/urls';
import { StudioIcon } from './src/sanity/components/StudioIdentity';
import type { RootTheme, ThemeFont } from '@sanity/ui/theme';
import { buildChromeTheme, buildStudioTheme, seedLightScheme } from './src/sanity/studioTheme';
import { studioLook, withEditorTypography } from './src/sanity/components/StudioLook';
import { auburnShell, makeShellNavbar } from './src/sanity/shell/AuburnShell';
// The Studio's edges: sign-in line, wording, navbar wordmark (card 120).
import { studioWording } from './src/sanity/studioWording';
import { studioEdges } from './src/sanity/studioEdges.config';
// The site's own font files for the Studio (rewritten by apply-brand; card 116).
import './src/sanity/studioFonts.css';
import brand from './brand/brand.config.json';
import { CharacterCountInput } from './src/sanity/components/CharacterCountInput';
import { documentBadges } from './src/sanity/components/documentBadges';
import { shareDraftLinkAction } from './src/sanity/components/shareDraftLink';
import { qrCodeAction } from './src/sanity/actions/qrCode';
import { auburnCalendar } from './src/sanity/calendar';
import { auburnAccounts } from './src/sanity/accounts';
import { EVENT_ON_DAY_TEMPLATE } from './src/lib/studio-calendar';
import { readyToPublish } from './src/sanity/ready';
import { PUBLISH_PANEL_NAME } from './src/sanity/kit/PublishPanel';
import { auburnEditorLayout } from './src/sanity/editor';
import { auburnSectionList } from './src/sanity/components/sectionPicker';
import { auburnDeskFocus } from './src/sanity/desk/deskFocus';
import {
  isMoveToTrash,
  withPublishStatus,
  withoutShortcut,
  withUndoUnpublish,
} from './src/sanity/editor/actionWrappers';
import { makeAuburnMoveToTrash } from './src/sanity/editor/trashAction';
import { makeTakeOffAction } from './src/sanity/editor/takeOffAction';
import { withReadyNote } from './src/sanity/ready/ReadyPanel';
import { archivePageActionWithPublish } from './src/sanity/editor/archiveAction';
import { duplicatePageAction, PAGE_OPS_TYPES } from './src/sanity/components/pageActions';
import { withSlugRedirect } from './src/sanity/components/slugRedirect';
import { sectionEditor, withSectionEditor } from './src/sanity/sectionEditor';
import { SaveSectionPresetAction } from './src/sanity/actions/saveSectionPreset';
import { CheckPageAction } from './src/sanity/actions/checkPage';
import { UndoAction, RedoAction, undoRedoShortcuts } from './src/sanity/components/UndoRedo';
import { PAGE_BUILDER_TYPES } from './src/sanity/pageBuilderConfig';
import { ncsStudioKit } from './src/sanity/kit';
// Writing suggestions under chosen fields (PORTS.md card 123).
import { ncsWritingHelp } from './src/sanity/ai';
import { kitConfig } from './src/sanity/kit.config';
import { ncsWorkflowTools } from './src/sanity/workflow';
import { ncsMailTools } from './src/sanity/mail';
import { ncsPeopleTool } from './src/sanity/people';
import { auburnSundayBoard } from './src/sanity/sunday';
import { ncsRequests } from './src/sanity/requests';
import { auburnInbox } from './src/sanity/inbox';
import { auburnRota } from './src/sanity/rota';
import { brandIcons, typeIcon, withBrandPreviews } from './src/sanity/brandIcons';
import { OWN_NEWSLETTER } from './src/sanity/ownNewsletter';
// The church's large drawings (PORTS.md card 249).
import { setLargeArt } from './src/lib/studio-large-art';
import { STUDIO_ART } from './src/sanity/studioArt';

// =============================================================================
// Studio theme
// =============================================================================
// The theme is built in src/sanity/studioTheme.ts from brand.config.json
// (PORTS.md cards 110 and 116): a warm paper, the brand accent, re-hued greys,
// the brand's fonts and radius, in BOTH schemes so the Appearance menu works.
// Light is the default for new editors (seedLightScheme). The navbar's navy
// chrome and the Portable Text typography are StudioLook.tsx.
//
// The families have to go INTO buildTheme({ font }): it bakes the CSS at build
// time, and a post-hoc `theme.fonts.family` patch is ignored. The font files
// themselves load from src/sanity/studioFonts.css, imported above.
// =============================================================================
// These two lines are REWRITTEN by `npm run apply-brand` from
// brand/brand.config.json (studio.fonts.display / studio.fonts.body). Keep them
// as single-quoted one-line string literals or the rewrite will not match.
const DISPLAY_STACK = '"Young Serif", Georgia, "Times New Roman", serif';
const BODY_STACK = '"Familjen Grotesk Variable", system-ui, -apple-system, sans-serif';
const STUDIO_FONTS = { display: DISPLAY_STACK, body: BODY_STACK };

// Larger reading size (2026-10-24): the church's editors found the stock 13px
// list rows and their icons hard to read. Every text and label step (and the
// icon size Sanity pairs with it) grows by STUDIO_TEXT_SCALE; headings and code
// keep their sizes. The navbar has its own theme (StudioLook.tsx) and is left
// alone. Set the scale to 1 to go back to Sanity's sizes.
const STUDIO_TEXT_SCALE = 1.2;

function withLargerText(theme: RootTheme, scale: number): RootTheme {
  if (scale === 1) return theme;
  const grow = (font: ThemeFont): ThemeFont => ({
    ...font,
    sizes: font.sizes.map((s) => ({
      ...s,
      fontSize: Math.round(s.fontSize * scale),
      lineHeight: Math.round(s.lineHeight * scale),
      iconSize: Math.round(s.iconSize * scale),
      ascenderHeight: Math.round(s.ascenderHeight * scale),
      descenderHeight: Math.round(s.descenderHeight * scale),
    })),
  });
  const fonts = { ...theme.fonts, text: grow(theme.fonts.text), label: grow(theme.fonts.label) };
  return {
    ...theme,
    fonts,
    ...(theme.v2 ? { v2: { ...theme.v2, font: fonts } } : null),
  };
}

const studioTheme = withLargerText(buildStudioTheme(STUDIO_FONTS), STUDIO_TEXT_SCALE);
seedLightScheme();
// Auburn's Studio is light only (2026-12-13). Its shell has no Appearance menu, so a browser that
// once stored "dark" or "System" (a phone in dark mode) opened dark, with brand text on a dark
// ground, and had no way back. Light is written before every mount, after the shared seed above.
try {
  if (typeof window !== 'undefined')
    window.localStorage.setItem('sanityStudio:ui:colorScheme', 'light');
} catch {
  // Storage blocked: Sanity's own default (follow the device) applies.
}

// The Studio tab's title and icons come from the site's own /studio page
// (src/pages/studio/index.astro, card 118), so no runtime swap is needed.
const wording = studioWording(brand.name, studioEdges);

// One drawn object at the top of Home, the empty lists, the welcome and the finished screens.
setLargeArt(STUDIO_ART);

// Live preview on a phone shows one panel at a time, picked from a tab row Sanity labels
// "Presentation / Navigator / Structure". Plain names for Auburn (2026-12-13, Nathan's call).
const previewTabNames = defineLocaleResourceBundle({
  locale: 'en-US',
  namespace: 'presentation',
  resources: {
    'narrow-tabs.preview-tab.label': 'Page',
    'narrow-tabs.navigator-tab.label': 'Nav',
    'narrow-tabs.content-tab.label': 'Edit',
  },
});

// Dev detection must FAIL CLOSED. An earlier version elsewhere in the family
// also treated `process.env.NODE_ENV !== 'production'` as dev, but the
// Astro/Vite client bundle injects `globalThis.process ??= {}`, so `process`
// exists with an empty env and NODE_ENV is undefined, which made that true in
// PRODUCTION and shipped the Vision tool to editors.
const IS_DEV =
  (import.meta as { env?: { DEV?: boolean } }).env?.DEV === true ||
  (typeof process !== 'undefined' && process.env?.NODE_ENV === 'development');

export default defineConfig({
  name: 'fbc-auburn',
  // The site's own name and mark (PORTS.md card 110). Both come from the brand,
  // so a reskin renames the Studio too: `title` is brand.config.json `name`,
  // the icon is public/favicon.svg. (The old `studio.components.logo` is
  // deprecated and was never drawn; the login screen showed "My Studio".)
  title: brand.name,
  icon: StudioIcon,
  // Sign in with a session TOKEN, not Sanity's default (a cookie where the
  // browser allows one). The kit's Worker routes (/api/studio/*) check a Bearer
  // token; a cookie session sends none and every route answers 401 (card 129).
  // Each editor signs in once more after a site takes this line.
  auth: { loginMethod: 'token' },
  // The line under the name on the sign-in card (card 120).
  subtitle: wording.subtitle,
  // The site's words on Sanity's screens: signed-out notice, user menu.
  i18n: { bundles: [...wording.bundles, previewTabNames] },
  // The wordmark beside the icon. At the ROOT on purpose: the root's middleware
  // sits innermost, right around Sanity's bar (see StudioLook.tsx).
  // Wide screens: the light top bar beside the rail (src/sanity/shell/, 2026-12-12);
  // a phone keeps the brick bar and wordmark (StudioWordmarkNavbar).
  studio: { components: { navbar: makeShellNavbar(studioTheme) } },

  // Content Releases and Scheduled Drafts are paid Sanity features: on the free plan they only
  // show an "Upgrade to unlock" screen. This site has no scheduled publishing (card 247): an editor
  // leaves a draft and presses Publish on the day; a notice or popup waits with its "Show from" date.
  releases: { enabled: false },
  scheduledDrafts: { enabled: false },
  // Tasks is a paid feature too (the tick in the bar and the phone menu's "Tasks" row): on the free
  // plan it only leads to an upgrade screen (2026-12-14). Comments are switched off below for the
  // same reason.
  tasks: { enabled: false },

  projectId:
    envVal('SANITY_STUDIO_PROJECT_ID', 'PUBLIC_SANITY_PROJECT_ID') || 'placeholder-project-id',
  dataset: envVal('SANITY_STUDIO_DATASET', 'PUBLIC_SANITY_DATASET') || 'production',

  theme: studioTheme,

  // Global form customization. Registering the character-count input once here
  // applies it to every capped text field across all schemas. The component
  // falls through to the default input for anything that isn't a string/text
  // field with a max length, so it's safe as a global wrapper.
  form: {
    components: {
      input: CharacterCountInput,
    },
  },

  plugins: [
    structureTool({
      structure: deskStructure,
    }),
    // Two-column editor on wide panes for sermons, posts, events, notices and pages: the
    // writing left, setting cards right (src/sanity/editor/, docs/agent/studio-editor-layout.md).
    // Listed BEFORE the Presentation tool on purpose (2026-12-12, E1): an earlier plugin's form
    // input is the outer one, so the focus bar draws first and Presentation's notice row ("Give
    // this page a web address...") sits under it instead of above it.
    auburnEditorLayout(),
    // Click-to-edit live preview against the Studio-only /preview/* routes
    // (never the real public pages: see src/sanity/resolve.ts and the site's
    // src/pages/preview/). previewMode only sets `enable`, because `disable` is
    // a documented no-op in this Sanity version, so exiting preview is a plain
    // link to /api/draft-mode/disable (see PreviewLayout.astro). The relative
    // URLs assume the EMBEDDED /studio, i.e. same origin as the site.
    //
    // REQUIRES the SANITY_TOKEN runtime secret. Without it the preview routes
    // fail closed and this tool shows an error page rather than draft content;
    // see .dev.vars.example and docs/agent/deployment.md.
    presentationTool({
      resolve,
      previewUrl: {
        initial: '/preview',
        previewMode: { enable: '/api/draft-mode/enable/' },
      },
      // The Squarespace-style page list beside the preview: click a page, the
      // preview jumps there and the edit panel follows. Its "This page" tab is the
      // open page's outline (the Studio editing plan, phase 3), so it is a little
      // wider than a plain list. The toolbar above the preview is Auburn's own:
      // page switcher, Desktop / Phone, Edit mode, Open on the website
      // (src/sanity/preview/, docs/agent/studio-editing-plan.md).
      components: {
        unstable_navigator: {
          component: PreviewNavigator,
          minWidth: 240,
          maxWidth: 340,
        },
        unstable_header: { component: PreviewToolbar },
      },
    }),
    // Unsplash plugin - adds an "Unsplash" tab to every image picker. The
    // package's correct registration is via the plugins array (not
    // form.image.assetSources). Version is part of the matched Sanity set
    // (.claude/rules/dependencies.md rule 8, PORTS.md card 103).
    unsplashImageAsset(),
    // Media browser - a top-level "Media" icon in the Studio sidebar for
    // browsing every uploaded image at once with tag + filter + bulk-edit.
    media(),
    // Vision (GROQ query runner) is a developer tool, not an editor tool.
    // Gate it to local dev so it doesn't clutter the deployed Studio.
    ...(IS_DEV ? [visionTool()] : []),
    // Ctrl+Z / Ctrl+Shift+Z (Cmd on a Mac) for everything that is not typing:
    // sections added, dragged or removed, photos cleared, options changed
    // (PORTS.md card 27). The buttons are the two document actions below; this
    // plugin only adds the keyboard layer, and it stays out of text boxes so
    // their own undo keeps working. See src/sanity/components/UndoRedo.tsx.
    undoRedoShortcuts(),
    // Navy chrome for the top bar (StudioLook.tsx, PORTS.md card 116).
    studioLook(STUDIO_FONTS),
    // Share a preview, Messages, the previewShare type (PORTS.md card 117).
    // Before the kit, so the kit's tool order and staff view place "messages".
    // shareTypes: the types whose own page /preview renders.
    ncsWorkflowTools({
      shareTypes: [
        'homePage',
        'aboutPage', // scaffold: about
        'faqPage', // scaffold: faq
        'contactPage',
        'journalPage', // scaffold: journal
        'privacyPage',
        'page',
      ],
    }),
    // "Suggest" buttons under the Google description, photo descriptions and
    // summaries (sermon summary, journal excerpt), and "Improve this paragraph"
    // in rich text (card 123). They appear only once the Worker has
    // ANTHROPIC_API_KEY; nothing is written until the editor presses "Use this".
    ncsWritingHelp(),
    // The Studio kit (src/sanity/kit/, settings in src/sanity/kit.config.ts):
    // Home, Site Guide and Checkup tools, plain tool names, the staff view,
    // Trash instead of Delete, the note after Publish and the first-run tour.
    // KEEP IT LAST: its tools reducer has to see every other plugin's tools.
    // See docs/agent/studio-kit.md.
    // Newsletter send buttons and the RSVPs tool (the email backbone, card 127).
    // Before the kit, so the kit's tool order and staff view place "rsvps".
    ncsMailTools(),
    // "This Sunday" (2026-12-12, src/sanity/sunday/, docs/agent/sunday-board.md): the coming
    // Sunday as a checklist. Before the kit, so it can place 'sunday' in its tool order.
    auburnSundayBoard(),
    // Requests: to-dos on a page and "Ask to publish" for Helpers (src/sanity/requests/,
    // 2026-12-12). Before the kit, so its tool order and staff view place "requests".
    ncsRequests(kitConfig),
    // The Inbox and Contacts (src/sanity/inbox/, 2026-12-13). AFTER the workflow, mail and
    // requests plugins (it turns Messages, RSVPs and Requests into doorways into the Inbox) and
    // BEFORE the kit, so the kit's tool order and staff view place "inbox" and "contacts".
    auburnInbox(),
    // "Rota": who serves each Sunday (src/sanity/rota/, 2026-12-13, docs/agent/studio-rota.md).
    // Before the kit, so the kit's tool order and staff view place "rota".
    auburnRota(),
    // "Calendar": one month of everything dated (src/sanity/calendar/, 2026-12-12). Before the kit.
    auburnCalendar(),
    // "Church accounts": who holds each service login the website leans on (src/sanity/accounts/, 2026-12-13). Before the kit.
    auburnAccounts(),
    // "Ready to publish" checklist + "N to do" badge (2026-12-12, src/sanity/ready/,
    // docs/agent/studio-ready.md). Before the kit so it sits first, ahead of "Before you publish".
    readyToPublish(),
    // A page's sections as cards, with "+ Add a section here" between them (the Studio
    // editing plan, phase 1: src/sanity/components/sectionPicker/, docs/agent/studio-editing-plan.md).
    auburnSectionList(),
    // Content without thin columns (src/sanity/desk/, docs/agent/studio-shell.md): bare Content
    // and a folder alone move on to the overview or the table, and the root and folder lists
    // hide beside a table on a wide screen.
    auburnDeskFocus(),
    // The wide section editor (src/sanity/sectionEditor/, 2026-12-12): the header with "Section 3
    // of 9", previous and next, "See it on the page", and the tab bar with problem counts.
    sectionEditor(),
    ncsStudioKit(kitConfig),
    // People: invite a Helper or an Administrator (src/sanity/people/, 2026-10-26).
    // AFTER the kit: it adds the tool for administrators only, in either view.
    ncsPeopleTool(kitConfig),
    // Icons by meaning on every tool, and on plugin-registered types (card 119,
    // src/sanity/brandIcons.tsx). After the kit so its tools get icons too; it
    // only swaps icons, so the kit still decides what shows and in what order.
    brandIcons(),
    // Auburn's frame (src/sanity/shell/AuburnShell.tsx, 2026-12-12): the brick rail of
    // grouped links on the left, Crestview's structure in Auburn's colours. Last, so its
    // tool menu sees the kit's final tool list and icons.
    // `kit` swaps Home for Auburn's calm Home (src/sanity/home/AuburnHome.tsx).
    auburnShell({ light: studioTheme, chrome: buildChromeTheme(STUDIO_FONTS), kit: kitConfig }),
  ],

  schema: {
    // Portable Text styles drawn in the site's fonts (StudioLook.tsx, card 116).
    // Every document type gets its icon and a picture in list rows (card 119).
    // The section editor (src/sanity/sectionEditor/): each section's Words / Pictures / Look /
    // More tabs and picture cards, options only (no field changes).
    types: withBrandPreviews(withSectionEditor(withEditorTypography(schemaTypes, STUDIO_FONTS))),
    // Page templates (the authoring kit, PORTS.md card 109): the starting
    // points offered when someone makes a Custom page. The list is the site's
    // own, in src/sanity/pageTemplates.ts, shown as "<group>: <title>" because
    // the menu has no headings (FBC Auburn). `value` is a function so every new
    // page gets fresh _keys. The stock 'page' template stays registered (links
    // and intents that name it keep working); newDocumentOptions below hides it
    // from the menus, where "Blank page" stands in for it.
    templates: (prev) => [
      ...prev,
      // The Calendar tool's "Add an event on this day": a new event starting on the clicked day
      // (src/lib/studio-calendar.ts). Hidden from the + menu below; only the tool uses it.
      {
        id: EVENT_ON_DAY_TEMPLATE,
        title: 'Event on a day',
        schemaType: 'event',
        parameters: [{ name: 'start', type: 'string' }],
        value: (params: { start?: string }) => ({
          start: params.start,
          allDay: false,
          repeats: 'none',
        }),
      },
      ...PAGE_TEMPLATES.map((t) => ({
        id: t.id,
        title: templateMenuTitle(t),
        description: t.description,
        schemaType: 'page',
        icon: typeIcon('page'),
        value: () => ({ pageBuilder: t.sections() }),
      })),
    ],
  },

  // Singleton enforcement: hide these from the global "+" create menu so editors
  // can't make duplicates. Reusable content types stay available.
  document: {
    // Custom at-a-glance status badges (Featured / Needs a photo / Add search text)
    // rendered next to the publish status. Keep Sanity's built-in badges and
    // append ours.
    badges: (prev) => [...prev, ...documentBadges],
    // Comments are a paid Sanity feature: on the free plan they show an upgrade prompt (2026-12-14).
    comments: { enabled: false },
    newDocumentOptions: (prev, { creationContext }) => {
      // Custom pages are made from a page template; the bare stock one is
      // hidden because "Blank page" is the same thing with a clearer name.
      const options = PAGE_TEMPLATES.length
        ? prev.filter((option) => option.templateId !== 'page')
        : prev;
      if (creationContext.type === 'global') {
        // Private pages (card 122) are made from Pages -> Private pages only,
        // where structure.ts gives them their privatePage. id. Made anywhere
        // else they would get an ordinary (public) id.
        return options.filter(
          (option) =>
            !SINGLETON_TYPES.has(option.templateId) &&
            option.templateId !== EVENT_ON_DAY_TEMPLATE &&
            option.templateId !== 'privatePage' &&
            // No newsletter issues unless the site's own newsletter is on (ownNewsletter.ts).
            (OWN_NEWSLETTER || option.templateId !== 'newsletter'),
        );
      }
      return options;
    },
    // "Before you publish" also says how many Ready to publish items are open, so it never
    // contradicts the "N to do" badge (R3, src/sanity/ready/ReadyPanel.tsx).
    inspectors: (prev) =>
      prev.map((inspector) =>
        inspector.name === PUBLISH_PANEL_NAME ? withReadyNote(inspector) : inspector,
      ),
    actions: (prev, { schemaType }) => {
      let base = SINGLETON_TYPES.has(schemaType)
        ? prev.filter(({ action }) => !['unpublish', 'delete', 'duplicate'].includes(action || ''))
        : prev;

      // Pages as first-class objects (PORTS.md card 21). On the `page` type the
      // stock "Duplicate" is replaced: it copies the web address too, so the
      // copy is a second document claiming an address that is already taken.
      // See src/sanity/components/pageActions.tsx.
      if (PAGE_OPS_TYPES.has(schemaType)) {
        base = base.filter(({ action }) => action !== 'duplicate');
      }
      // A duplicate of a private page would get an ordinary, PUBLIC id (card 122).
      if (schemaType === 'privatePage') {
        base = base.filter(({ action }) => action !== 'duplicate');
      }

      // Safe rename (PORTS.md card 21): Publish files an old-address ->
      // new-address redirect first when the address changed. The wrapper is
      // memoized by the action it wraps, so this resolver may run on every
      // render without remounting the publish button.
      //
      // Editor polish (2026-12-12, src/sanity/editor/actionWrappers.tsx): Publish
      // then says "Updating the website..." and "Live on the website" (this
      // replaces the kit's own publish note, switched off in kit.config.ts);
      // Unpublish and the kit's Move to Trash offer an Undo toast. Each wrapper
      // is memoized by the action it wraps, like the redirect one.
      base = base.map((action) => {
        if (action.action === 'publish') return withPublishStatus(withSlugRedirect(action));
        if (action.action === 'unpublish') return withUndoUnpublish(action);
        // The kit's Move to Trash pushes its own toast and leaves the editor on a deleted
        // document: this one gives one toast with Undo and goes back to the list (R7).
        if (isMoveToTrash(action)) return auburnMoveToTrash;
        // A permanent delete one keystroke from "Move to Trash" is a trap (R6).
        if (action.action === 'delete') return withoutShortcut(action);
        return action;
      });
      // Destructive actions go last, in this order: Take off the website, Move to Trash, and the
      // permanent Delete at the very bottom (a divider above it, src/sanity/desk/focus.css.ts).
      const isDelete = (a: { action?: string }) => a.action === 'delete';
      const isTrash = (a: unknown) => a === auburnMoveToTrash;
      const gentle = base.filter((a) => !isDelete(a) && !isTrash(a));
      const trashAndDelete = [...base.filter(isTrash), ...base.filter(isDelete)];

      // "Copy share link" sits in the publish menu of every document that has a
      // page of its own; the action returns null for the rest, so appending it
      // unconditionally is safe. See src/sanity/components/shareDraftLink.tsx.
      // The two page actions return null for every type but `page`.
      //
      // Page-builder helpers (PORTS.md card 24): "Save a section as preset..."
      // keeps one band of this page for reuse, and "Check this page..." reads
      // the draft back for missing photo descriptions, empty sections and odd
      // links. Both are offered only where a page-builder array exists, which
      // is one list in src/sanity/pageBuilderConfig.ts.
      //
      // Undo / Redo (PORTS.md card 27) sit beside them, on the page-builder
      // types for the same reason: a page is where a mis-drag or a wrong
      // background actually costs something, and where "which change do you
      // mean?" has an obvious answer. The keyboard shortcut is registered
      // separately, by the plugin in the plugins array above.
      const pageHelpers = PAGE_BUILDER_TYPES.has(schemaType)
        ? [SaveSectionPresetAction, CheckPageAction, UndoAction, RedoAction]
        : [];

      // The one way to take something off the website and keep it (R1): Sanity's own Unpublish
      // never shows in the Drafts view. Not offered for pages (Archive) or one-of-a-kind pages.
      takeOff ??= makeTakeOffAction(SINGLETON_TYPES);

      return [
        ...gentle,
        duplicatePageAction,
        archivePageActionWithPublish,
        ...pageHelpers,
        shareDraftLinkAction,
        // "QR code" (2026-10-26): every short link and every document with a page of its
        // own; returns null for the rest. src/sanity/actions/qrCode.tsx.
        qrCodeAction,
        takeOff,
        ...trashAndDelete,
      ];
    },
  },
});

/** Built on first use: SINGLETON_TYPES is declared below this config. */
let takeOff: ReturnType<typeof makeTakeOffAction> | undefined;
const auburnMoveToTrash = makeAuburnMoveToTrash(kitConfig.trashTypes, kitConfig.helper.name);

// Singleton document types - one instance each, not duplicable.
const SINGLETON_TYPES = new Set<string>([
  'siteSettings',
  'businessInfo',
  'homePage',
  'aboutPage',
  'processPage',
  'servicesPage',
  'faqPage',
  'contactPage',
  'journalPage',
  'notFoundPage',
  'privacyPage',
  'studioGuide',
  'sermonsPage',
]);
