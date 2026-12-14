// scaffold-file: porch-pages
// The big statement (textShowcaseSection, 2026-12-13) on About and Plan your visit.
//
// Each page gets one line set large, in its OWN words: the script only places a sentence that is
// already on that page, word for word, and skips the page if the sentence is not found. Nothing is
// written new and nobody is quoted.
//   - About: "Together we seek to know Christ, make Him known, and glorify God in all that we do.",
//     the close of the story's second paragraph ("Here to proclaim the gospel."). It goes just
//     before the closing band, so the page ends on the church's purpose before the invitation.
//   - Plan your visit: "Whether you have followed Christ for years, are looking for a church home,
//     or simply have questions about faith, you are welcome here.", the opening banner's line
//     (the widening photo's, once porch-pages.mjs has run). It goes just before the "Tell us you are
//     coming" form, so the welcome comes back as the page asks.
//
// Each page document is first written whole to <backup-folder>. Dry by default.
//   node scripts/content/text-showcase.mjs <backup-folder>
//   NCS_PRODUCTION_WRITE=yes node scripts/content/text-showcase.mjs <backup-folder> --apply
// Idempotent: a page already carrying its statement is skipped.
//
// `textShowcase(doc)` is the change itself, with no Sanity in it (tested in
// scripts/lib/text-showcase.test.mjs).
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

/** One statement per page: its key, its words, and where it goes. */
export const STATEMENTS = {
  aboutPage: {
    _key: 'about-statement',
    statement:
      'Together we seek to know Christ, make Him known, and glorify God in all that we do.',
    // Before the closing band; with no closing band, at the end.
    before: (b) => b._type === 'ctaBandSection',
  },
  'page-plan-your-visit': {
    _key: 'pyv-statement',
    statement:
      'Whether you have followed Christ for years, are looking for a church home, or simply have questions about faith, you are welcome here.',
    // Before the RSVP form; then before a closing band; else at the end.
    before: (b) => b._type === 'rsvpSection' || b._type === 'ctaBandSection',
  },
};

export const TEXT_SHOWCASE_IDS = Object.keys(STATEMENTS);

/** Every string anywhere in a value, curly apostrophes made straight, spaces collapsed. */
function allText(value) {
  const out = [];
  const walk = (v) => {
    if (typeof v === 'string') out.push(v);
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') Object.values(v).forEach(walk);
  };
  walk(value);
  return out.join('\n').replace(/[‘’]/g, "'").replace(/\s+/g, ' ');
}

/**
 * The new pageBuilder for one page document, or null when there is nothing to change: the page is
 * not one of ours, already has its statement, or no longer carries the sentence word for word.
 */
export function textShowcase(doc) {
  const plan = STATEMENTS[doc?._id];
  if (!plan) return null;
  const blocks = doc.pageBuilder ?? [];
  if (blocks.some((b) => b._key === plan._key || b._type === 'textShowcaseSection')) return null;
  const said = allText(blocks).includes(plan.statement.replace(/[‘’]/g, "'"));
  if (!said) return null;
  const block = { _key: plan._key, _type: 'textShowcaseSection', statement: plan.statement };
  let at = -1;
  for (let i = blocks.length - 1; i >= 0; i--) {
    if (plan.before(blocks[i])) {
      at = i;
      break;
    }
  }
  const next = [...blocks];
  next.splice(at < 0 ? next.length : at, 0, block);
  return next;
}

async function main() {
  const dir = process.argv[2];
  if (!dir || dir.startsWith('--')) {
    console.error('Usage: node scripts/content/text-showcase.mjs <backup-folder> [--apply]');
    process.exit(1);
  }
  const { client, apply, done } = await import('../lib/sanity-lib.mjs');
  mkdirSync(dir, { recursive: true });
  let n = 0;
  for (const id of TEXT_SHOWCASE_IDS) {
    const doc = await client.getDocument(id);
    if (!doc) {
      console.error(`No ${id} document found: skipped.`);
      continue;
    }
    writeFileSync(join(dir, `${id}.json`), JSON.stringify(doc, null, 2));
    const next = textShowcase(doc);
    if (!next) {
      console.log(
        `${id}: already has its statement, or the sentence is not on the page: nothing to do.`,
      );
      continue;
    }
    n++;
    const before = (doc.pageBuilder ?? []).map((b) => b._key).join(', ');
    const after = next.map((b) => b._key).join(', ');
    console.log(`${id}:\n  before: ${before}\n  after:  ${after}`);
    await apply(`${id}: the big statement`, () =>
      client.patch(id).set({ pageBuilder: next }).commit(),
    );
  }
  done(n);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main();
