/**
 * Previous / next buttons for a row of cards that scrolls sideways.
 *
 * The row works on its own: it can be swiped, scrolled or tabbed through. The
 * buttons are an extra for a mouse, so they stay hidden until this runs and
 * whenever there is nothing further to scroll to in their direction.
 */
export function initReels(): void {
  document.querySelectorAll<HTMLElement>('[data-reel]').forEach((reel) => {
    const track = reel.querySelector<HTMLElement>('[data-reel-track]');
    const prev = reel.querySelector<HTMLButtonElement>('[data-reel-prev]');
    const next = reel.querySelector<HTMLButtonElement>('[data-reel-next]');
    if (!track || !prev || !next) return;

    // One card plus the gap after it.
    const step = (): number => {
      const card = track.firstElementChild;
      if (!card) return track.clientWidth;
      return card.getBoundingClientRect().width + (parseFloat(getComputedStyle(track).columnGap) || 0);
    };

    const setHidden = (button: HTMLButtonElement, other: HTMLButtonElement, hidden: boolean): void => {
      if (button.hidden === hidden) return;
      // Keep keyboard focus on the carousel when the button in use runs out of road.
      const hadFocus = hidden && document.activeElement === button;
      button.hidden = hidden;
      if (hadFocus && !other.hidden) other.focus();
    };

    const sync = (): void => {
      const max = track.scrollWidth - track.clientWidth;
      setHidden(prev, next, track.scrollLeft <= 2);
      setHidden(next, prev, track.scrollLeft >= max - 2);
    };

    const go = (direction: 1 | -1): void => {
      const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      track.scrollBy({ left: direction * step(), behavior: smooth ? 'smooth' : 'auto' });
    };

    prev.addEventListener('click', () => go(-1));
    next.addEventListener('click', () => go(1));
    track.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync, { passive: true });
    sync();
  });
}
