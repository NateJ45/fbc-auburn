// Safe to edit by hand
// Draws the small brick pictures that can stand over a column of words (the "Text in columns"
// section, its "Small drawing" choice), and the strip of pavement they stand on. One SVG each, laid
// brick by brick by scripts/lib/brick-pictures.mjs. The Studio's list is src/lib/brick-pictures.ts.
// Also the front of the sanctuary (sanctuary-picture.mjs), the big one on the Sermons page's screen.
//
//   npm run gen:pictures   (re-run after changing scripts/lib/brick-pictures.mjs, commit the files)
import { mkdirSync, writeFileSync } from 'node:fs';
import { PICTURES, framed, street } from './lib/brick-pictures.mjs';
import { FINISH, sanctuary } from './lib/sanctuary-picture.mjs';

const DIR = 'src/assets/brand/pictures';
mkdirSync(DIR, { recursive: true });
const finish = { rough: 1.1, rim: 1, specks: 1 };
for (const [name, build] of Object.entries(PICTURES)) {
  const { svg, count } = framed(build()).svg(finish);
  writeFileSync(`${DIR}/${name}.svg`, svg);
  console.log(`${name}: ${count} bricks, ${svg.length} bytes`);
}
const strip = street().svg(finish);
writeFileSync(`${DIR}/street.svg`, strip.svg);
console.log(`street: ${strip.width} by ${strip.height}`);
const room = sanctuary(FINISH);
writeFileSync('src/assets/brand/sanctuary.svg', room.svg);
console.log(`sanctuary: ${room.count} bricks, ${room.svg.length} bytes`);
