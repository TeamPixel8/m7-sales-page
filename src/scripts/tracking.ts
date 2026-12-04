/**
 * One place for analytics. Call `track(name, params)`; this module forwards it
 * to the dataLayer (for Google Tag Manager), GA4 and the Meta Pixel.
 *
 * Rules:
 *  - No personal information ever goes into event parameters.
 *  - Nothing is loaded or sent until the visitor has consented (see consent.ts).
 *  - `generate_lead` is only ever called from the thank-you page, after the
 *    server has confirmed the lead was delivered.
 */
import { getConfig } from './config';
import { hasConsent, onConsentChange } from './consent';

type Params = Record<string, string | number | boolean | undefined>;

/** How each page event maps to the Meta Pixel. Standard events are `custom: false`. */
const META_EVENTS: Record<string, { name: string; custom: boolean }> = {
  cta_click: { name: 'CTAClick', custom: true },
  form_start: { name: 'FormStart', custom: true },
  generate_lead: { name: 'Lead', custom: false },
  phone_click: { name: 'Contact', custom: false },
  video_start: { name: 'VideoStart', custom: true },
  video_progress: { name: 'VideoProgress', custom: true },
  video_complete: { name: 'VideoComplete', custom: true },
};

/** Events recorded before the visitor has answered the consent notice. */
const pending: Array<() => void> = [];
const MAX_PENDING = 40;
let tagsLoaded = false;

function gtag(..._args: unknown[]): void {
  // GTM and gtag.js expect the `arguments` object itself on the queue.
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer.push(arguments);
}

function loadScript(src: string): void {
  const s = document.createElement('script');
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
}

function loadMetaPixel(id: string): void {
  if (window.fbq) return;
  const fbq: any = function (...args: unknown[]) {
    fbq.callMethod ? fbq.callMethod(...args) : fbq.queue.push(args);
  };
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = '2.0';
  fbq.queue = [];
  window.fbq = fbq;
  window._fbq = window._fbq || fbq;
  loadScript('https://connect.facebook.net/en_US/fbevents.js');
  fbq('init', id);
  fbq('track', 'PageView');
}

function loadTags(): void {
  if (tagsLoaded) return;
  tagsLoaded = true;
  const cfg = getConfig();

  gtag('consent', 'update', {
    ad_storage: 'granted',
    analytics_storage: 'granted',
    ad_user_data: 'granted',
    ad_personalization: 'granted',
  });

  if (cfg.gtmId) {
    // With GTM present, GA4 is configured inside the container, not here.
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    loadScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(cfg.gtmId)}`);
  } else if (cfg.ga4Id) {
    window.gtag = gtag;
    gtag('js', new Date());
    gtag('config', cfg.ga4Id);
    loadScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(cfg.ga4Id)}`);
  }

  if (cfg.metaPixelId) loadMetaPixel(cfg.metaPixelId);
  pending.splice(0).forEach((send) => send());
}

export function initTracking(): void {
  window.dataLayer = window.dataLayer || [];
  window.__m7Events = window.__m7Events || [];

  gtag('consent', 'default', {
    ad_storage: 'denied',
    analytics_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });

  if (hasConsent()) loadTags();

  onConsentChange((granted) => {
    if (granted) {
      loadTags();
      window.fbq?.('consent', 'grant');
    } else {
      gtag('consent', 'update', {
        ad_storage: 'denied',
        analytics_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
      });
      window.fbq?.('consent', 'revoke');
      pending.length = 0;
    }
  });
}

/**
 * Record an event.
 * @param eventId  Passed to Meta as `eventID` so a browser event and its
 *                 server-side twin (Conversions API) are counted once.
 */
export function track(name: string, params: Params = {}, eventId?: string): void {
  const cfg = getConfig();
  const entry = { event: name, ...params };

  window.__m7Events.push(entry);
  // The dataLayer is read by GTM, which is only loaded after consent.
  window.dataLayer.push(entry);

  const meta = META_EVENTS[name];
  const sendGa4 = !cfg.gtmId && Boolean(cfg.ga4Id);
  const sendMeta = Boolean(meta && cfg.metaPixelId);
  if (!sendGa4 && !sendMeta) return;

  const send = () => {
    if (sendGa4) gtag('event', name, params);
    if (sendMeta) {
      if (meta.custom) window.fbq?.('trackCustom', meta.name, params);
      else window.fbq?.('track', meta.name, params, eventId ? { eventID: eventId } : undefined);
    }
  };

  if (hasConsent()) send();
  // Held until the visitor accepts; dropped if they decline.
  else if (pending.length < MAX_PENDING) pending.push(send);
}
