import type { LeadFields } from '../validation';

export interface Lead extends LeadFields {
  /** Submission id. Also the Meta event id, so browser and server events de-duplicate. */
  id: string;
  receivedAt: string;
  /** Phone in +1XXXXXXXXXX form. */
  phoneE164: string;
  pageUrl: string;
  consent: { marketing: boolean };
  attribution: Record<string, string>;
}

const ATTRIBUTION_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
  'utm_id',
  'gclid',
  'gbraid',
  'wbraid',
  'fbclid',
  'msclkid',
  'ttclid',
  'li_fat_id',
  'landing_page',
  'referrer',
  'first_seen',
];

/** Keep only known attribution keys, as short plain strings. */
export function sanitizeAttribution(input: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  if (!input || typeof input !== 'object') return out;
  for (const key of ATTRIBUTION_KEYS) {
    const value = (input as Record<string, unknown>)[key];
    if (typeof value === 'string' && value.trim()) {
      out[key] = value.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, key === 'landing_page' ? 1000 : 500);
    }
  }
  return out;
}

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}
