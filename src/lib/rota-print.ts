// Safe to edit by hand (the words especially)
// =============================================================================
// rota-print - "Print this month": one service's month for the noticeboard
// (FBC Auburn, 2026-12-13)
// =============================================================================
// A whole HTML page, built here (pure, so church-rota.test.ts can read it) and
// returned by GET /api/studio/rota/?print=1&service=ID&month=YYYY-MM. The Rota tool
// opens it in a new window and opens the browser's Print box (no script in the page,
// so the Studio's Content Security Policy has nothing to object to).
//
// Names and jobs ONLY: never an email, a phone number, a status word or a note. A
// person who said they can't make it, or a spot nobody has, prints as a blank line
// to write a name on. Light only (rule 3), colors from brand.config.json. On a wide
// screen and on paper it is a table (dates across, jobs down); under 640px it is one
// short list per date, so a phone never scrolls sideways.
// =============================================================================

import brandConfig from '../../brand/brand.config.json' with { type: 'json' };
import {
  dateLabel,
  isServing,
  monthLabel,
  roleOn,
  shortDate,
  shortDay,
  sortRoles,
  timeLabel,
  type Occurrence,
  type RotaPerson,
  type RotaRole,
  type RotaService,
  type RotaSlot,
} from './church-rota.ts';

const light = brandConfig.palette.light;
const theme = brandConfig.palette.theme;

const esc = (v: string) =>
  v
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export interface PrintInput {
  siteName: string;
  service: RotaService;
  month: string;
  occurrences: readonly Occurrence[];
  roles: readonly RotaRole[];
  off: ReadonlySet<string>;
  slots: readonly RotaSlot[];
  people: readonly RotaPerson[];
}

/** Per job and date, the names serving (in position order). Pure, for the page and the tests. */
export function printRows(input: Omit<PrintInput, 'siteName' | 'month'>): {
  role: RotaRole;
  names: string[][];
}[] {
  const nameOf = new Map(input.people.map((p) => [p.id, p.name]));
  return sortRoles(
    input.roles.filter((r) => r.active && roleOn(input.off, input.service.id, r.id)),
  ).map((role) => ({
    role,
    names: input.occurrences.map((o) =>
      input.slots
        .filter(
          (s) =>
            s.date === o.date &&
            s.serviceId === input.service.id &&
            s.roleId === role.id &&
            s.contactId !== null &&
            isServing(s.status),
        )
        .sort((a, b) => a.position - b.position)
        .map((s) => nameOf.get(s.contactId as number) ?? '')
        .filter(Boolean),
    ),
  }));
}

export function renderRotaPrint(input: PrintInput): string {
  const rows = printRows(input);
  const title = `${input.service.name}: ${monthLabel(input.month)}`;
  const time = timeLabel(input.service.time);
  const occs = input.occurrences;
  const blank = '<span class="blank" aria-label="Open"></span>';
  const cell = (names: string[], needed: number) => {
    const lines = names.map((n) => `<span class="name">${esc(n)}</span>`);
    while (lines.length < needed) lines.push(blank);
    return lines.join('');
  };
  const table = occs.length
    ? `<table><thead><tr><th scope="col">Job</th>${occs
        .map(
          (o) =>
            `<th scope="col"><span class="d">${esc(shortDay(o.date))}</span> ${esc(shortDate(o.date))}</th>`,
        )
        .join('')}</tr></thead><tbody>${rows
        .map(
          (r) =>
            `<tr><th scope="row">${esc(r.role.name)}</th>${r.names
              .map((n) => `<td>${cell(n, r.role.needed)}</td>`)
              .join('')}</tr>`,
        )
        .join('')}</tbody></table>`
    : '';
  const lists = occs
    .map(
      (o, i) =>
        `<section class="day"><h2>${esc(dateLabel(o.date))}</h2><dl>${rows
          .map((r) => `<dt>${esc(r.role.name)}</dt><dd>${cell(r.names[i], r.role.needed)}</dd>`)
          .join('')}</dl></section>`,
    )
    .join('');
  const empty = occs.length ? '' : '<p class="quiet">This service does not meet this month.</p>';
  const css = `:root{color-scheme:light}
*{box-sizing:border-box}
body{margin:0;background:${light['--background']};color:${light['--foreground']};font:16px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main{max-width:1100px;margin:0 auto;padding:28px 24px 40px}
.kicker{margin:0 0 4px;font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:${light['--primary']}}
h1{margin:0;font-family:Georgia,"Times New Roman",serif;font-weight:400;font-size:clamp(26px,4vw,36px);line-height:1.15;color:${theme['--color-accent']};overflow-wrap:anywhere}
.sub{margin:6px 0 20px;color:${light['--muted-foreground']};overflow-wrap:anywhere}
table{width:100%;border-collapse:collapse;table-layout:fixed;background:${light['--card']}}
th,td{border:1px solid ${light['--border']};padding:8px 10px;text-align:left;vertical-align:top}
thead th{font-weight:700;font-size:14px;background:${theme['--color-bg-soft']}}
thead th .d{display:block;font-weight:500;color:${light['--muted-foreground']};font-size:12.5px}
tbody th{width:140px;font-weight:700;font-size:14.5px}
.name{display:block;font-size:15px;overflow-wrap:anywhere}
.blank{display:block;height:1.35em;border-bottom:1px solid ${light['--border']};margin-bottom:4px}
.days{display:none}
.day{margin:0 0 16px;padding:14px 16px;border:1px solid ${light['--border']};border-radius:10px;background:${light['--card']}}
.day h2{margin:0 0 8px;font-family:Georgia,"Times New Roman",serif;font-weight:400;font-size:19px;color:${theme['--color-accent']}}
dl{margin:0;display:grid;grid-template-columns:minmax(0,9rem) minmax(0,1fr);gap:6px 12px}
dt{font-weight:700;font-size:14.5px;overflow-wrap:anywhere}
dd{margin:0;min-width:0}
.quiet{color:${light['--muted-foreground']}}
footer{margin-top:20px;font-size:13px;color:${light['--muted-foreground']}}
@media (max-width:640px){main{padding:20px 16px 32px}table{display:none}.days{display:block}}
@media (max-width:360px){dl{grid-template-columns:minmax(0,1fr)}dd{margin-bottom:6px}}
@media print{body{background:#fff}main{max-width:none;padding:0}table{display:table}.days{display:none}thead th{background:#f3f3f3}@page{size:landscape;margin:12mm}}`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${esc(title)} | ${esc(input.siteName)}</title><style>${css}</style></head><body><main><p class="kicker">Serving rota</p><h1>${esc(title)}</h1><p class="sub">${esc(input.siteName)}${time ? `. ${esc(input.service.name)} at ${esc(time)}` : ''}. A blank line means we still need someone.</p>${table}<div class="days">${lists}</div>${empty}<footer>Can't make your date? Let the church office know as soon as you can. Thank you for serving.</footer></main></body></html>`;
}
