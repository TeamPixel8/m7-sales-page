/**
 * Lead form behaviour: inline validation, one submission at a time, and a
 * redirect to the thank-you page only after the server confirms delivery.
 */
import { getConfig, uuid, writeStore } from './config';
import { hasConsent } from './consent';
import { getAttribution, getMetaIds } from './attribution';
import { track } from './tracking';
import { LEAD_KEY } from './thank-you';
import { validateField, validateLead, type LeadErrors, type LeadFields } from '../lib/validation';

const FIELD_NAMES: (keyof LeadFields)[] = ['fullName', 'businessName', 'email', 'phone'];
const REQUEST_TIMEOUT_MS = 20000;

export function initForm(): void {
  const form = document.querySelector<HTMLFormElement>('[data-lead-form]');
  if (!form) return;

  // The script takes over validation; without it the browser's own checks apply.
  form.noValidate = true;

  const cfg = getConfig();
  const submit = form.querySelector<HTMLButtonElement>('[data-submit]')!;
  const submitLabel = form.querySelector<HTMLElement>('[data-submit-label]')!;
  const status = form.querySelector<HTMLElement>('[data-form-status]')!;
  const statusText = form.querySelector<HTMLElement>('[data-form-status-text]')!;
  const input = (name: string) => form.elements.namedItem(name) as HTMLInputElement;

  // One id for the life of this form, so a retry can never create a second lead.
  const submissionId = uuid();
  const renderedAt = Date.now();
  let busy = false;
  let started = false;
  let turnstileToken = '';

  const setError = (name: keyof LeadFields, message?: string) => {
    const el = input(name);
    const error = form.querySelector<HTMLElement>(`#${el.id}-error`)!;
    if (message) {
      el.setAttribute('aria-invalid', 'true');
      error.textContent = message;
      error.hidden = false;
    } else {
      el.removeAttribute('aria-invalid');
      error.textContent = '';
      error.hidden = true;
    }
  };

  const showErrors = (errors: LeadErrors) => {
    FIELD_NAMES.forEach((name) => setError(name, errors[name]));
    const first = FIELD_NAMES.find((name) => errors[name]);
    if (first) input(first).focus();
  };

  const showStatus = (kind: 'generic' | 'unconfigured' | null) => {
    status.hidden = kind === null;
    if (kind) statusText.textContent = `${status.dataset[kind]} `;
  };

  const setBusy = (value: boolean) => {
    busy = value;
    form.dataset.state = value ? 'submitting' : 'idle';
    submit.setAttribute('aria-disabled', String(value));
    submitLabel.textContent = (value ? submitLabel.dataset.busy : submitLabel.dataset.idle) || '';
  };

  // --- Field-level feedback: check on leaving a field, clear while fixing it.
  FIELD_NAMES.forEach((name) => {
    const el = input(name);
    el.addEventListener('blur', () => {
      if (el.value.trim()) setError(name, validateField(name, el.value));
    });
    el.addEventListener('input', () => {
      if (el.getAttribute('aria-invalid') === 'true' && !validateField(name, el.value)) setError(name);
    });
  });

  // --- First interaction: report the start and load spam protection if set up.
  form.addEventListener('focusin', () => {
    if (started) return;
    started = true;
    track('form_start', { form_id: 'year_end_health_check' });
    if (cfg.turnstileSiteKey) loadTurnstile();
  });

  function loadTurnstile(): void {
    const holder = form!.querySelector<HTMLElement>('[data-turnstile]');
    if (!holder) return;
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.async = true;
    s.addEventListener('load', () => {
      holder.hidden = false;
      window.turnstile?.render(holder, {
        sitekey: cfg.turnstileSiteKey,
        theme: 'dark',
        callback: (token: string) => (turnstileToken = token),
        'expired-callback': () => (turnstileToken = ''),
      });
    });
    document.head.appendChild(s);
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (busy) return;

    const raw = Object.fromEntries(FIELD_NAMES.map((name) => [name, input(name).value]));
    const { values, errors } = validateLead(raw);
    showStatus(null);

    if (Object.keys(errors).length) {
      showErrors(errors);
      track('form_error', { form_id: 'year_end_health_check', error_fields: Object.keys(errors).join(',') });
      return;
    }
    showErrors({});
    setBusy(true);

    const consented = hasConsent();
    const payload = {
      ...values,
      website: input('website').value,
      submissionId,
      renderedAt,
      consent: { marketing: consented },
      attribution: getAttribution(),
      meta: consented ? getMetaIds() : {},
      pageUrl: window.location.origin + window.location.pathname,
      turnstileToken,
    };

    let redirecting = false;
    try {
      const response = await fetch(cfg.leadEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout ? AbortSignal.timeout(REQUEST_TIMEOUT_MS) : undefined,
      });
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        eventId?: string;
        duplicate?: boolean;
        errors?: LeadErrors;
        code?: string;
      };

      if (response.ok && data.ok === true) {
        // The server has the lead. Hand the conversion to the thank-you page.
        writeStore('session', LEAD_KEY, JSON.stringify({ eventId: data.eventId, duplicate: Boolean(data.duplicate), at: Date.now() }));
        redirecting = true;
        window.location.assign(cfg.thankYouPath);
        return;
      }

      if (response.status === 422 && data.errors) showErrors(data.errors);
      else showStatus(data.code === 'not_configured' ? 'unconfigured' : 'generic');
    } catch {
      showStatus('generic');
    } finally {
      if (!redirecting) setBusy(false);
    }
  });
}
