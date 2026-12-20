// Safe to edit by hand
// =============================================================================
// FBC Auburn's pictures of the Studio for the Site Guide (PORTS.md card 130)
// =============================================================================
// Guides ask for a picture by KEY ({ kind: 'shot', key: 'publish-button' } in
// the guide files beside this one); this file says what each key shows here: a real capture of
// the church's own Studio, cropped to the useful part, with the account avatar
// and the greeting name covered, saved as WebP in public/guide-shots/. Marks are
// PERCENT of the cropped picture, measured from the capture's pixels (a recapture
// at another size keeps them). Stones are numbered in order and read in the key
// under the picture. src/lib/guide-shots.test.ts checks the files, the alt text
// and that every mark is inside its picture.
//
// A new picture comes from the Studio bench (tools/studio-bench/shoot.mjs), which needs no
// sign-in and shows no real person: shoot the screen at 1440, crop, save as WebP, then move
// the marks to match. Docs: docs/agent/studio-guides.md, "Pictures".
// =============================================================================

import type { GuideShotData } from '../../lib/studio-look.ts';

export const GUIDE_SHOTS: Record<string, GuideShotData> = {
  'studio-tabs': {
    src: '/guide-shots/studio-tabs.webp',
    alt: "The Studio's Home screen. A dark brown menu runs down the left: Home, then This Sunday, Quick update, Content, Calendar, Live preview and Media under Edit the website, Inbox, Contacts and Rota under Share with the church, Checkup, and Site Guide near the bottom. Across the top are the Search or jump to box, a bell and the New button. Below is the greeting, with a drawing of a brick church beside it and one row of buttons, the Getting Sunday ready card, then the Your website card with a Live tag and the setup checklist, beside the Needs you list.",
    width: 1280,
    height: 960,
    marks: [
      { kind: 'ring', x: 0.7, y: 25.5, w: 19.1, h: 4.6 },
      {
        kind: 'stone',
        x: 21.6,
        y: 27.8,
        label: 'Content: opens the lists of pages, sermons, events and the rest.',
      },
      { kind: 'ring', x: 0.7, y: 45.8, w: 19.1, h: 4.6 },
      {
        kind: 'stone',
        x: 21.6,
        y: 48.1,
        label: 'Inbox: messages, RSVPs and requests from the website, in one place.',
      },
      { kind: 'ring', x: 0.7, y: 54.2, w: 19.1, h: 4.6 },
      { kind: 'stone', x: 21.6, y: 56.5, label: 'Rota: who is serving at each service.' },
      { kind: 'ring', x: 0.7, y: 68.5, w: 19.1, h: 4.6 },
      {
        kind: 'stone',
        x: 21.6,
        y: 70.8,
        label: 'Site Guide: step-by-step help, where you are reading now.',
      },
      { kind: 'ring', x: 40.9, y: 0.4, w: 26.9, h: 4.6 },
      { kind: 'stone', x: 66, y: 7.2, label: 'Search or jump to: finds anything by name.' },
      { kind: 'ring', x: 83.4, y: 0.4, w: 3.4, h: 4.6 },
      { kind: 'stone', x: 84.2, y: 8.8, label: 'The bell: what needs you, in one list.' },
      { kind: 'ring', x: 87.1, y: 0.4, w: 8.3, h: 4.6 },
      {
        kind: 'stone',
        x: 95.4,
        y: 8.8,
        label: 'New: starts a sermon, event, notice, page or news post.',
      },
    ],
  },
  'home-tiles': {
    src: '/guide-shots/home-tiles.webp',
    alt: "Home's row of five buttons under the greeting: Add Sunday's sermon (solid red), then Quick update, New page, New event and This Sunday, each white with a small line icon.",
    width: 934,
    height: 68,
    marks: [
      { kind: 'ring', x: 1.4, y: 19.9, w: 75.4, h: 61.8 },
      { kind: 'stone', x: 79, y: 50, label: 'One row of buttons for the jobs you do most.' },
    ],
  },
  'home-live': {
    src: '/guide-shots/home-live.webp',
    alt: 'The Your website card on Home: a Live tag, a small picture of the home page inside a browser address bar, how long ago the website last updated, and a View the website button.',
    width: 500,
    height: 400,
    marks: [
      { kind: 'ring', x: 2.6, y: 2.5, w: 94.8, h: 96 },
      {
        kind: 'stone',
        x: 95.5,
        y: 4.5,
        label: 'Your website: Live, or Updating after you publish.',
      },
    ],
  },
  'edit-page': {
    src: '/guide-shots/edit-page.webp',
    alt: 'A page open in the Studio editor, with the dark menu and the top bar with its bell and New button around it. In the editor: the Pages back link, a Changes tag and the Publish button, then the Page layout list of three sections, each with a small picture, its name, a menu and up and down arrows, with Add a section here between them and a wide Add a section button at the end.',
    width: 1044,
    height: 829,
    marks: [
      { kind: 'ring', x: 36.4, y: 14.2, w: 6.6, h: 4.3 },
      { kind: 'stone', x: 45.5, y: 16.4, label: 'Pages takes you back to the list.' },
      { kind: 'ring', x: 74.8, y: 13.9, w: 9.2, h: 4.9 },
      { kind: 'stone', x: 86.5, y: 16.4, label: 'Publish puts your changes on the website.' },
      { kind: 'ring', x: 38.6, y: 49, w: 43.6, h: 31.2 },
      {
        kind: 'stone',
        x: 86.5,
        y: 58,
        label: 'Each row is one section. Click it to change it; the arrows move it.',
      },
      { kind: 'ring', x: 53.9, y: 45.3, w: 13, h: 3 },
      { kind: 'stone', x: 70, y: 46.8, label: 'Add a section here puts a new one in that spot.' },
    ],
  },
  'publish-button': {
    src: '/guide-shots/publish-button.webp',
    alt: 'The bar at the top of the editor: the Pages back link, a Changes tag and the solid Publish button at the right.',
    width: 630,
    height: 90,
    marks: [
      { kind: 'ring', x: 79.7, y: 20, w: 18.8, h: 58 },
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
    alt: "Live preview in the Studio, with the dark menu and the top bar around it. The This page outline lists the home page's nine sections on the left, the real home page is in the middle at phone width with Edit mode switched on above it, and the Home page editor is on the right.",
    width: 1044,
    height: 867,
    marks: [
      { kind: 'ring', x: 21.6, y: 8.6, w: 24.5, h: 90 },
      {
        kind: 'stone',
        x: 42,
        y: 14.5,
        label: 'This page: every section in order. Click one to change it.',
      },
      { kind: 'ring', x: 55.3, y: 13.5, w: 10.1, h: 3.7 },
      { kind: 'stone', x: 67.5, y: 13.5, label: 'Edit mode on: click the page to edit it.' },
      { kind: 'ring', x: 46.7, y: 18.5, w: 26.6, h: 80.5 },
      { kind: 'stone', x: 52, y: 33, label: 'The real page, with your draft in it.' },
      { kind: 'ring', x: 73.6, y: 7.5, w: 26.4, h: 91 },
      { kind: 'stone', x: 94, y: 22, label: 'The editor. Type here and the page updates.' },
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
    alt: 'The Sermons list under Content: a New sermon button at the top right, the tabs All, Live and Drafts, a search box, and a table with one row per sermon, a tick box at the left of each.',
    width: 1012,
    height: 340,
    marks: [
      { kind: 'ring', x: 82.2, y: 4.7, w: 15.5, h: 13.5 },
      { kind: 'stone', x: 79.8, y: 11.5, label: 'New sermon: starts a new one.' },
      { kind: 'ring', x: 2, y: 38.5, w: 27.5, h: 14.1 },
      { kind: 'stone', x: 31.4, y: 45.5, label: 'Tabs: All, Live and Drafts.' },
      { kind: 'ring', x: 63.2, y: 38.2, w: 34.4, h: 14.7 },
      { kind: 'stone', x: 61, y: 45.5, label: 'Search by title.' },
    ],
  },
};
