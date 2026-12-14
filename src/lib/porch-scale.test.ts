// Porch scale gate (2026-12-13, the system pass).
//
// WHY: the "Letters from the porch" blocks (src/styles/porch.css, src/components/builder-blocks/)
// were built in one day, group by group, each with its own numbers. Measured at 375 and 1280 before
// this pass: 116 font sizes typed in by hand (50 distinct), a 16px page gutter beside the house's
// 20px, five page-title sizes, card padding in fourteen recipes, line heights from 1 to 1.65 in
// eleven steps and 22 loose hex colours. The house scale at the top of src/styles/auburn.css said
// "a new value that is not on it is a bug", but nothing checked porch.css. This test does, for the
// properties where drift shows: type, line height, spacing and colour.
//
// WHAT PASSES: anything through a custom property (var(--fs-body), var(--space-4), var(--gutter),
// var(--porch-brick)); 0, auto, inherit and percentages; hairlines of 2px or less (a ruled line,
// a tag's 1px inset); em values (a size or gap set relative to its own text); a unitless line
// height of exactly 1 (a numeral or an icon row); and every custom property's own definition (the
// porch palette at the top of porch.css is where its few colours are named).
// WHAT FAILS: any other px or rem length in font-size, line-height, padding, margin or gap; any
// other line height; a hex colour anywhere outside a custom property definition. The house steps
// are listed in DESIGN.md ("Scale") and docs/agent/design-tokens.md.
//
// THE WAY OUT for a deliberate one-off (the portrait initials sized to their circle, the widening
// hero's display word, the writing-paper lines) is a comment containing `off-scale:` and the
// reason, on the same line or the line above, the same escape the corner and shadow gate uses.
//
// Geometry is not gated: widths, heights, offsets and the drawn bricks (background sizes and
// positions) are shapes, not spacing.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

/** The CSS this gate reads: porch.css and any <style> block in the porch block components. */
function sources(): { file: string; css: string }[] {
  const out = [
    { file: 'src/styles/porch.css', css: readFileSync(join(root, 'src/styles/porch.css'), 'utf8') },
    // The porch modals (2026-12-13) wear the same scale.
    {
      file: 'src/styles/porch-modal.css',
      css: readFileSync(join(root, 'src/styles/porch-modal.css'), 'utf8'),
    },
  ];
  const dir = join(root, 'src/components/builder-blocks');
  for (const name of readdirSync(dir)) {
    if (!name.endsWith('.astro')) continue;
    const src = readFileSync(join(dir, name), 'utf8');
    for (const m of src.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) {
      out.push({ file: `src/components/builder-blocks/${name}`, css: m[1] });
    }
  }
  return out;
}

/** Drop every var(...) group, nested ones included, so only hand-typed values are left. */
export function stripVars(value: string): string {
  let v = value;
  let prev = '';
  while (v !== prev) {
    prev = v;
    v = v.replace(/var\([^()]*(\([^()]*\)[^()]*)*\)/g, '');
  }
  return v;
}

/** A spacing or font-size value is on the scale if no length over a 2px hairline is typed in. */
export function lengthsOk(value: string): boolean {
  const left = stripVars(value.replace(/!important/, ''));
  for (const m of left.matchAll(/(\d*\.?\d+)(px|rem)\b/g)) {
    const px = m[2] === 'rem' ? parseFloat(m[1]) * 16 : parseFloat(m[1]);
    if (px > 2) return false;
  }
  return true;
}

export function lineHeightOk(value: string): boolean {
  const v = value.replace(/!important/, '').trim();
  return /var\(/.test(v) || /^(1|0|normal|inherit|initial|unset)$/.test(v);
}

type Hit = { file: string; line: number; text: string };

function scan(): { size: Hit[]; lh: Hit[]; space: Hit[]; hex: Hit[] } {
  const res = { size: [] as Hit[], lh: [] as Hit[], space: [] as Hit[], hex: [] as Hit[] };
  for (const { file, css } of sources()) {
    // Comments are blanked (line breaks kept, so line numbers hold); `off-scale:` notes are read
    // from the raw lines.
    const raw = css.split('\n');
    const noted = (i: number) =>
      /off-scale:/.test(raw[i] ?? '') || (i > 0 && /off-scale:/.test(raw[i - 1]));
    const text = css.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '));
    for (const m of text.matchAll(/(^|[{;\s])(--[\w-]+|[a-z-]+)\s*:\s*([^;{}]+);/g)) {
      const prop = m[2];
      if (prop.startsWith('--')) continue;
      const value = m[3].trim();
      const at = m.index + m[0].indexOf(prop);
      const line = text.slice(0, at).split('\n').length - 1;
      if (noted(line)) continue;
      const hit = { file, line: line + 1, text: `${prop}: ${value}` };
      if (/#[0-9a-fA-F]{3,8}\b/.test(value)) res.hex.push(hit);
      if (prop === 'font-size' && !lengthsOk(value)) res.size.push(hit);
      if (prop === 'font' && !lengthsOk(stripVars(value).split('/')[0])) res.size.push(hit);
      if (prop === 'line-height' && !lineHeightOk(value)) res.lh.push(hit);
      if (/^(padding|margin|gap|row-gap|column-gap)(-|$)/.test(prop) && !lengthsOk(value))
        res.space.push(hit);
    }
  }
  return res;
}

const report = (hits: Hit[]) => hits.map((h) => `  ${h.file}:${h.line}  ${h.text}`).join('\n');

test('lengthsOk: tokens, zero, hairlines and em pass; typed lengths fail', () => {
  assert.equal(lengthsOk('var(--space-4)'), true);
  assert.equal(lengthsOk('0 var(--gutter) var(--pad-panel)'), true);
  assert.equal(lengthsOk('clamp(var(--space-12), 5vw, var(--space-16))'), true);
  assert.equal(lengthsOk('calc(-1 * var(--space-3))'), true);
  assert.equal(lengthsOk('2px var(--space-2)'), true);
  assert.equal(lengthsOk('0.5em'), true);
  assert.equal(lengthsOk('var(--fs-small, 0.9375rem)'), true); // a fallback inside var() is the token's
  assert.equal(lengthsOk('14px'), false);
  assert.equal(lengthsOk('1.125rem'), false);
  assert.equal(lengthsOk('clamp(24px, 5vw, 72px)'), false);
});

test('lineHeightOk: tokens and 1 pass; typed ratios fail', () => {
  assert.equal(lineHeightOk('var(--lh-body)'), true);
  assert.equal(lineHeightOk('1'), true);
  assert.equal(lineHeightOk('1.55'), false);
  assert.equal(lineHeightOk('36px'), false);
});

test('porch.css types no font size off the scale', () => {
  const { size } = scan();
  assert.equal(
    size.length,
    0,
    `Use a --fs-* or --text-h* token (auburn.css), or mark it off-scale:\n${report(size)}`,
  );
});

test('porch.css types no line height off the scale', () => {
  const { lh } = scan();
  assert.equal(
    lh.length,
    0,
    `Use --lh-body, --lh-snug, --lh-title, --lh-heading or --leading-headline-tight:\n${report(lh)}`,
  );
});

test('porch.css types no spacing off the scale', () => {
  const { space } = scan();
  assert.equal(
    space.length,
    0,
    `Use a --space-N step (4px grid), --gutter, --pad-card, --pad-panel, --space-block or a section token:\n${report(space)}`,
  );
});

test('porch.css types no hex colour outside the porch palette', () => {
  const { hex } = scan();
  assert.equal(
    hex.length,
    0,
    `Name the colour once in the porch palette (top of porch.css) and use var():\n${report(hex)}`,
  );
});
