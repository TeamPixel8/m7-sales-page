/**
 * Meta Conversions API: the server-side twin of the browser `Lead` event.
 * Both carry the same event id, so Meta counts the conversion once.
 * Sent only when the visitor consented and the credentials are configured.
 *
 * Needs the pixel ID (src/config/site.ts, or PUBLIC_META_PIXEL_ID) and META_CAPI_TOKEN.
 * META_TEST_EVENT_CODE routes events to the Test Events tab while testing.
 */
import { env } from './env';
import { sha256 } from './guard';
import { TRACKING_DEFAULTS, trackingId } from '../../config/site';
import type { Lead } from './lead';

export type CapiStatus = 'sent' | 'failed' | 'not_configured' | 'no_consent';

interface Context {
  ip: string;
  userAgent: string;
  fbp?: string;
  fbc?: string;
}

const clip = (value: unknown, max: number) => (typeof value === 'string' && value ? value.slice(0, max) : undefined);

export async function sendMetaLead(lead: Lead, ctx: Context): Promise<CapiStatus> {
  if (!lead.consent.marketing) return 'no_consent';

  const pixelId = trackingId(env('PUBLIC_META_PIXEL_ID'), TRACKING_DEFAULTS.metaPixelId);
  const token = env('META_CAPI_TOKEN');
  if (!pixelId || !token) return 'not_configured';

  const [first, ...rest] = lead.fullName.toLowerCase().split(' ');
  const last = rest.pop();

  // Meta requires identifiers to be normalised, then SHA-256 hashed.
  const userData: Record<string, unknown> = {
    em: [await sha256(lead.email.trim().toLowerCase())],
    ph: [await sha256(lead.phoneE164.replace(/\D/g, ''))],
    fn: first ? [await sha256(first)] : undefined,
    ln: last ? [await sha256(last)] : undefined,
    client_ip_address: ctx.ip || undefined,
    client_user_agent: ctx.userAgent || undefined,
    fbp: clip(ctx.fbp, 200),
    fbc: clip(ctx.fbc, 500),
  };

  const payload: Record<string, unknown> = {
    data: [
      {
        event_name: 'Lead',
        event_time: Math.floor(new Date(lead.receivedAt).getTime() / 1000),
        event_id: lead.id,
        action_source: 'website',
        event_source_url: lead.pageUrl,
        user_data: userData,
        custom_data: { content_name: 'Year-End Financial Health Check' },
      },
    ],
    access_token: token,
  };
  const testCode = env('META_TEST_EVENT_CODE');
  if (testCode) payload.test_event_code = testCode;

  const base = env('META_GRAPH_URL') || 'https://graph.facebook.com';
  const version = env('META_GRAPH_VERSION') || 'v25.0';

  try {
    const res = await fetch(`${base}/${version}/${encodeURIComponent(pixelId)}/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(5000),
    });
    return res.ok ? 'sent' : 'failed';
  } catch {
    return 'failed';
  }
}
