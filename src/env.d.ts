/// <reference types="astro/client" />

interface Window {
  dataLayer: unknown[];
  fbq?: ((...args: unknown[]) => void) & { queue?: unknown[]; loaded?: boolean; version?: string; push?: unknown; callMethod?: unknown };
  _fbq?: unknown;
  gtag?: (...args: unknown[]) => void;
  /** Every analytics event the page has emitted. Holds no personal data; used by the end-to-end tests. */
  __m7Events: Array<Record<string, unknown>>;
  YT?: any;
  onYouTubeIframeAPIReady?: () => void;
  Vimeo?: any;
  turnstile?: any;
}
