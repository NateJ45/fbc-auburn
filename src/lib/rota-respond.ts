// Safe to edit by hand (the words especially)
// =============================================================================
// rota-respond - the volunteer's "Yes, I'll be there" / "Can't make it" page
// (FBC Auburn, 2026-12-13)
// =============================================================================
// /api/rota/respond/?t=<signed link>&a=accept|decline, from the reminder email
// (src/lib/studio-rota.ts sendReminders). No sign-in: the signed, expiring link is
// the proof (src/lib/church-rota.ts readRotaToken), and it only ever answers for
// the one slot it names, and only while that slot is still the reader's (the
// nonce changes when the slot is given to someone else). A link for a spot that has
// since gone to someone else says so kindly (410) instead of a bare "expired".
//
// GET shows the role, the date and two buttons, and changes nothing, so a mail
// scanner that opens the link cannot answer for anyone. The buttons POST the same
// link; only then does the slot change. A "Can't make it" clears the Inbox's
// status for that slot so it arrives as New (studio-inbox.ts, kind "rota").
//
// The page shows the reader's own first name, role and date, and nothing about
// anyone else on the rota. Light only (rule 3), colors from brand.config.json.
// =============================================================================

import brandConfig from '../../brand/brand.config.json' with { type: 'json' };
import type { D1Database } from './mail-db.ts';
import {
  isRespondAction,
  planRespond,
  readRotaToken,
  dateLabel,
  serviceAt,
  type RespondAction,
  type RotaSlotRow,
} from './church-rota.ts';
import { clearInboxState, hasRota } from './studio-rota.ts';

export interface RespondDeps {
  db: D1Database | null;
  /** MAIL_SECRET, already checked as usable, or null. */
  secret: string | null;
  siteName: string;
  now?: () => Date;
}

const light = brandConfig.palette.light;
const theme = brandConfig.palette.theme;

const esc = (v: string) =>
  v
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

function page(siteName: string, title: string, inner: string, status = 200): Response {
  const css = `:root{color-scheme:light;--bg:${light['--background']};--card:${light['--card']};--ink:${light['--foreground']};--muted:${light['--muted-foreground']};--line:${light['--border']};--brick:${light['--primary']};--on-brick:${light['--primary-foreground']};--brown:${theme['--color-accent']}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
header{background:var(--brown);color:var(--bg);padding:16px 20px;font-family:Georgia,"Times New Roman",serif;font-size:18px}
header span{display:block;max-width:34rem;margin:0 auto;overflow-wrap:anywhere}
main{max-width:34rem;margin:0 auto;padding:32px 20px 48px}
.card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:24px 20px}
.label{margin:0 0 4px;font-size:14px;font-weight:700;color:var(--brick)}
h1{margin:0 0 16px;font-family:Georgia,"Times New Roman",serif;font-weight:400;font-size:1.7rem;line-height:1.2;color:var(--brown)}
p{margin:0 0 16px;overflow-wrap:anywhere}
dl{margin:0 0 20px;padding:12px 0;border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
dt{font-size:14px;color:var(--muted)}
dd{margin:0 0 8px;font-weight:600;overflow-wrap:anywhere}
dd:last-child{margin-bottom:0}
form{margin:0}
.actions{display:flex;flex-wrap:wrap;gap:12px}
button{min-height:48px;padding:10px 22px;border-radius:8px;font:inherit;font-weight:600;cursor:pointer}
.yes{border:1px solid var(--brick);background:var(--brick);color:var(--on-brick)}
.no{border:1px solid var(--line);background:var(--card);color:var(--ink)}
button:focus-visible{outline:3px solid var(--brown);outline-offset:3px}
.quiet{font-size:15px;color:var(--muted)}`;
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${esc(title)} | ${esc(siteName)}</title><style>${css}</style></head><body><header><span>${esc(siteName)}</span></header><main><div class="card"><p class="label">Serving rota</p><h1>${esc(title)}</h1>${inner}</div></main></body></html>`;
  return new Response(html, {
    status,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store',
      'referrer-policy': 'no-referrer',
      'x-robots-tag': 'noindex',
    },
  });
}

interface SlotView extends Pick<
  RotaSlotRow,
  'id' | 'service_date' | 'contact_id' | 'status' | 'token_nonce'
> {
  role_name: string;
  person_name: string | null;
  service_name: string;
  service_time: string;
}

const details = (s: SlotView) =>
  `<dl><dt>Your role</dt><dd>${esc(s.role_name)}</dd><dt>When</dt><dd>${esc(dateLabel(s.service_date))}<br>${esc(serviceAt(s.service_name, s.service_time))}</dd></dl>`;

function buttons(token: string, preferred: RespondAction | null): string {
  const yes = `<form method="post"><input type="hidden" name="t" value="${esc(token)}"><input type="hidden" name="a" value="accept"><button class="${preferred === 'decline' ? 'no' : 'yes'}" type="submit">Yes, I'll be there</button></form>`;
  const no = `<form method="post"><input type="hidden" name="t" value="${esc(token)}"><input type="hidden" name="a" value="decline"><button class="${preferred === 'decline' ? 'yes' : 'no'}" type="submit">I can't make it</button></form>`;
  return `<div class="actions">${preferred === 'decline' ? no + yes : yes + no}</div>`;
}

