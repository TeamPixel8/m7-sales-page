import { getConfig } from './config';
import { initConsent } from './consent';
import { initTracking, track } from './tracking';
import { captureAttribution } from './attribution';
import { initVideos } from './video';
import { initForm } from './form';
import { initFloatingCta } from './sticky';
import { initThankYou } from './thank-you';

const { page } = getConfig();

initTracking();
initConsent();
captureAttribution();

if (page === 'landing') {
  initVideos();
  initForm();
  initFloatingCta();
} else {
  initThankYou();
}

// A list that scrolls sideways (the industries on small screens) must be reachable
// by keyboard; when it does not scroll it stays out of the tab order.
const scrollers = document.querySelectorAll<HTMLElement>('[data-scroller]');
const syncScrollers = () =>
  scrollers.forEach((el) => {
    if (el.scrollWidth > el.clientWidth + 1) el.tabIndex = 0;
    else el.removeAttribute('tabindex');
  });
if (scrollers.length) {
  syncScrollers();
  window.addEventListener('resize', syncScrollers, { passive: true });
}

// CTA and click-to-call tracking, delegated so new links need no wiring.
document.addEventListener('click', (event) => {
  const target = event.target as Element | null;

  const cta = target?.closest<HTMLElement>('[data-cta]');
  if (cta) {
    track('cta_click', { cta_location: cta.dataset.cta });
    // With a mouse or trackpad, put the cursor in the first field once the scroll settles.
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      window.setTimeout(() => {
        document.querySelector<HTMLInputElement>('[data-lead-form] input[name="fullName"]')?.focus({ preventScroll: true });
      }, 650);
    }
  }

  const tel = target?.closest<HTMLAnchorElement>('a[href^="tel:"]');
  if (tel) track('phone_click', { click_location: tel.dataset.phone || 'unknown' });
});
