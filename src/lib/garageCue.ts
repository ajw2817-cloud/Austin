// Work in document coordinates, before scrolling. Never reposition the contact bar.
export function garageLayout(viewport: number, bar: number, photoTop: number, cue: number) {
  const reserve = Math.ceil(bar) + 16.5; // leave a rounding margin above 16px
  const available = viewport - reserve - photoTop - cue;
  const floor = 72, gap = 10;
  const limit = Math.max(floor, Math.min(206, Math.floor(available - gap)));
  // Keep natural spacing at the fit boundary, even on fractional layouts.
  const space = Math.max(gap, Math.min(32, Math.floor(available - limit)));
  return { reserve, limit, space };
}

export function needsMoreRoom(cueBottom: number, barTop: number) {
  return cueBottom > barTop - 16;
}

export function observeGarageCue(hero: HTMLElement) {
  const photo = hero.querySelector<HTMLElement>('.mobile-integrated-photo');
  const cue = hero.querySelector<HTMLAnchorElement>('a.garage-cue');
  const bar = document.querySelector<HTMLElement>('[data-mobile-action-bar]');
  if (!photo || !cue || !bar) return;
  const small = window.matchMedia('(max-width: 639px)');
  let frame: number | null = null;
  const check = () => {
    const covered = small.matches && needsMoreRoom(
      cue.getBoundingClientRect().bottom, bar.getBoundingClientRect().top,
    );
    cue.toggleAttribute('data-below-bar', covered);
  };
  const onScroll = () => {
    if (!small.matches || frame !== null) return;
    frame = requestAnimationFrame(() => { frame = null; check(); });
  };
  const reset = () => {
    cue.removeAttribute('data-below-bar');
    for (const key of ['reserve', 'gap', 'photo-limit']) hero.style.removeProperty('--garage-' + key);
  };
  const focus = () => {
    if (!small.matches) return;
    check();
    if (cue.hasAttribute('data-below-bar')) {
      cue.scrollIntoView({ block: 'center', behavior: 'instant' });
      check();
    }
  };
  const measure = () => {
    if (!small.matches) return reset();
    const bounds = bar.getBoundingClientRect();
    const viewport = bounds.bottom || document.documentElement.clientHeight;
    const top = photo.getBoundingClientRect().top + window.scrollY;
    const { reserve, limit, space } = garageLayout(
      viewport, bounds.height, top, cue.getBoundingClientRect().height,
    );
    hero.style.setProperty('--garage-reserve', reserve + 'px');
    hero.style.setProperty('--garage-photo-limit', limit + 'px');
    hero.style.setProperty('--garage-gap', space + 'px');
    // Preserve keyboard focus through a late inset, text reflow or rotation.
    // A link already scrolled out of view must not pull the page back.
    if (document.activeElement === cue && cue.getBoundingClientRect().bottom > 0) focus();
    else check();
  };
  const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
  // Observe content and the bar, never the growing space or the photo itself.
  const copy = hero.querySelectorAll('.hero-copy > :not(.mobile-integrated-photo)');
  for (const el of [...Array.from(copy), cue, bar]) observer?.observe(el, { box: 'border-box' });
  const focusAction = (event: FocusEvent) => {
    const target = event.target;
    if (!small.matches || !(target instanceof HTMLAnchorElement) || !target.closest('.hero-actions')) return;
    if (needsMoreRoom(target.getBoundingClientRect().bottom, bar.getBoundingClientRect().top)) target.scrollIntoView({ block: 'center', behavior: 'instant' });
  };
  hero.addEventListener('focusin', focusAction);
  cue.addEventListener('focus', focus);
  window.addEventListener('resize', measure);
  window.addEventListener('scroll', onScroll, { passive: true });
  measure();
  return () => {
    observer?.disconnect();
    hero.removeEventListener('focusin', focusAction);
    cue.removeEventListener('focus', focus);
    window.removeEventListener('resize', measure);
    window.removeEventListener('scroll', onScroll);
    if (frame !== null) cancelAnimationFrame(frame);
    reset();
  };
}
