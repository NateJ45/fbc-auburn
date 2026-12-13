// Foundation, edit with care
// =============================================================================
// rota-server - the Worker's side of the serving rota's reminders (FBC Auburn, 2026-12-13)
// =============================================================================
// One place that turns the Worker's settings into src/lib/studio-rota.ts's
// ReminderDeps, shared by "Send reminders now" (/api/studio/rota/) and the daily
// cron (src/auburn-worker.ts, runScheduledReminders below):
//   - the sender: pickMailer through workerMailer (mail-env.ts), the same email
//     backbone as the newsletter and RSVPs (OPERATIONS.md "Email");
//   - MAIL_SECRET (32+ characters) signs the Accept / Can't make it links;
//   - replies go to MAIL_REPLY_TO, else CONTACT_TO.
// The email names the service and its own time from the Rota's Services list
// (rota_services, 0009), so a Wednesday or one-off service reads right.
// Either of the first two missing: reminders are off (null), and the Rota tool says
// so. Everything else in the rota still works.
// =============================================================================
import { site } from '@/data/site';
import { mailEnv, workerMailer } from '@/lib/mail-env';
import { secretUsable } from '@/lib/mail-token';
import type { D1Database } from '@/lib/mail-db';
import {
  cronDate,
  hasRota,
  readRotaSettings,
  sendReminders,
  type ReminderDeps,
} from '@/lib/studio-rota';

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
  };
}

/**
 * The daily run (14:00 UTC): reminders for every service exactly `remindDays` (the
 * Rota's setting, 3 unless changed) ahead on the church's clock, so Sunday, midweek and
 * one-off services all get theirs. Links point at the site's own address (site.url).
 * Quiet when the rota or email is not set up; idempotent per slot (reminded_at), so a
 * retried cron sends nothing twice.
 */
export async function runScheduledReminders(now: Date): Promise<void> {
  const db = (mailEnv() as { CONTACT_DB?: D1Database }).CONTACT_DB;
  if (!db) return;
  if (!(await hasRota(db).catch(() => false))) return;
  const deps = reminderDeps(site.url);
  if (!deps) {
    console.log('[rota] reminders are off (no email provider or MAIL_SECRET)');
    return;
  }
  const date = cronDate(now, await readRotaSettings(db));
  await sendReminders({ ...deps, db }, date, now.toISOString());
}
