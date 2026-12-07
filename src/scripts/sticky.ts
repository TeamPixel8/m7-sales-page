/**
 * Shows the action bar on small screens only while no in-page CTA and no part
 * of the form is visible. State lives on <body data-floating-cta="visible|hidden">.
 * The desktop header button does not use this: it is always visible.
 */
export function initFloatingCta(): void {
  const targets = document.querySelectorAll<HTMLElement>('[data-cta-anchor], [data-form-section]');
  if (!targets.length || !('IntersectionObserver' in window)) return;

  const onScreen = new Set<Element>();
  let fieldFocused = false;

  const update = () => {
    document.body.dataset.floatingCta = onScreen.size > 0 || fieldFocused ? 'hidden' : 'visible';
  };

  const headerHeight = document.querySelector<HTMLElement>('[data-header]')?.offsetHeight ?? 0;
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) onScreen.add(entry.target);
        else onScreen.delete(entry.target);
      }
      update();
    },
    { rootMargin: `-${headerHeight}px 0px 0px 0px` },
  );
  targets.forEach((el) => observer.observe(el));

  // Keep the bar out of the way of the on-screen keyboard.
  document.addEventListener('focusin', (e) => {
    fieldFocused = e.target instanceof HTMLInputElement;
    update();
  });
  document.addEventListener('focusout', () => {
    fieldFocused = false;
    update();
  });
}
