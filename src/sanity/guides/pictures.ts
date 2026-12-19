// Safe to edit by hand. How to write a guide: docs/agent/studio-guides.md
// Site Guide, "Pictures and files".

import type { Guide } from './content.ts';
import { CHECKED, bullets, fix, fold, h, note, p, path, related, steps, table } from './write.ts';

const base = { category: 'Pictures and files', diy: 'self', checked: CHECKED } as const;

export const pictureGuides: Guide[] = [
  {
    ...base,
    slug: 'images-and-alt',
    title: 'Add or change a picture',
    icon: 'image',
    lead: 'Upload it, say what it shows, publish.',
    body: [
      steps(
        "Open the page and click the section's row, then the `Pictures` tab.",
        'Click `Upload` and pick a file, or `Replace` to change the one that is there.',
        'Describe the photo in the box under it.',
        'Press `Publish`.',
      ),
      p(
        'Upload the biggest version you have. The website makes the smaller sizes itself, so there is no need to shrink it.',
      ),
      h('What the description is for'),
      p(
        'It is read aloud to people who cannot see the picture, and Google reads it too. The website will not publish a photo without one.',
      ),
      table(
        ['Write', 'Not'],
        ['Children singing at the Christmas service', 'IMG_4471'],
        ['People at long tables in a full hall', 'Photo of potluck'],
      ),
      fix(
        'The picture cuts off a face',
        p(
          'Choose `Edit hotspot and crop` on the picture. Drag the circle onto the face, and the website keeps it in view at every size.',
        ),
      ),
      related('choosing-photos', 'media'),
    ],
  },
  {
    ...base,
    slug: 'choosing-photos',
    title: 'Choose a good photo',
    icon: 'image',
    lead: 'Your own people in your own building beat any stock picture.',
    body: [
      bullets(
        'Pick faces over empty rooms. A few people at last month’s potluck say more than a perfect sanctuary.',
        'Check it still makes sense small. On a phone it is about as wide as a playing card.',
        'Use a wide photo for a banner, and one with the subject in the middle for a card.',
        'Avoid photos with words in them. They are cut off on a phone.',
      ),
      note(
        'caution',
        'Ask first',
        'Anything published is public. Ask before you show someone’s face, get a parent’s yes for a child, and never put a child’s name with the picture.',
      ),
      related('images-and-alt', 'post-a-photo'),
    ],
  },
  {
    ...base,
    slug: 'media',
    title: 'Find and tidy up your pictures',
    icon: 'image',
    lead: 'Media holds every picture and file that has been uploaded.',
    body: [
      path(['Media'], { tool: 'media' }),
      h('Find one'),
      p('Type part of its name or description in the search box, or narrow the list by tag.'),
      h('See where it is used, or change its details'),
      steps(
        'Click the picture.',
        'Open `References` to see each page that uses it.',
        'Change its `Title`, `Alt Text` or `Tags`, then press `Save and close`.',
      ),
      p(
        'You can also pick a picture that is already here when you edit a page: choose `Media` instead of uploading it again.',
      ),
      fix(
        'It will not let me delete a picture',
        p(
          'A page still uses it. Open `References`, change the picture on those pages, publish them and try again.',
        ),
      ),
      note(
        'caution',
        'A deleted picture does not go to the Trash',
        'It cannot be brought back, so leave anything you are not sure about.',
      ),
      related('images-and-alt', 'choosing-photos'),
    ],
  },
  {
    ...base,
    slug: 'share-pictures',
    title: 'The picture that shows when a page is shared',
    icon: 'image',
    lead: 'Every page makes its own, so most of the time there is nothing to do.',
    body: [
      p(
        'When someone sends a link in a text or on Facebook, a picture shows with it: the page’s title on the church’s card. A post uses its cover photo, and a sermon its own picture.',
      ),
      h('Use a photo instead'),
      steps(
        'Open the page and choose the `Google and sharing` tab.',
        'Add a `Social share image`, a wide photo about 1200 by 630 pixels.',
        'Press `Publish`.',
      ),
      fold(
        'Facebook still shows the old picture',
        p(
          'It keeps them for a while. Open Facebook’s Sharing Debugger, paste the link and press `Scrape Again`.',
        ),
      ),
      related('seo-fields', 'choosing-photos', 'logo-and-icon'),
    ],
  },
  {
    ...base,
    slug: 'logo-and-icon',
    title: 'Change the logo or the browser tab icon',
    icon: 'image',
    lead: 'Only needed if the church’s logo changes.',
    body: [
      path(['Site settings', 'Name and contact'], { doc: 'siteSettings' }),
      steps(
        'Open `Site settings`, then the `Name and contact` tab.',
        'Put the wide logo in `Logo`. An SVG file is best, or a PNG at least 560 pixels wide.',
        'Put a square picture in `Square icon`, at least 512 by 512 pixels. It shows in the browser tab and on phone home screens.',
        'Press `Publish`.',
      ),
      p(
        'To go back to the original, remove the picture and publish. Browsers keep the old tab icon for a day or so.',
      ),
      related('menus-and-footer'),
    ],
  },
];
