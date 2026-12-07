/**
 * POST /api/lead
 *
 * Receives the health check form. The response is `{ ok: true }` only after a
 * delivery channel has confirmed it holds the lead; the browser shows the
 * thank-you page on nothing less.
 *
 *   200 { ok: true, id, eventId, duplicate? }
 *   202 { code: 'relay', relay, receipt }  checked, but the browser must send it (Formspree, Web3Forms)
 *   400 bad request   403 wrong origin or bad receipt   413 too large
 *   422 { ok: false, errors }             validation failed
 *   429 too many requests
 *   502 { code: 'delivery_failed' }       every configured channel failed
 *   503 { code: 'not_configured' }        no delivery channel is set up
 */
import type { APIRoute } from 'astro';
import { env, envList } from '../../lib/server/env';
import { checkReceipt, findDuplicate, isRateLimited, issueReceipt, looksAutomated, rememberDelivered, sha256, verifyTurnstile } from '../../lib/server/guard';
import { sanitizeAttribution, type Lead } from '../../lib/server/lead';
import { browserRelay, deliverLead } from '../../lib/server/sinks';
import { sendMetaLead } from '../../lib/server/meta';
import { normalizePhone, validateLead } from '../../lib/validation';
import { brand } from '../../config/campaign';

export const prerender = false;

const MAX_BODY_BYTES = 16 * 1024;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const THANK_YOU = '/thank-you/';

