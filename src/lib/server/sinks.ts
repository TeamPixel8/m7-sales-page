/**
 * Where a lead goes once it has passed validation. A lead counts as received
 * only when at least one of these confirms it.
 *
 *   email    Resend (https://resend.com). Every inquiry goes to M7's sales
 *            inbox (DEFAULT_NOTIFY_TO below) unless LEAD_NOTIFY_TO names
 *            other recipients. Needs RESEND_API_KEY and LEAD_NOTIFY_FROM.
 *   webhook  Any HTTPS endpoint: a CRM, Zapier, Make, a Google Sheet script.
 *            Needs LEAD_WEBHOOK_URL. Signed with LEAD_WEBHOOK_SECRET if set.
 *   file     Appends to a local file. For development and Node hosts with a
 *            persistent disk only. Needs LEAD_FILE_STORE.
 *
 * If none of those takes the lead, a form-to-email service can (see
 * browserRelay below): Formspree (FORMSPREE_FORM_ID) or Web3Forms
 * (WEB3FORMS_ACCESS_KEY). Both forward the form straight to an inbox with no
 * sending domain to set up, and both expect it to come from the visitor's browser.
 */
import { env, envList } from './env';
import { escapeHtml, type Lead } from './lead';

export type SinkStatus = 'delivered' | 'failed' | 'not_configured';
export interface SinkResult {
  sink: 'email' | 'webhook' | 'file';
  status: SinkStatus;
  detail?: string;
}

const TIMEOUT_MS = 8000;

/** Where inquiries go when LEAD_NOTIFY_TO is not set. Server-side only. */
export const DEFAULT_NOTIFY_TO = ['sales@m7tax.com'];

/**
 * The Formspree form inquiries go to when FORMSPREE_FORM_ID is not set: the
 * letters after formspree.io/f/. It is the form's public address, not a secret.
 * Which inbox it emails is set in the Formspree dashboard.
 */
export const DEFAULT_FORMSPREE_FORM = '';

/** POST with one retry on a network error or 5xx response. */
async function post(url: string, init: RequestInit): Promise<Response> {
  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, { ...init, method: 'POST', signal: AbortSignal.timeout(TIMEOUT_MS) });
      if (res.status < 500) return res;
      lastError = new Error(`HTTP ${res.status}`);
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}

function describe(error: unknown): string {
  return error instanceof Error ? error.message.slice(0, 200) : 'unknown error';
}

const ROWS: [keyof Lead | string, string][] = [
  ['fullName', 'Name'],
  ['businessName', 'Business'],
  ['email', 'Email'],
  ['phoneE164', 'Phone'],
];

function formatReceived(iso: string): string {
  return new Intl.DateTimeFormat('en-CA', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Toronto' }).format(new Date(iso)) + ' ET';
}

function subjectFor(lead: Lead): string {
  return `New health check lead: ${lead.businessName} (${lead.fullName})`;
}

function buildEmail(lead: Lead): { subject: string; html: string; text: string } {
  const rows: [string, string][] = ROWS.map(([key, label]) => [label, String(lead[key as keyof Lead] ?? '')]);
  rows.push(['Received', formatReceived(lead.receivedAt)]);
  const source: [string, string][] = Object.entries(lead.attribution).map(([k, v]) => [k, v]);
  source.push(['Reference', lead.id]);

  const table = (items: [string, string][]) =>
    `<table cellpadding="0" cellspacing="0" style="border-collapse:collapse;width:100%">${items
      .map(
        ([label, value]) =>
          `<tr><td style="padding:8px 16px 8px 0;border-bottom:1px solid #d3ddec;color:#626a80;font-size:13px;white-space:nowrap;vertical-align:top">${escapeHtml(label)}</td><td style="padding:8px 0;border-bottom:1px solid #d3ddec;color:#132348;font-size:15px;word-break:break-word">${escapeHtml(value)}</td></tr>`,
      )
      .join('')}</table>`;

  const html = `<div style="font-family:Inter,Arial,sans-serif;max-width:560px;margin:0 auto;color:#132348">
<p style="font-size:13px;color:#626a80;margin:0 0 4px">Year-end financial health check</p>
<h1 style="font-size:22px;line-height:1.2;margin:0 0 20px">New lead: ${escapeHtml(lead.businessName)}</h1>
${table(rows)}
<h2 style="font-size:14px;margin:28px 0 4px">Where this lead came from</h2>
${table(source)}
<p style="font-size:13px;color:#626a80;margin:24px 0 0">Reply to this email to reach ${escapeHtml(lead.fullName)} directly.</p>
</div>`;

  const text = [
    `New lead: ${lead.businessName}`,
    '',
    ...rows.map(([l, v]) => `${l}: ${v}`),
    '',
    'Where this lead came from',
    ...source.map(([l, v]) => `${l}: ${v}`),
  ].join('\n');

  return { subject: subjectFor(lead), html, text };
}

async function sendEmail(lead: Lead): Promise<SinkResult> {
  const key = env('RESEND_API_KEY');
  const named = envList('LEAD_NOTIFY_TO');
  const to = named.length ? named : DEFAULT_NOTIFY_TO;
  const from = env('LEAD_NOTIFY_FROM');
  if (!key || !from) return { sink: 'email', status: 'not_configured' };

  const { subject, html, text } = buildEmail(lead);
  try {
    const res = await post(env('RESEND_API_URL') || 'https://api.resend.com/emails', {
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        // Resend drops a repeat of the same key, so a retry cannot double-send.
        'Idempotency-Key': `lead-${lead.id}`,
      },
      body: JSON.stringify({ from, to, reply_to: lead.email, subject, html, text }),
    });
    if (res.ok) return { sink: 'email', status: 'delivered' };
    return { sink: 'email', status: 'failed', detail: `HTTP ${res.status}` };
  } catch (error) {
    return { sink: 'email', status: 'failed', detail: describe(error) };
  }
}

