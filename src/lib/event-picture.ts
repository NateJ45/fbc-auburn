// Safe to edit by hand
// Which small brick drawing stands beside an event on the calendar (2027-01-02), from the words of
// its title, so nobody has to pick one. The first line that matches wins, so the narrower words come
// first: "Easter breakfast" is an Easter drawing, "Christmas gift wrapping" the gifts. Nothing in the
// title says what it is: a string of flags, which suits anything. The drawings: brick-pictures.ts.
import type { BrickPicture } from './brick-pictures.ts';
import { plain } from './plain.ts';

const WORDS: readonly [RegExp, BrickPicture][] = [
  [/lord[’']?s supper|communion/, 'communion'],
  [/vacation bible school|\bvbs\b/, 'blocks'],
  [/\beaster\b|resurrection|egg hunt|good friday|palm sunday/, 'easter'],
  [/breakfast|brunch|pancake/, 'breakfast'],
  [/bonfire|campfire|s[’']?mores/, 'bonfire'],
  [/movie|\bfilm\b/, 'movie'],
  [/\bcoats?\b|food pantry|food drive|food box/, 'coats'],
  [/\bgifts?\b|\btoys?\b/, 'gifts'],
  [/work ?day|clean[- ]?up/, 'workday'],
  [/carol|choir|concert|hymn|cantata|music|\bsing(s|ing|-?along)?\b/, 'music'],
  [/christmas|advent/, 'tree'],
  [
    /dinner|supper|\blunch|potluck|picnic|cookout|\bchili\b|\bmeal\b|banquet|barbecue|\bbbq\b/,
    'supper',
  ],
  [/\bkids?\b|children|nursery/, 'blocks'],
  [/study|life groups?|small groups?|sunday school|prayer/, 'study'],
  [/worship|\bservice\b|memorial|funeral|wedding|baptism|revival|homecoming/, 'church'],
  [/\btrip\b|\bvan\b/, 'van'],
  [/meeting|\bclass\b|training/, 'desk'],
];

/** The drawing for an event or a gathering, from its name. */
export function eventPicture(title?: string | null): BrickPicture {
  const said = plain(title).toLowerCase();
  return WORDS.find(([words]) => words.test(said))?.[1] ?? 'flags';
}