function json(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

/** Logs carry the submission id and outcomes only. Never names, emails or phone numbers. */
function log(level: 'info' | 'error', record: Record<string, unknown>): void {
  console[level](JSON.stringify({ scope: 'lead', ...record }));
}

/**
 * Refuses posts made from another website. The page and this endpoint share an
 * origin, so the browser's own account of where the request came from decides.
 */
function originAllowed(request: Request): boolean {
  // Sent by current browsers on secure origins.
  if (request.headers.get('sec-fetch-site') === 'same-origin') return true;

  const origin = request.headers.get('origin');
  if (!origin) return request.headers.get('sec-fetch-site') === null; // server-to-server calls and old browsers send neither
  try {
    const host = new URL(origin).host;
    // Behind a proxy the URL Astro reports can differ from the public host, so compare against the host the browser addressed too.
    const candidates = [new URL(request.url).host, request.headers.get('host'), request.headers.get('x-forwarded-host')];
    if (candidates.includes(host)) return true;
    return envList('ALLOWED_ORIGINS').some((allowed) => allowed.replace(/\/$/, '') === origin);
  } catch {
    return false;
  }
}

/**
 * Shown only when the form was posted without JavaScript and could not be
 * accepted. With JavaScript the form reports problems in place.
 */
function plainErrorPage(status: number, code: string): Response {
  const invalid = status === 422 || status === 400;
  const title = invalid ? 'Please check your details' : 'We could not send your request';
  const body = invalid
    ? 'Some details are missing or do not look right. Go back, check each field and send the form again.'
    : 'Your details were not sent. Go back and try again, or call us and we will book your health check by phone.';
  const html = `<!doctype html><html lang="en-CA"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title} | ${brand.name}</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#132348;color:#fff;font:17px/1.5 Inter,system-ui,-apple-system,"Segoe UI",Arial,sans-serif}main{max-width:34rem;padding:2rem 1.25rem}h1{margin:0 0 .75rem;font-size:2rem;line-height:1.1;letter-spacing:-.03em}p{margin:0 0 1.5rem;color:#cfd6e6}a{color:#fff;font-weight:600}a.b{display:inline-block;margin-right:1rem;padding:.9rem 1.4rem;border-radius:8px;background:#ee8415;color:#132348;text-decoration:none}</style></head>
<body><main><h1>${title}</h1><p>${body}</p><a class="b" href="/#claim">Back to the form</a><a href="${brand.phoneHref}">${brand.phoneDisplay}</a></main></body></html>`;
  return new Response(html, {
    status,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Lead-Error': code },
  });
}

export const POST: APIRoute = async ({ request, clientAddress }) => {
  const isForm = !(request.headers.get('content-type') || '').includes('application/json');
  // Without JavaScript the browser posts the form directly: success redirects to
  // the thank-you page, anything else gets a plain page that says what happened.
  const respond = (status: number, body: Record<string, unknown>) => {
    if (!isForm) return json(status, body);
    if (body.ok) return new Response(null, { status: 303, headers: { Location: THANK_YOU, 'Cache-Control': 'no-store' } });
    return plainErrorPage(status, String(body.code || 'invalid'));
  };

  if (!originAllowed(request)) return respond(403, { ok: false, code: 'forbidden' });

  // --- Read and parse -------------------------------------------------------
  let input: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) return respond(413, { ok: false, code: 'too_large' });
    input = isForm ? Object.fromEntries(new URLSearchParams(raw)) : JSON.parse(raw);
    if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('not an object');
  } catch {
    return respond(400, { ok: false, code: 'bad_request' });
  }

  let ip = 'unknown';
  try {
    ip = clientAddress;
  } catch {
    /* not provided by this host */
  }
  const userAgent = (request.headers.get('user-agent') || '').slice(0, 500);
  const id = typeof input.submissionId === 'string' && UUID.test(input.submissionId) ? input.submissionId.toLowerCase() : crypto.randomUUID();

  // --- Spam -----------------------------------------------------------------
  // Automated submissions get a normal-looking success so they learn nothing; no lead is created.
  if (looksAutomated(input)) {
    log('info', { id, outcome: 'dropped_as_automated' });
    return respond(200, { ok: true, id, eventId: id, duplicate: true });
  }
  // A browser that has just sent the lead itself comes back with the receipt it was given (see "Deliver").
  const confirming = !isForm && typeof input.receipt === 'string';
  if (!confirming && isRateLimited(ip)) return respond(429, { ok: false, code: 'rate_limited' });

  // --- Validate ---------------------------------------------------------------
  const { values, errors } = validateLead(input);
  if (Object.keys(errors).length) return respond(422, { ok: false, code: 'invalid', errors });

  const phoneE164 = normalizePhone(values.phone)!;
  const contact = await sha256(`${values.email}|${phoneE164}`);
  // Receipts are signed with a secret every server instance shares. The Conversions
  // API token is the one that matters: confirming a lead is what sends that event.
  const receiptSecret = env('META_CAPI_TOKEN');
  if (confirming && !(await checkReceipt(input.receipt, id, contact, receiptSecret))) {
    return respond(403, { ok: false, code: 'forbidden' });
  }

  // A valid receipt means this lead already passed the check below, and a token only works once.
  const turnstileSecret = env('TURNSTILE_SECRET_KEY');
  if (!confirming && turnstileSecret && !(await verifyTurnstile(turnstileSecret, String(input.turnstileToken || ''), ip))) {
    return respond(422, { ok: false, code: 'verification_failed', errors: {} });
  }

  // --- Duplicates -------------------------------------------------------------
  const duplicateKeys = [`id:${id}`, `contact:${contact}`];
  const existing = findDuplicate(duplicateKeys);
  if (existing) {
    log('info', { id, outcome: 'duplicate', of: existing });
    return respond(200, { ok: true, id: existing, eventId: existing, duplicate: true });
  }

  // --- Deliver ----------------------------------------------------------------
  const consent = input.consent as { marketing?: unknown } | undefined;
  const lead: Lead = {
    id,
    receivedAt: new Date().toISOString(),
    ...values,
    phoneE164,
    pageUrl: typeof input.pageUrl === 'string' ? input.pageUrl.slice(0, 500) : new URL(request.url).origin + '/',
    consent: { marketing: consent?.marketing === true },
    attribution: sanitizeAttribution(input.attribution),
  };

  const meta = (input.meta || {}) as { fbp?: string; fbc?: string };
  // Conversions API: a failure here never fails the lead (5s cap).
  const reportConversion = () => sendMetaLead(lead, { ip: ip === 'unknown' ? '' : ip, userAgent, fbp: meta.fbp, fbc: meta.fbc });

  if (confirming) {
    // The browser sent this lead through the form service and was told it arrived.
    rememberDelivered(duplicateKeys, id);
    log('info', { id, outcome: 'delivered', sinks: { browser: 'delivered' }, capi: await reportConversion() });
    return respond(200, { ok: true, id, eventId: id });
  }

  const results = await deliverLead(lead);
  const outcome = Object.fromEntries(results.map((r) => [r.sink, r.detail ? `${r.status}: ${r.detail}` : r.status]));
  const delivered = results.some((r) => r.status === 'delivered');

  if (!delivered) {
    const configured = results.some((r) => r.status !== 'not_configured');
    // No channel on the server took the lead. With Formspree or Web3Forms set up, the
    // visitor's browser sends it instead and shows the thank-you page only if that works.
    const relay = isForm ? undefined : browserRelay(lead);
    if (relay) {
      log(configured ? 'error' : 'info', { id, outcome: 'handed_to_browser', sinks: outcome });
      return json(202, { ok: false, code: 'relay', id, eventId: id, relay, receipt: await issueReceipt(id, contact, receiptSecret) });
    }
    log('error', { id, outcome: configured ? 'delivery_failed' : 'not_configured', sinks: outcome });
    return configured ? respond(502, { ok: false, code: 'delivery_failed' }) : respond(503, { ok: false, code: 'not_configured' });
  }

  rememberDelivered(duplicateKeys, id);

  const capi = await reportConversion();
  log(results.some((r) => r.status === 'failed') ? 'error' : 'info', { id, outcome: 'delivered', sinks: outcome, capi });
  return respond(200, { ok: true, id, eventId: id });
};

export const ALL: APIRoute = () =>
  new Response(JSON.stringify({ ok: false, code: 'method_not_allowed' }), {
    status: 405,
    headers: { 'Content-Type': 'application/json; charset=utf-8', Allow: 'POST' },
  });
