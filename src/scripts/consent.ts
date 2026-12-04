/**
 * Consent for analytics and advertising tags.
 *
 * 'opt-in'  (default): nothing loads until the visitor accepts.
 * 'opt-out': tags load at once; the notice lets the visitor decline.
 * Set with PUBLIC_CONSENT_MODE. The choice is kept in localStorage.
 */
import { getConfig, readStore, writeStore } from './config';

const KEY = 'm7_consent_v1';
type Choice = 'granted' | 'denied';
type Listener = (granted: boolean) => void;

const listeners = new Set<Listener>();

export function getChoice(): Choice | null {
  const v = readStore('local', KEY);
  return v === 'granted' || v === 'denied' ? v : null;
}

/** May analytics and advertising tags run right now? */
export function hasConsent(): boolean {
  const choice = getChoice();
  return getConfig().consentMode === 'opt-out' ? choice !== 'denied' : choice === 'granted';
}

export function onConsentChange(fn: Listener): void {
  listeners.add(fn);
}

function setChoice(choice: Choice): void {
  writeStore('local', KEY, choice);
  listeners.forEach((fn) => fn(hasConsent()));
}

export function initConsent(): void {
  const banner = document.querySelector<HTMLElement>('[data-consent]');
  if (!banner) return;

  const cfg = getConfig();
  const anyTags = Boolean(cfg.metaPixelId || cfg.gtmId || cfg.ga4Id);
  const show = () => {
    banner.hidden = false;
  };
  const hide = () => {
    banner.hidden = true;
  };

  banner.querySelector('[data-consent-accept]')?.addEventListener('click', () => {
    setChoice('granted');
    hide();
  });
  banner.querySelector('[data-consent-decline]')?.addEventListener('click', () => {
    setChoice('denied');
    hide();
  });
  document.querySelectorAll('[data-consent-open]').forEach((el) => el.addEventListener('click', show));

  // Only ask when there is something to consent to and no answer yet.
  if (anyTags && getChoice() === null) show();
}
