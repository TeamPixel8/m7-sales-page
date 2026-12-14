/**
 * Build-time public settings. These are safe to ship to the browser.
 * Secrets never go here: they are read at request time in src/lib/server/env.ts.
 */
const env = import.meta.env;

/**
 * 'production' (the default since 14 December 2026, when the page went live)
 * strips placeholder markers and unconfirmed content. Set PUBLIC_SITE_ENV to
 * 'staging' to show both again, for example on a preview build.
 */
export const siteEnv: 'staging' | 'production' =
  env.PUBLIC_SITE_ENV === 'staging' ? 'staging' : 'production';
export const isStaging = siteEnv === 'staging';

/** Paid landing pages are kept out of search by default. */
export const allowIndexing = env.PUBLIC_ALLOW_INDEXING === 'true' && !isStaging;

/**
 * M7's tracking IDs, confirmed by Pixel8 on 11 December 2026. They are public
 * (every visitor's browser sees them), so they live here as defaults. An
 * environment variable of the same name overrides each one; "off" turns it off.
 * GA4 stays empty: it is configured inside the GTM container, and loading it
 * here as well would count every visit twice.
 */
export const TRACKING_DEFAULTS = {
  metaPixelId: '1160024011780355',
  gtmId: 'GTM-WZWCQQ7T',
  ga4Id: '',
} as const;

export function trackingId(value: string | undefined, fallback: string): string {
  const id = (value || '').trim();
  if (id.toLowerCase() === 'off') return '';
  return id || fallback;
}

export const publicConfig = {
  env: siteEnv,
  metaPixelId: trackingId(env.PUBLIC_META_PIXEL_ID, TRACKING_DEFAULTS.metaPixelId),
  gtmId: trackingId(env.PUBLIC_GTM_ID, TRACKING_DEFAULTS.gtmId),
  ga4Id: trackingId(env.PUBLIC_GA4_ID, TRACKING_DEFAULTS.ga4Id),
  /** 'opt-in': nothing loads until Accept. 'opt-out': loads at once, visitor can decline. */
  consentMode: env.PUBLIC_CONSENT_MODE === 'opt-out' ? 'opt-out' : 'opt-in',
  turnstileSiteKey: (env.PUBLIC_TURNSTILE_SITE_KEY as string | undefined) || '',
  leadEndpoint: '/api/lead',
  thankYouPath: '/thank-you/',
} as const;

export type PublicConfig = typeof publicConfig;

/** True when a piece of content with this status should be rendered. */
export function isVisible(status: 'placeholder' | 'unconfirmed' | 'approved' | 'off'): boolean {
  if (status === 'approved') return true;
  if (status === 'placeholder' || status === 'unconfirmed') return isStaging;
  return false;
}