async function sendWebhook(lead: Lead): Promise<SinkResult> {
  const url = env('LEAD_WEBHOOK_URL');
  if (!url) return { sink: 'webhook', status: 'not_configured' };

  const body = JSON.stringify({ type: 'lead.created', lead });
  const headers: Record<string, string> = { 'Content-Type': 'application/json', 'X-Lead-Id': lead.id };
  const secret = env('LEAD_WEBHOOK_SECRET');
  if (secret) {
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(body));
    headers['X-Signature-SHA256'] = Array.from(new Uint8Array(signature), (b) => b.toString(16).padStart(2, '0')).join('');
  }

  try {
    const res = await post(url, { headers, body });
    if (res.ok) return { sink: 'webhook', status: 'delivered' };
    return { sink: 'webhook', status: 'failed', detail: `HTTP ${res.status}` };
  } catch (error) {
    return { sink: 'webhook', status: 'failed', detail: describe(error) };
  }
}

async function writeFile(lead: Lead): Promise<SinkResult> {
  const path = env('LEAD_FILE_STORE');
  if (!path) return { sink: 'file', status: 'not_configured' };
  try {
    const fs = await import('node:fs/promises');
    const { dirname } = await import('node:path');
    await fs.mkdir(dirname(path), { recursive: true });
    await fs.appendFile(path, JSON.stringify(lead) + '\n', 'utf8');
    return { sink: 'file', status: 'delivered' };
  } catch (error) {
    return { sink: 'file', status: 'failed', detail: describe(error) };
  }
}

/** What the visitor's browser posts, and where, when it sends the lead itself. */
export interface BrowserRelay {
  url: string;
  body: Record<string, string>;
}

/** Accepts the form's id or its whole address, e.g. "xayzqwer" or "https://formspree.io/f/xayzqwer". */
function formspreeUrl(): string | undefined {
  const form = env('FORMSPREE_FORM_ID') || DEFAULT_FORMSPREE_FORM;
  const id = form.trim().replace(/\/+$/, '').split('/').pop() || '';
  if (!/^[A-Za-z0-9]{4,40}$/.test(id)) return undefined;
  return `${(env('FORMSPREE_API_URL') || 'https://formspree.io/f').replace(/\/+$/, '')}/${id}`;
}

/**
 * Formspree (https://formspree.io) and Web3Forms (https://web3forms.com) email
 * each submission to an inbox and are built to be posted to from a web page.
 * So the lead endpoint checks the lead, then gives the visitor's browser this
 * to send. The form id and the access key are public by design: all either
 * can do is deliver a form to that one inbox.
 *
 * Both use `email` as the reply-to address, so a reply reaches the lead.
 */
export function browserRelay(lead: Lead): BrowserRelay | undefined {
  const details = { Received: formatReceived(lead.receivedAt), ...lead.attribution, Reference: lead.id };

  const formspree = formspreeUrl();
  if (formspree) {
    return {
      url: formspree,
      // `subject`, `name`, `email`, `company` and `phone` are names Formspree gives a meaning to.
      body: { subject: subjectFor(lead), name: lead.fullName, email: lead.email, company: lead.businessName, phone: lead.phoneE164, ...details },
    };
  }

  const key = env('WEB3FORMS_ACCESS_KEY');
  if (key) {
    return {
      url: env('WEB3FORMS_API_URL') || 'https://api.web3forms.com/submit',
      body: {
        access_key: key,
        subject: subjectFor(lead),
        from_name: 'M7 health check page',
        name: lead.fullName,
        email: lead.email,
        Business: lead.businessName,
        Phone: lead.phoneE164,
        ...details,
      },
    };
  }
  return undefined;
}

export async function deliverLead(lead: Lead): Promise<SinkResult[]> {
  return Promise.all([sendEmail(lead), sendWebhook(lead), writeFile(lead)]);
}
