/**
 * Campaign attribution. Captured on arrival and kept for the browser session
 * in sessionStorage (no cookies), then sent with the lead.
 */
import { readStore, writeStore } from './config';

const KEY = 'm7_attribution_v1';

export const ATTRIBUTION_PARAMS = [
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
] as const;

export type Attribution = Partial<Record<(typeof ATTRIBUTION_PARAMS)[number] | 'landing_page' | 'referrer' | 'first_seen', string>>;

export function getAttribution(): Attribution {
  try {
    return JSON.parse(readStore('session', KEY) || '{}') as Attribution;
  } catch {
    return {};
  }
}

export function captureAttribution(): void {
  const stored = getAttribution();
  const url = new URL(window.location.href);
  const found: Attribution = {};

  for (const key of ATTRIBUTION_PARAMS) {
    const value = url.searchParams.get(key);
    if (value) found[key] = value.slice(0, 256);
  }

  if (!stored.first_seen) {
    writeStore(
      'session',
      KEY,
      JSON.stringify({
        ...found,
        landing_page: (url.origin + url.pathname + url.search).slice(0, 1000),
        referrer: document.referrer ? document.referrer.slice(0, 500) : '',
        first_seen: new Date().toISOString(),
      }),
    );
  } else if (Object.keys(found).length) {
    // A later ad click in the same session replaces the earlier values.
    writeStore('session', KEY, JSON.stringify({ ...stored, ...found }));
  }
}

function readCookie(name: string): string {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : '';
}

/** Meta browser identifiers, used to match the server-side Lead event. Only read with consent. */
export function getMetaIds(): { fbp?: string; fbc?: string } {
  const fbp = readCookie('_fbp');
  let fbc = readCookie('_fbc');
  const fbclid = getAttribution().fbclid;
  if (!fbc && fbclid) fbc = `fb.1.${Date.now()}.${fbclid}`;
  return { fbp: fbp || undefined, fbc: fbc || undefined };
}
