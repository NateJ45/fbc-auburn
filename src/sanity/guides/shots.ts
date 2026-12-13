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
    alt: 'A page open in the Studio editor: the Pages back link and the page name at the top, a Changes tag and the Publish button at the top right, and below them the Page layout list of three sections, each with a small picture, its name, a menu and up and down arrows, with Add a section here between them.',
    width: 1044,
    height: 742,
    marks: [
      { kind: 'ring', x: 36, y: 23.3, w: 6.1, h: 4.4 },
      { kind: 'stone', x: 43, y: 31, label: 'Pages takes you back to the list.' },
      { kind: 'ring', x: 74.4, y: 23.2, w: 8.7, h: 4.9 },
      { kind: 'stone', x: 80, y: 32, label: 'Publish puts your changes on the website.' },
      { kind: 'ring', x: 37, y: 75.2, w: 46.2, h: 7.4 },
      {
        kind: 'stone',
        x: 86,
        y: 79,
        label: 'Each row is one section. Click it to change it; the arrows move it.',
      },
      { kind: 'ring', x: 53.4, y: 70.8, w: 12.5, h: 2.8 },
      { kind: 'stone', x: 47, y: 72.2, label: 'Add a section here puts a new one in that spot.' },
    ],
  },
  'publish-button': {
    src: '/guide-shots/publish-button.webp',
    alt: 'The bar at the top of the editor: Pages, the page name, a Changes tag and the solid Publish button at the right.',
    width: 510,
    height: 80,
    marks: [
      { kind: 'ring', x: 79.8, y: 27.5, w: 17.8, h: 45 },
      {
        kind: 'stone',
        x: 66,
        y: 78,
        label: 'Publish, at the top right. It is gray until something has changed.',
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
    alt: "Live preview in the Studio. The This page outline lists the home page's sections on the left, the real home page is in the middle with Edit mode switched on above it, and the Home page editor is on the right.",
    width: 1044,
    height: 783,
    marks: [
      { kind: 'ring', x: 21.6, y: 15.1, w: 22, h: 80 },
      {
        kind: 'stone',
        x: 31,
        y: 16,
        label: 'This page: every section in order. Click one to change it.',
      },
      { kind: 'ring', x: 54.1, y: 14.8, w: 9.4, h: 3.5 },
      { kind: 'stone', x: 67.5, y: 14.8, label: 'Edit mode on: click the page to edit it.' },
      { kind: 'ring', x: 45.7, y: 24, w: 26.2, h: 72 },
      { kind: 'stone', x: 58, y: 60, label: 'The real page, with your draft in it.' },
      { kind: 'ring', x: 73, y: 8.3, w: 26.9, h: 90 },
      { kind: 'stone', x: 93, y: 22, label: 'The editor. Type here and the page updates.' },
    ],
  },
  checkup: {
    src: '/guide-shots/checkup.webp',
    alt: 'The Checkup screen, titled What needs attention, with a Check again button, counts for Needs doing, Worth a look and Good to know, and the first card in each group.',
    width: 790,
    height: 382,
    marks: [
      { kind: 'ring', x: 1.8, y: 56.8, w: 11.9, h: 7.3 },
      { kind: 'stone', x: 16, y: 60, label: 'Check again: looks over the website once more.' },
      { kind: 'ring', x: 1.6, y: 71.2, w: 47.3, h: 4.2 },
      { kind: 'stone', x: 52, y: 73, label: 'How many things are in each group.' },
      { kind: 'ring', x: 1.8, y: 89, w: 47, h: 11 },
      {
        kind: 'stone',
        x: 50,
        y: 92,
        label: 'Each card says what to fix, with a button that opens it.',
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
