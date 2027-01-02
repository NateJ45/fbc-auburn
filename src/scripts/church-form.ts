// Safe to edit by hand
// The church forms in the browser (moved out of FormBlock.astro on 2026-12-13 so the Prayer note
// block, src/components/builder-blocks/PrayerNoteBlock.astro, draws the same form as a handwritten
// note and posts it the same way). Wires every form[data-cb-form] on the page: asks /api/form/
// whether forms can be delivered yet, checks the answers in the browser, posts them and shows the
// thank-you or the "please email us instead" note. A send that fails (no signal, a server that is
// down) never takes the form or the visitor's words away (2027-01-01): it says so beside the button
// and shows the same note, with the phone and the email, under the form.
//
// form[data-auto-anonymous] (the Prayer note): the name and email lines are optional; with both left
// empty the request is sent without a name, as if "Send this without my name" were ticked.
//
// Without JavaScript (2026-12-13) the same form posts itself to /api/form/ and the browser checks the
// required answers; with it, this script turns the browser's own check off (noValidate) and words
// the problems itself, under each question. A "choose one" question is radio chips now
// (ChoiceChips.astro), so a missing answer says "Please choose one."
import { track } from '@/lib/track';

type Answer = string | boolean | string[];

const show = (el: Element | null, on: boolean) => {
  if (el instanceof HTMLElement) el.hidden = !on;
};

