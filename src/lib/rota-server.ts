// Foundation, edit with care
// =============================================================================
// rota-server - the Worker's side of the serving rota's reminders (FBC Auburn, 2026-12-13)
// =============================================================================
// One place that turns the Worker's settings into src/lib/studio-rota.ts's
// ReminderDeps, shared by "Send reminders now" (/api/studio/rota/) and the
// Thursday cron (src/auburn-worker.ts, runScheduledReminders below):
//   - the sender: pickMailer through workerMailer (mail-env.ts), the same email
//     backbone as the newsletter and RSVPs (OPERATIONS.md "Email");
//   - MAIL_SECRET (32+ characters) signs the Accept / Can't make it links;
//   - replies go to MAIL_REPLY_TO, else CONTACT_TO;
//   - the service times come from Church facts (getChurchFacts, then dayPlan for
//     that Sunday, so "A different Sunday" changes are in the email).
// Any one of the first two missing: reminders are off (null), and the Rota tool
// says so. Everything else in the rota still works.
// =============================================================================
import { site } from '@/data/site';
import { getChurchFacts } from '@/lib/church-data';
import { dayPlan } from '@/lib/church-facts';
import { mailEnv, workerMailer } from '@/lib/mail-env';
import { secretUsable } from '@/lib/mail-token';
import type { D1Database } from '@/lib/mail-db';
import { cronSunday, hasRota, sendReminders, type ReminderDeps } from '@/lib/studio-rota';

/** The reminder settings, or null when reminders cannot go out. */
export function reminderDeps(origin: string): Omit<ReminderDeps, 'db'> | null {
  const e = mailEnv();
  const { mailer } = workerMailer(e);
  if (!mailer || !secretUsable(e.MAIL_SECRET)) return null;
  return {
    mailer,
    secret: e.MAIL_SECRET,
    origin,
    replyTo: (e.MAIL_REPLY_TO || e.CONTACT_TO || '').trim() || undefined,
    siteName: site.name,
    servicesFor: async (date) => {
      const facts = await getChurchFacts().catch(() => null);
      return facts ? dayPlan(facts, date).services : [];
    },
  };
}

/**
 * The Thursday run: reminders for the coming Sunday. Links point at the site's own
 * address (site.url). Quiet when the rota or email is not set up; idempotent, so a
 * retried cron sends nothing twice.
 */
export async function runScheduledReminders(now: Date): Promise<void> {
  const db = (mailEnv() as { CONTACT_DB?: D1Database }).CONTACT_DB;
  const date = cronSunday(now);
  if (!db || !date) return;
  if (!(await hasRota(db).catch(() => false))) return;
  const deps = reminderDeps(site.url);
  if (!deps) {
    console.log('[rota] reminders are off (no email provider or MAIL_SECRET)');
    return;
  }
  await sendReminders({ ...deps, db }, date, now.toISOString());
}
