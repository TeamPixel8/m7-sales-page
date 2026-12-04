import type { PublicConfig } from '../config/site';

type ClientConfig = PublicConfig & { page: 'landing' | 'thank-you' };

let cached: ClientConfig | undefined;

/** Public settings rendered into the page by src/layouts/Base.astro. */
export function getConfig(): ClientConfig {
  if (!cached) {
    const el = document.getElementById('site-config');
    cached = JSON.parse(el?.textContent || '{}') as ClientConfig;
  }
  return cached;
}

/** Storage can throw in private windows or when blocked; never let that break the page. */
export function readStore(store: 'local' | 'session', key: string): string | null {
  try {
    return (store === 'local' ? localStorage : sessionStorage).getItem(key);
  } catch {
    return null;
  }
}

export function writeStore(store: 'local' | 'session', key: string, value: string | null): void {
  try {
    const s = store === 'local' ? localStorage : sessionStorage;
    if (value === null) s.removeItem(key);
    else s.setItem(key, value);
  } catch {
    /* storage unavailable */
  }
}

export function uuid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) =>
    (Number(c) ^ (Math.random() * 16) >> (Number(c) / 4)).toString(16),
  );
}