// Runs on every page load, the first and each one the view-transition router swaps in; a form
// already wired is skipped.
function wireForms() {
  for (const form of document.querySelectorAll<HTMLFormElement>('form[data-cb-form]')) {
    if (form.dataset.cbWired) continue;
    form.dataset.cbWired = '1';
    // The markup leaves the browser's own check on for a page without JavaScript; here the script
    // checks instead, so every problem shows at once in the form's own words.
    form.noValidate = true;
    const wrap = form.closest<HTMLElement>('[data-cb-form-wrap]');
    const done = wrap?.querySelector<HTMLElement>('[data-cb-done]') ?? null;
    const unavailable = wrap?.querySelector<HTMLElement>('[data-cb-unavailable]') ?? null;
    const formError = form.querySelector<HTMLElement>('[data-form-error]');
    const id = form.dataset.formId ?? '';
    const renderedAt = Date.now();

    // Has the visitor typed anything yet? Then the form stays, whatever happens.
    const typed = () =>
      [...form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input, textarea')].some(
        (el) => /^(text|email|tel|textarea)$/.test(el.type) && el.name !== 'company' && el.value,
      );
    const notSent = (message: string) => {
      if (formError) {
        formError.textContent = `${message} What you wrote is still here.`;
        formError.hidden = false;
        formError.scrollIntoView({ block: 'nearest' });
      }
      const lead = unavailable?.querySelector('[data-cb-off-lead]');
      if (lead) lead.textContent = 'Or get in touch directly:';
      show(unavailable, true);
    };

    const switchToFallback = () => {
      if (typed()) return notSent('This form cannot send just now.');
      show(form, false);
      show(unavailable, true);
      // One note at a time (site audit, 2026-10-25): with the form off, the prayer privacy note
      // describes a form that is not there, and two boxes stacked.
      show(wrap?.querySelector('[data-cb-prayer-note]') ?? null, false);
    };

    // Can forms be delivered yet? No Worker, no database and no email all mean "not yet".
    fetch(`/api/form/?id=${encodeURIComponent(id)}`, { headers: { Accept: 'application/json' } })
      .then((r) => (r.ok ? r.json() : { ready: false }))
      .then((s: { ready?: boolean }) => {
        if (!s.ready) switchToFallback();
      })
      .catch(switchToFallback);

    // "Only from today on": the earliest date is today on the visitor's own clock (the server
    // checks again on the church's).
    const pad = (n: number) => String(n).padStart(2, '0');
    const d = new Date();
    const today = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    for (const input of form.querySelectorAll<HTMLInputElement>('input[data-not-past]')) {
      input.min = today;
    }

    // "Send without my name" hides the name and email boxes.
    const anon = form.querySelector<HTMLInputElement>('[data-cb-anonymous]');
    anon?.addEventListener('change', () => {
      for (const box of form.querySelectorAll<HTMLElement>('[data-cb-contact]')) {
        box.hidden = anon.checked;
        const input = box.querySelector('input');
        if (input) input.required = !anon.checked;
      }
    });

    const clearErrors = () => {
      for (const p of form.querySelectorAll<HTMLElement>('[data-error-for]')) {
        p.hidden = true;
        p.textContent = '';
        p.closest('.cb-field')?.removeAttribute('data-invalid');
      }
      show(formError, false);
    };

    const showErrors = (errors: Record<string, string>) => {
      let first: HTMLElement | null = null;
      for (const [key, message] of Object.entries(errors)) {
        const p = form.querySelector<HTMLElement>(`[data-error-for="${key}"]`);
        if (!p) {
          if (formError) {
            formError.textContent = message;
            formError.hidden = false;
          }
          continue;
        }
        p.textContent = message;
        p.hidden = false;
        const field = p.closest<HTMLElement>('.cb-field');
        field?.setAttribute('data-invalid', '');
        first ??= field?.querySelector<HTMLElement>('input, select, textarea') ?? null;
      }
      first?.focus();
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearErrors();
      const data = new FormData(form);
      const questions = [...form.querySelectorAll<HTMLElement>('[data-q]')];
      const answers: Answer[] = questions.map((q) => {
        const i = q.dataset.q;
        // Tick any that apply: the ticked choices, as a list.
        if (q.hasAttribute('data-q-multi')) return data.getAll(`q${i}`).map(String);
        const box = q.querySelector<HTMLInputElement>('input[type="checkbox"]');
        return box ? box.checked : String(data.get(`q${i}`) ?? '');
      });

      // The browser's own check first, worded the same way the server words it.
      const local: Record<string, string> = {};
      for (const q of questions) {
        if (!q.hasAttribute('data-q-multi') || !q.hasAttribute('data-required')) continue;
        if (!q.querySelector('input:checked'))
          local[`q${q.dataset.q}`] = 'Please tick at least one.';
      }
      for (const el of form.querySelectorAll<HTMLInputElement>('input, select, textarea')) {
        if (el.closest('[hidden]') || el.name === 'company' || el.checkValidity()) continue;
        const key = el.name;
        if (el.type === 'date' && el.validity.rangeUnderflow)
          local[key] = 'Please pick today or a day after.';
        else if (el.type === 'date' && el.validity.badInput)
          local[key] = 'That date does not look right.';
        else if (el.type === 'date') local[key] = 'Please pick a date.';
        else if (el.type === 'checkbox') local[key] = 'Please check this box to go on.';
        else if (el.type === 'radio') local[key] = 'Please choose one.';
        else if (el.validity.typeMismatch && el.type === 'email')
          local[key] = 'That email address does not look right.';
        else if (key === 'name') local[key] = 'Please tell us your name.';
        else if (key === 'email') local[key] = 'Please give us an email address so we can reply.';
        else local[key] = 'Please answer this question.';
      }
      if (Object.keys(local).length) return showErrors(local);

      // The Prayer note: no name and no email means a request sent without a name.
      const noName =
        form.hasAttribute('data-auto-anonymous') &&
        !String(data.get('name') ?? '').trim() &&
        !String(data.get('email') ?? '').trim();

      const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
      if (button) button.disabled = true;
      try {
        const res = await fetch('/api/form/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            formId: id,
            name: data.get('name') ?? '',
            email: data.get('email') ?? '',
            anonymous: anon?.checked === true || noName,
            answers,
            company: data.get('company') ?? '',
            renderedAt,
            turnstileToken: data.get('cf-turnstile-response') ?? null,
          }),
        });
        const body = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          unavailable?: boolean;
          error?: string;
          errors?: Record<string, string>;
        };
        if (res.ok && body.ok) {
          // The form's name only, never what was typed (PORTS.md card 217).
          track('generate_lead', {
            form_name: form.dataset.trackForm || 'form',
            form_location: 'page_form',
          });
          form.reset();
          show(form, false);
          show(done, true);
          done?.focus();
          return;
        }
        if (body.unavailable || res.status === 404 || res.status === 405) return switchToFallback();
        if (body.errors) return showErrors(body.errors);
        notSent(body.error ?? 'That did not send. Please try again in a minute.');
      } catch {
        notSent('That did not send. Please check your connection and try again in a minute.');
      } finally {
        if (button) button.disabled = false;
      }
    });
  }
}

document.addEventListener('astro:page-load', wireForms);
// A form cloned into the porch modal (the contact panel, 2026-12-14) is wired as it opens.
document.addEventListener('porch:modal-ready', wireForms);