const GONE =
  '<p>This link no longer works. It may be past the date, or the rota has changed since it was sent.</p><p class="quiet">If you are not sure whether you are serving, reply to the reminder email and the church will let you know.</p>';

const MOVED =
  '<p>The rota has changed since this email went out, and this spot is no longer down to you. Thank you for being willing. There is nothing more you need to do.</p><p class="quiet">If you think that is a mistake, reply to the reminder email and the church will sort it out.</p>';

const answer = (name: string, outcome: { kind: string }) =>
  outcome.kind === 'moved'
    ? page(name, 'This spot has been covered', MOVED, 410)
    : page(name, 'This link has expired', GONE, 410);

/** GET: the slot and two buttons. POST: the answer. */
export async function handleRotaRespond(request: Request, deps: RespondDeps): Promise<Response> {
  const name = deps.siteName;
  if (request.method !== 'GET' && request.method !== 'POST')
    return page(name, 'Not allowed', '<p>Open the link from the email.</p>', 405);
  if (!deps.db || !deps.secret)
    return page(name, 'Not switched on', '<p>The website cannot take rota answers yet.</p>', 503);

  let token: unknown;
  let action: unknown;
  if (request.method === 'GET') {
    const q = new URL(request.url).searchParams;
    token = q.get('t');
    action = q.get('a');
  } else {
    const form = await request.formData().catch(() => null);
    token = form?.get('t');
    action = form?.get('a');
  }

  const nowMs = (deps.now ?? (() => new Date()))().getTime();
  const link = await readRotaToken(deps.secret, token, nowMs);
  if (!link) return page(name, 'This link has expired', GONE, 410);

  try {
    if (!(await hasRota(deps.db)))
      return page(name, 'Not switched on', '<p>The website cannot take rota answers yet.</p>', 503);
    const slot = await deps.db
      .prepare(
        `SELECT s.id, s.service_date, s.contact_id, s.status, s.token_nonce, r.name AS role_name, c.name AS person_name,
                v.name AS service_name, v.time AS service_time
         FROM rota_slots s JOIN rota_roles r ON r.id = s.role_id
         JOIN rota_services v ON v.id = s.service_id
         LEFT JOIN contacts c ON c.id = s.contact_id WHERE s.id = ?`,
      )
      .bind(link.slotId)
      .first<SlotView>();
    const first = (slot?.person_name ?? '').split(/\s+/)[0] ?? '';

    if (request.method === 'GET') {
      // Shown, never changed: the same check as a POST would make, minus the write.
      const check = planRespond(slot, link, 'accept');
      if (check.kind === 'gone' || check.kind === 'moved' || !slot) return answer(name, check);
      const now =
        slot.status === 'accepted'
          ? '<p class="quiet">You have already said yes. You can still change your answer.</p>'
          : slot.status === 'declined'
            ? '<p class="quiet">You have already said you can\'t make it. You can still change your answer.</p>'
            : '';
      return page(
        name,
        first ? `Thanks, ${first}` : 'Thanks for serving',
        `<p>Can you still make it?</p>${details(slot)}${now}${buttons(String(token), isRespondAction(action) ? action : null)}`,
      );
    }

    if (!isRespondAction(action))
      return page(
        name,
        'Pick an answer',
        '<p>Open the link from the email and press one of the two buttons.</p>',
        400,
      );
    const outcome = planRespond(slot, link, action);
    if (outcome.kind === 'gone' || outcome.kind === 'moved' || !slot) return answer(name, outcome);
    if (outcome.kind === 'changed') {
      const at = new Date(nowMs).toISOString();
      const r = await deps.db
        .prepare(
          'UPDATE rota_slots SET status = ?, updated_at = ? WHERE id = ? AND token_nonce = ? AND contact_id IS NOT NULL',
        )
        .bind(outcome.status, at, slot.id, link.nonce)
        .run();
      if ((r.meta?.changes ?? 0) !== 1) return answer(name, { kind: 'moved' });
      await clearInboxState(deps.db, slot.id);
    }
    const again = buttons(String(token), outcome.status === 'accepted' ? 'decline' : 'accept');
    return outcome.status === 'accepted'
      ? page(
          name,
          'See you there',
          `<p>Thank you${first ? `, ${esc(first)}` : ''}. You are down as serving.</p>${details(slot)}<p class="quiet">Plans change? You can still say you can't make it.</p>${again}`,
        )
      : page(
          name,
          'Thanks for letting us know',
          `<p>We will find someone else. Thank you for telling us.</p>${details(slot)}<p class="quiet">Pressed it by mistake? You can still say yes.</p>${again}`,
        );
  } catch {
    return page(
      name,
      'Something went wrong',
      '<p>The website could not take your answer just now. Try the link again in a few minutes.</p>',
      502,
    );
  }
}
