/**
 * Build-time public settings. These are safe to ship to the browser.
 * Secrets never go here: they are read at request time in src/lib/server/env.ts.
 */
const env = import.meta.env;

/** 'staging' shows placeholder markers and unconfirmed content. 'production' strips both. */
export const siteEnv: 'staging' | 'production' =
  env.PUBLIC_SITE_ENV === 'production' ? 'production' : 'staging';
export const isStaging = siteEnv === 'staging';

/** Paid landing pages are kept out of search by default. */
export const allowIndexing = env.PUBLIC_ALLOW_INDEXING === 'true' && !isStaging;

export const publicConfig = {
  env: siteEnv,
  metaPixelId: (env.PUBLIC_META_PIXEL_ID as string | undefined) || '',
  gtmId: (env.PUBLIC_GTM_ID as string | undefined) || '',
  ga4Id: (env.PUBLIC_GA4_ID as string | undefined) || '',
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
