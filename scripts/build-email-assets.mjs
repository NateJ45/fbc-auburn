// Safe to edit by hand
// =============================================================================
// build-email-assets - the pictures the site's emails load (public/email/)
// =============================================================================
// Emails cannot use SVG, so this makes PNG/JPEG copies of the church's own art:
//   email-lockup.png   the reversed horizontal lockup (mark + name) on the header
//                      band's brown, left in a 600x120 picture for a 300x60 slot (2x)
//   hero-sanctuary.jpg the sanctuary's front (the church's own photo), 1200x600
//   hero-building.jpg  the pen-and-pencil drawing of the building, 1200x600
// Never stock, never children: the church's own building and room only.
// Run: node scripts/build-email-assets.mjs   (needs network once, for the sanctuary
// photo, which lives in the public Sanity dataset as "fbca-church-54.jpg").
// The outputs are committed; src/lib/auburn-mail.ts points at them by path.
// =============================================================================
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const cfg = JSON.parse(await readFile('brand/brand.config.json', 'utf8'));
const band = cfg.palette.theme['--color-accent'];
await mkdir('public/email', { recursive: true });

// The lockup's own dark ground becomes the email header's brown, so the picture and the band
// around it are one colour in every mail app. The lockup is about 3.5 to 1 and the slot is 5 to
// 1, so it sits at the left of a band-coloured picture, 120px tall.
const svg = (await readFile('brand/logo/lockup-horizontal-reversed.svg', 'utf8')).replace(
  /(<rect data-ground=""[^>]*fill=")#[0-9A-Fa-f]{6}/,
  `$1${band}`,
);
const lockup = await sharp(Buffer.from(svg), { density: 300 })
  .resize({ height: 120 })
  .png()
  .toBuffer();
await sharp({ create: { width: 600, height: 120, channels: 3, background: band } })
  .composite([{ input: lockup, left: 0, top: 0 }])
  .png({ compressionLevel: 9 })
  .toFile('public/email/email-lockup.png');

await sharp('brand/illustration/building-sketch.jpg')
  .resize(1200, 600, { fit: 'cover', position: 'centre' })
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile('public/email/hero-building.jpg');

const photo = await fetch(
  'https://cdn.sanity.io/images/wdpzvn6m/production/5c121bef3022c59358f3fedbf678c133b199690d-1440x1080.jpg',
);
if (!photo.ok) throw new Error(`sanctuary photo: ${photo.status}`);
await sharp(Buffer.from(await photo.arrayBuffer()))
  // The banner, the pulpit and the table, not the carpet.
  .extract({ left: 0, top: 0, width: 1440, height: 720 })
  .resize(1200, 600)
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile('public/email/hero-sanctuary.jpg');
await writeFile('public/email/.gitkeep', '');
console.log('wrote public/email/');
