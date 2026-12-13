// scaffold-file: faq
// Safe to edit by hand
// React island wrapping shadcn Accordion. Renders FAQs either flat (Process page,
// where each item is scoped to alsoShowOnProcessPage) or grouped by category
// (FAQ page, where categoryOrder determines section order).
//
// `type="multiple"` lets visitors keep several questions open at once — the right
// UX for FAQ pages. The shadcn primitive handles ARIA semantics (Disclosure pattern)
// and keyboard nav for free.
//
// Hydrate with client:visible — FAQ is below-the-fold on every page that uses it.

import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from '@/components/ui/accordion';
import { useEffect, useState } from 'react';
import PortableText from '@/components/PortableText';
import { anchorSlug } from '@/lib/section-anchors';

interface FaqItem {
  question?: string;
  answer?: any;
  category?: string;
  displayOrder?: number;
}

interface Props {
  faqs?: FaqItem[] | null;
  /** When provided, group items by category in this order. Omit for a single flat list. */
  categoryOrder?: string[] | null;
  /** Stable id prefix so multiple FaqAccordion instances on a page don't collide. */
  idPrefix?: string;
}

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Each question's heading id, from its words (copy-link headings, 2026-12-13): "Where do I park?"
 * is #where-do-i-park. anchorSlug drops the preview's stega first, so the ids match the live page;
 * a repeat on the same list takes "-2".
 */
function questionIds(items: FaqItem[]): Map<FaqItem, string> {
  const seen = new Set<string>();
  const out = new Map<FaqItem, string>();
  for (const item of items) {
    const base = anchorSlug(item.question ?? '');
    if (!base) continue;
    let id = base;
    for (let n = 2; seen.has(id); n += 1) id = `${base}-${n}`;
    seen.add(id);
    out.set(item, id);
  }
  return out;
}

export default function FaqAccordion({ faqs, categoryOrder, idPrefix = 'faq' }: Props) {
  const list = (faqs ?? []).filter((f) => f?.question);
  // Which questions are open. A link to a question (#where-do-i-park) opens it, on arrival and
  // when the address's #anchor changes later (a copied link pasted into the same tab).
  const [open, setOpen] = useState<string[]>([]);
  const ids = questionIds(list);
  useEffect(() => {
    const openFromHash = () => {
      const hash = decodeURIComponent(window.location.hash.slice(1));
      if (!hash) return;
      for (const [, id] of ids) {
        if (id === hash) setOpen((prev) => (prev.includes(id) ? prev : [...prev, id]));
      }
    };
    openFromHash();
    window.addEventListener('hashchange', openFromHash);
    return () => window.removeEventListener('hashchange', openFromHash);
    // The ids come from the props, which never change after the island hydrates.
  }, []);
  if (list.length === 0) return null;

  // Group by category. Falls back to a single "All" bucket when no categoryOrder is given.
  const grouped = new Map<string, FaqItem[]>();
  for (const item of list) {
    const key = item.category ?? '__all__';
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key)!.push(item);
  }
  // Sort within each group by displayOrder (stable, ascending).
  for (const [, items] of grouped) {
    items.sort((a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999));
  }

  // Resolve the section order. If categoryOrder is provided, use it; drop any categories
  // that have no matching items, and append any categories present in the data but missing
  // from the order list (so editors can't accidentally hide questions by forgetting to add
  // a category to the order).
  let sections: Array<{ category: string | null; items: FaqItem[] }> = [];
  if (categoryOrder && categoryOrder.length > 0) {
    const orderedKeys = new Set(categoryOrder);
    for (const key of categoryOrder) {
      const items = grouped.get(key);
      if (items && items.length > 0) sections.push({ category: key, items });
    }
    for (const [key, items] of grouped) {
      if (!orderedKeys.has(key) && items.length > 0) {
        sections.push({ category: key, items });
      }
    }
  } else {
    // Flat list — all categories merged. Use a single null-category section.
    const flat = Array.from(grouped.values()).flat();
    sections = [{ category: null, items: flat }];
  }

  return (
    // Phones: 48px between groups (phone polish, 2026-10-24); the section rhythm (88px) from 768px.
    <div className="space-y-section-lg max-md:space-y-[3rem]">
      {sections.map((section, sectionIdx) => {
        const sectionId = section.category
          ? `${idPrefix}-${slugify(section.category)}`
          : `${idPrefix}-section-${sectionIdx}`;
        // A11y notes:
        //   1. When section.category exists we render a visible H2 (one level
        //      below the page H1 — these category labels ARE major page
        //      sections, e.g. "Pricing & Cost", "The Process"). The audit
        //      caught the previous H1→H3 jump.
        //   2. When there's no category (e.g. /process FAQ section) the
        //      heading isn't rendered, so we switch from aria-labelledby
        //      (which would point at a non-existent id) to aria-label. This
        //      fixes the dangling reference the audit flagged on /process.
        const SectionTag = section.category ? 'section' : 'div';
        return (
          //   3. With no category the list is plain markup, not a landmark: the section that
          //      holds it (FaqSection.astro) is already the labelled region, and a second
          //      "Common questions" landmark inside it failed axe landmark-unique on Plan your
          //      visit (audit 2026-10-25, DEV-L3).
          <SectionTag
            key={sectionId}
            {...(section.category ? { 'aria-labelledby': `${sectionId}-heading` } : {})}
          >
            {section.category && (
              <h2
                id={`${sectionId}-heading`}
                className="mb-m font-display text-h3 text-[color:var(--heading-solid)]"
              >
                {section.category}
              </h2>
            )}
            <Accordion
              type="multiple"
              className="border-t border-border-soft"
              value={open}
              onValueChange={setOpen}
            >
              {section.items.map((item, i) => {
                const itemId = ids.get(item) ?? `${sectionId}-item-${i}`;
                return (
                  <AccordionItem
                    key={itemId}
                    value={itemId}
                    className="border-b border-border-soft"
                  >
                    {/* Question text in the display face at the row-title size
                        (--fs-title-sm, 20px), so the question reads as the heading it
                        is. Written as text-[length:...] on purpose: tailwind-merge took
                        the old `text-h3` for a colour and dropped it in favour of
                        `text-foreground`, so the questions rendered at 16px. */}
                    <AccordionTrigger
                      headerId={ids.get(item)}
                      className="py-m text-left font-body text-[1.1875rem] leading-[1.35] font-semibold text-[color:var(--heading-solid)] hover:text-link hover:no-underline"
                    >
                      {item.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-base leading-relaxed text-foreground/85">
                      <PortableText value={item.answer} />
                    </AccordionContent>
                  </AccordionItem>
                );
              })}
            </Accordion>
          </SectionTag>
        );
      })}
    </div>
  );
}
