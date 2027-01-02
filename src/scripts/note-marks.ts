// Safe to edit by hand
// Highlight placeholder wording: any "[Jacob: ...]", "[Placeholder: ...]" or "[Photo: ...]" in the
// page's text, wherever it came from (Studio content or a component), as a <mark>. Part of the
// pre-launch notes (ClientNotes.astro, which fetches this file only when a page holds such a note:
// a published page never does, so a visitor never downloads it). Its styles are in ClientNotes.astro.
//
// `source` is the pattern for a whole note, from MARKERS in src/data/client-notes.ts; `opening` finds
// the start of one.
export function markNotes(source: string, opening: RegExp) {
  const all = new RegExp(source, 'g');
  const root = document.querySelector('main') ?? document.body;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const hits: Text[] = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const t = n as Text;
    // An island not yet hydrated (astro-island[ssr]) is left alone: changing its text before
    // React hydrates made it throw error #418 and render twice (audit 2026-10-25, DEV-L2). It is
    // marked once it has hydrated (ClientNotes.astro watches the ssr attribute go).
    if (t.parentElement?.closest('mark, script, style, .fj, astro-island[ssr]')) continue;
    all.lastIndex = 0;
    if (all.test(t.data)) hits.push(t);
  }
  for (const t of hits) {
    const frag = document.createDocumentFragment();
    let last = 0;
    all.lastIndex = 0;
    for (let m = all.exec(t.data); m; m = all.exec(t.data)) {
      frag.append(t.data.slice(last, m.index));
      // The mark keeps the same words; its brackets and label sit in their own spans so the
      // clean view can drop them, and an ask (anything but a Placeholder draft) is flagged so
      // the clean view can drop it whole.
      const el = document.createElement('mark');
      const open = /^\[([A-Za-z ]+):\s*/.exec(m[0]);
      const isDraft = open?.[1] === 'Placeholder';
      el.className = isDraft ? 'fj-mark' : 'fj-mark fj-mark--ask';
      if (open && m[0].endsWith(']')) {
        const edge = (text: string) => {
          const span = document.createElement('span');
          span.className = 'fj-edge';
          span.textContent = text;
          return span;
        };
        el.append(edge(open[0]), m[0].slice(open[0].length, -1), edge(']'));
      } else {
        el.textContent = m[0];
      }
      frag.append(el);
      last = m.index + m[0].length;
    }
    frag.append(t.data.slice(last));
    t.replaceWith(frag);
  }
  // A placeholder that runs across a link or a line break is split over several text nodes, so
  // the pass above cannot see both brackets: highlight the whole paragraph, item or heading.
  root.querySelectorAll<HTMLElement>('p, li, dd, h1, h2, h3, h4, blockquote').forEach((el) => {
    if (el.closest('.fj, astro-island[ssr]') || el.classList.contains('fj-block')) return;
    if (!opening.test(el.textContent ?? '')) return;
    if (el.querySelector('.fj-mark')) return;
    el.classList.add('fj-block');
    // Its opening "[Placeholder: " and closing "]" get the same spans as a mark's, so the clean
    // view can drop them here too (the simple case: one draft filling the element).
    const texts: Text[] = [];
    const inner = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = inner.nextNode(); n; n = inner.nextNode()) texts.push(n as Text);
    const wrap = (t: Text) => {
      const span = document.createElement('span');
      span.className = 'fj-edge';
      t.replaceWith(span);
      span.append(t);
    };
    const first = texts[0];
    const start = first ? /^\s*\[Placeholder:\s*/.exec(first.data) : null;
    if (!first || !start) return;
    const afterStart = first.splitText(start[0].length);
    wrap(first);
    const last = texts.length > 1 ? texts[texts.length - 1] : afterStart;
    const close = last.data.lastIndexOf(']');
    if (close >= 0 && last.data.slice(close + 1).trim() === '') wrap(last.splitText(close));
  });
  // A paragraph, item or note that holds nothing but asks is flagged, so the clean view does not
  // leave an empty gap where it stood.
  root.querySelectorAll<HTMLElement>('.fj-mark--ask').forEach((ask) => {
    const box = ask.parentElement;
    if (!box || box.classList.contains('fj-askonly')) return;
    const rest = [...box.childNodes].some(
      (n) =>
        !(n instanceof HTMLElement && n.classList.contains('fj-mark--ask')) &&
        (n.textContent ?? '').trim() !== '',
    );
    if (!rest) box.classList.add('fj-askonly');
  });
  // A heading whose words are nothing but asks (an example sermon titled "[Jacob: ...]") would
  // be left as an empty heading, which screen readers announce and axe flags (2026-12-06, once
  // the clean view became the default). Its whole list item or card goes instead, or the
  // heading alone when it stands by itself.
  root.querySelectorAll<HTMLElement>('h1, h2, h3, h4, h5, h6').forEach((h) => {
    if (!h.querySelector('.fj-mark--ask')) return;
    const copy = h.cloneNode(true) as HTMLElement;
    copy.querySelectorAll('.fj-mark--ask').forEach((m) => m.remove());
    if ((copy.textContent ?? '').trim() !== '') return;
    (h.closest<HTMLElement>('li, article') ?? h).classList.add('fj-askonly');
  });
}
