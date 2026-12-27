import { useEffect, useLayoutEffect, useRef } from 'react';
import { isPlainClick, navigate, type Location } from '@/lib/router';

export function scrollToDestination(location: Location, saved = window.history.state?.twofoldScroll) {
  if (location.restore && saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) {
    window.scrollTo({ left: saved.x, top: saved.y, behavior: 'instant' });
    return;
  }
  let id = location.hash.slice(1);
  try { id = decodeURIComponent(id); } catch { /* Malformed fragments are treated literally. */ }
  const target = id ? document.getElementById(id) : document.querySelector<HTMLElement>('main, h1');
  if (id && !target) return;
  if (target) {
    let parent = target.closest('details');
    while (parent) { parent.open = true; parent = parent.parentElement?.closest('details') ?? null; }
    const header = document.querySelector('[data-navigation-bar]') ?? document.querySelector('header');
    const offset = (header?.getBoundingClientRect().height ?? 0) + 16;
    const top = id ? Math.max(0, target.getBoundingClientRect().top + window.scrollY - offset) : 0;
    const priorTabIndex = target.getAttribute('tabindex');
    if (priorTabIndex === null) target.setAttribute('tabindex', '-1');
    target.classList.add('navigation-focus');
    target.addEventListener('blur', () => {
      target.classList.remove('navigation-focus');
      if (priorTabIndex === null) target.removeAttribute('tabindex');
    }, { once: true });
    target.focus({ preventScroll: true });
    window.scrollTo({ top, left: 0, behavior: 'instant' });
  } else {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }
}

export function useNavigationScroll(location: Location) {
  const pending = useRef(false);
  useEffect(() => {
    const priorRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    const record = () => {
      if (pending.current) return;
      window.history.replaceState({ ...window.history.state, twofoldScroll: { x: window.scrollX, y: window.scrollY } }, '', window.location.href);
    };
    const follow = (event: MouseEvent) => {
      if (!isPlainClick(event) || !(event.target instanceof Element)) return;
      const anchor = event.target.closest<HTMLAnchorElement>('a[href]');
      if (!anchor || anchor.hasAttribute('download') || (anchor.target && anchor.target !== '_self')) return;
      const destination = new URL(anchor.href, window.location.href);
      if (destination.origin !== window.location.origin || !['http:', 'https:'].includes(destination.protocol)) return;
      event.preventDefault();
      navigate(destination.pathname + destination.search + destination.hash);
    };
    window.addEventListener('scroll', record, { passive: true });
    document.addEventListener('click', follow);
    return () => {
      window.history.scrollRestoration = priorRestoration;
      window.removeEventListener('scroll', record);
      document.removeEventListener('click', follow);
    };
  }, []);

  useLayoutEffect(() => {
    const saved = window.history.state?.twofoldScroll;
    pending.current = true;
    const frame = requestAnimationFrame(() => {
      scrollToDestination(location, saved);
      pending.current = false;
    });
    return () => { cancelAnimationFrame(frame); pending.current = false; };
  }, [location]);
}
