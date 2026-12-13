// Safe to edit by hand
// =============================================================================
// FBC Auburn's pictures of the Studio for the Site Guide (PORTS.md card 130)
// =============================================================================
// Guides ask for a picture by KEY ({ kind: 'shot', key: 'publish-button' } in
// guides/content.ts); this file says what each key shows here: a real capture of
// the church's own Studio, cropped to the useful part, with the account avatar
// and the greeting name covered, saved as WebP in public/guide-shots/. Marks are
// PERCENT of the cropped picture, measured from the capture's pixels (a recapture
// at another size keeps them). Stones are numbered in order and read in the key
// under the picture. src/lib/guide-shots.test.ts checks the files, the alt text
// and that every mark is inside its picture.
//
// To recapture: sign in to the live Studio, capture at about 1520 wide in the
// light appearance, crop, cover the avatar (top right, and bottom left in the
// editor), then move the marks to match. Docs: docs/agent/studio-kit.md.
// =============================================================================

import type { GuideShotData } from '../../lib/studio-look.ts';

export const GUIDE_SHOTS: Record<string, GuideShotData> = {
  'studio-tabs': {
    src: '/guide-shots/studio-tabs.webp',
    alt: "The top left of the Studio's Home screen. A dark brown menu runs down the left with Home, This Sunday, Quick update, Content, Calendar, Live preview and Media under Edit the website, and Site Guide near the bottom. A Search or jump to box sits at the top, above the greeting and the first two big buttons.",
    width: 760,
    height: 560,
    marks: [
      { kind: 'ring', x: 1.5, y: 52, w: 32, h: 5.4 },
      {
        kind: 'stone',
        x: 34.5,
        y: 54.7,
        label: 'Content: opens the lists of pages, sermons, events and the rest.',
      },
      { kind: 'ring', x: 1.5, y: 67.5, w: 32, h: 5.4 },
      {
        kind: 'stone',
        x: 34.5,
        y: 70.2,
        label: 'Live preview: the real pages with your changes in place.',
      },
      { kind: 'ring', x: 1.5, y: 89.3, w: 32, h: 5.4 },
      {
        kind: 'stone',
        x: 34.5,
        y: 92,
        label: 'Site Guide: step-by-step help, where you are reading now.',
      },
      { kind: 'ring', x: 57, y: 1.4, w: 41.5, h: 6.8 },
      { kind: 'stone', x: 97, y: 11, label: 'Search or jump to: finds anything by name.' },
    ],
  },
  'home-tiles': {
    src: '/guide-shots/home-tiles.webp',
    alt: "Home's four big buttons in a row: Add Sunday's sermon, Quick update, Add a page or event, and This Sunday, each with a small round icon.",
    width: 984,
    height: 173,
    marks: [
      { kind: 'ring', x: 1.3, y: 7.8, w: 97.4, h: 84.6 },
      { kind: 'stone', x: 96, y: 12, label: 'Four big buttons for the jobs you do most.' },
    ],
  },
  'home-live': {
    src: '/guide-shots/home-live.webp',
    alt: 'The Your website card on Home: a small picture of the home page, a green Live tag, and how long ago the website last updated.',
    width: 499,
    height: 472,
    marks: [
      { kind: 'ring', x: 2.6, y: 3, w: 94.8, h: 94 },
      { kind: 'stone', x: 94, y: 6, label: 'Your website: Live, or Updating after you publish.' },
    ],
  },
  'edit-page': {
    src: '/guide-shots/edit-page.webp',
    alt: 'The Studio with Content open. The Pages list is in the middle and the About page is open on the right, showing the Page layout list of four sections, an Add item button, the Google title box and a Publish button at the bottom right.',
    width: 1524,
    height: 784,
    marks: [
      {
        kind: 'ring',
        x: 45.3,
        y: 0.4,
        w: 2.5,
        h: 2.9,
      },
      {
        kind: 'stone',
        x: 46.6,
        y: 6,
        label: 'Content, in the bar at the top.',
      },
      {
        kind: 'ring',
        x: 14,
        y: 11.9,
        w: 13,
        h: 3.6,
      },
      {
        kind: 'stone',
        x: 25.3,
        y: 13.6,
        label: 'Pick the page in the list. This one is About.',
      },
      {
        kind: 'ring',
        x: 51.5,
        y: 39.7,
        w: 23.9,
        h: 20.8,
      },
      {
        kind: 'stone',
        x: 50,
        y: 50,
        label:
          'Page layout: the sections of the page, one under another. Click one to change its words.',
      },
      {
        kind: 'ring',
        x: 51.5,
        y: 60.1,
        w: 23.9,
        h: 3.6,
      },
      {
        kind: 'stone',
        x: 50,
        y: 61.9,
        label: 'Add item: adds a new section.',
      },
      {
        kind: 'ring',
        x: 51.5,
        y: 70.4,
        w: 23.9,
        h: 12,
      },
      {
        kind: 'stone',
        x: 50,
        y: 76.5,
        label: 'Google title: the words people see in search results.',
      },
      {
        kind: 'ring',
        x: 94.7,
        y: 96.6,
        w: 4.2,
        h: 3.1,
      },
      {
        kind: 'stone',
        x: 96.5,
        y: 92.3,
        label: 'Publish: puts your change on the website.',
      },
    ],
  },
  'publish-button': {
    src: '/guide-shots/publish-button.webp',
    alt: 'The bottom right of the editor, with the Publish button in the corner under the Google description box.',
    width: 744,
    height: 184,
    marks: [
      {
        kind: 'ring',
        x: 89.1,
        y: 85.3,
        w: 8.6,
        h: 13,
      },
      {
        kind: 'stone',
        x: 92.7,
        y: 63,
        label:
          'The footer of every page has a Publish button too, bottom right (older picture). The main one is now the solid Publish in the bar at the top right. It is gray until something has changed.',
      },
    ],
  },
  'quick-update': {
    src: '/guide-shots/quick-update.webp',
    alt: "The Quick update screen: a short list of weekly jobs such as put up a notice, add Sunday's sermon link and put up this week's bulletin, each a single button.",
    width: 984,
    height: 416,
    marks: [
      { kind: 'ring', x: 34, y: 3.1, w: 31.9, h: 41.4 },
      { kind: 'stone', x: 66.6, y: 12, label: 'Pick the job you want to do.' },
    ],
  },
  'live-preview': {
    src: '/guide-shots/live-preview.webp',
    alt: "Live preview in the Studio. The list of pages is on the left, the church's home page is in the middle, and the Home page editor with its Page layout list is on the right.",
    width: 1524,
    height: 739,
    marks: [
      {
        kind: 'ring',
        x: 0.1,
        y: 0.3,
        w: 11,
        h: 36.7,
      },
      {
        kind: 'stone',
        x: 10.4,
        y: 36.9,
        label: 'The page list. Pick a page to look at.',
      },
      {
        kind: 'ring',
        x: 18.6,
        y: 42.8,
        w: 19.8,
        h: 6.2,
      },
      {
        kind: 'stone',
        x: 40.2,
        y: 45.9,
        label: 'The real page, with your draft in it. Click any words to jump to their box.',
      },
      {
        kind: 'ring',
        x: 75.3,
        y: 30.6,
        w: 23.8,
        h: 36.3,
      },
      {
        kind: 'stone',
        x: 97.6,
        y: 31.3,
        label: 'The editor, beside the page. Type here and the page updates.',
      },
    ],
  },
  checkup: {
    src: '/guide-shots/checkup.webp',
    alt: 'The Checkup screen, titled What needs attention. It lists things to fix in groups: Needs doing, Worth a look and Good to know, each with a button that opens the place to fix it.',
    width: 510,
    height: 500,
    marks: [
      {
        kind: 'ring',
        x: 4.3,
        y: 33.8,
        w: 15.1,
        h: 5.8,
      },
      {
        kind: 'stone',
        x: 26.7,
        y: 36.8,
        label: 'Check again: looks over the website once more.',
      },
      {
        kind: 'ring',
        x: 4.5,
        y: 41.6,
        w: 92.2,
        h: 26,
      },
      {
        kind: 'stone',
        x: 89.2,
        y: 56.6,
        label: 'Needs doing: fix these before you publish.',
      },
      {
        kind: 'ring',
        x: 7.5,
        y: 59.6,
        w: 12.5,
        h: 5.6,
      },
      {
        kind: 'stone',
        x: 27.8,
        y: 62.4,
        label: 'Open it: jumps to the place that needs a look.',
      },
      {
        kind: 'ring',
        x: 4.3,
        y: 91,
        w: 21.6,
        h: 4.8,
      },
      {
        kind: 'stone',
        x: 90.2,
        y: 93.4,
        label: 'Worth a look: nice to fix, but nothing breaks if you wait.',
      },
    ],
  },
  'content-table': {
    src: '/guide-shots/content-table.webp',
    alt: 'The Sermons list under Content: a New sermon button at the top right, the tabs All, Live, Drafts and Scheduled, a search box, and a table with one row per sermon, a tick box at the left of each.',
    width: 1020,
    height: 560,
    marks: [
      { kind: 'ring', x: 82.5, y: 16.2, w: 15.1, h: 7.9 },
      { kind: 'stone', x: 80, y: 20, label: 'New sermon: starts a new one.' },
      { kind: 'ring', x: 2.8, y: 36.7, w: 39.8, h: 8.2 },
      { kind: 'stone', x: 43.3, y: 40.8, label: 'Tabs: All, Live, Drafts and Scheduled.' },
      { kind: 'ring', x: 63.6, y: 36.5, w: 33.9, h: 8.6 },
      { kind: 'stone', x: 61, y: 40.8, label: 'Search by title.' },
    ],
  },
};
