/**
 * Lead form behaviour: inline validation, one submission at a time, and a
 * redirect to the thank-you page only after delivery is confirmed: by the
 * server, or by the form service (Formspree or Web3Forms) when the server
 * hands the lead to this browser to send.
 */
import { getConfig, uuid, writeStore } from './config';
import { hasConsent } from './consent';
import { getAttribution, getMetaIds } from './attribution';
import { track } from './tracking';
import { LEAD_KEY } from './thank-you';
import { validateField, validateLead, type LeadErrors, type LeadFields } from '../lib/validation';

const FIELD_NAMES: (keyof LeadFields)[] = ['fullName', 'businessName', 'email', 'phone'];
const REQUEST_TIMEOUT_MS = 20000;
const JSON_HEADERS = { 'Content-Type': 'application/json', Accept: 'application/json' };

interface Relay {
  url: string;
  body: Record<string, string>;
}

const timeout = () => (AbortSignal.timeout ? AbortSignal.timeout(REQUEST_TIMEOUT_MS) : undefined);

/**
 * Posts the lead to the form service. True only when the service answers that
 * it has it: Formspree says `ok`, Web3Forms says `success`.
 */
async function sendThroughRelay(relay: Relay): Promise<boolean> {
  try {
    const response = await fetch(relay.url, { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify(relay.body), signal: timeout() });
    const result = (await response.json().catch(() => ({}))) as { ok?: boolean; success?: boolean; errors?: unknown };
    if (response.ok && (result.ok === true || result.success === true)) return true;
    // For whoever is setting the form up: the status and the service's error codes
    // (fixed words such as FORM_NOT_FOUND). Never its free text, which could repeat what the visitor typed.
    const codes = (Array.isArray(result.errors) ? result.errors : [])
      .map((e) => String((e as { code?: unknown })?.code ?? ''))
      .filter((code) => /^[A-Z0-9_]{2,40}$/.test(code));
    console.warn(`Lead form: the form service answered ${response.status} ${codes.join(' ')}`.trim());
    return false;
  } catch {
    return false;
  }
}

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
      const response = await fetch(cfg.leadEndpoint, { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify(payload), signal: timeout() });
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        eventId?: string;
        duplicate?: boolean;
        errors?: LeadErrors;
        code?: string;
        relay?: Relay;
        receipt?: string;
      };

      // The lead has arrived. Hand the conversion to the thank-you page.
      const finish = (duplicate: boolean) => {
        writeStore('session', LEAD_KEY, JSON.stringify({ eventId: data.eventId, duplicate, at: Date.now() }));
        redirecting = true;
        window.location.assign(cfg.thankYouPath);
      };

      if (response.ok && data.ok === true) {
        finish(Boolean(data.duplicate));
        return;
      }

      if (response.status === 202 && data.code === 'relay' && data.relay) {
        // The server has checked the lead but does not send it: this browser does.
        if (await sendThroughRelay(data.relay)) {
          // Let the server record it. The visitor has succeeded whatever comes of
          // this, so it is not waited for; keepalive lets it finish after the page changes.
          fetch(cfg.leadEndpoint, { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify({ ...payload, receipt: data.receipt }), keepalive: true }).catch(() => undefined);
          finish(false);
          return;
        }
        showStatus('generic');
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
