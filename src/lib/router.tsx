import { useEffect, useState, type AnchorHTMLAttributes, type MouseEvent } from 'react';

const NAV_EVENT = 'twofold:navigate';

export interface Location {
  path: string;
  search: string;
  hash: string;
  restore: boolean;
}

export function navigate(to: string) {
  const destination = new URL(to, window.location.href);
  if (destination.origin !== window.location.origin) return;
  const fullPath = destination.pathname + destination.search + destination.hash;
  window.history.replaceState({ ...window.history.state, twofoldScroll: { x: window.scrollX, y: window.scrollY } }, '', window.location.href);
  if (fullPath !== window.location.pathname + window.location.search + window.location.hash) {
    window.history.pushState({ twofoldScroll: null }, '', fullPath);
  }
  window.dispatchEvent(new Event(NAV_EVENT));
}

export function useLocation() {
  const read = (restore = false): Location => ({ path: window.location.pathname.replace(/\/+$/, '') || '/', search: window.location.search, hash: window.location.hash, restore });
  const [loc, setLoc] = useState(() => read());
  useEffect(() => {
    const pushed = () => setLoc(read());
    const restored = () => setLoc(read(true));
    window.addEventListener('popstate', restored);
    window.addEventListener('hashchange', restored);
    window.addEventListener(NAV_EVENT, pushed);
    return () => {
      window.removeEventListener('popstate', restored);
      window.removeEventListener('hashchange', restored);
      window.removeEventListener(NAV_EVENT, pushed);
    };
  }, []);
  return loc;
}

export function isPlainClick(event: Pick<MouseEvent, 'defaultPrevented' | 'metaKey' | 'ctrlKey' | 'shiftKey' | 'altKey' | 'button'>) {
  return !event.defaultPrevented && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0;
}

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { to: string };

export function Link({ to, onClick, ...rest }: LinkProps) {
  const handle = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (!isPlainClick(event) || (rest.target && rest.target !== '_self') || rest.download !== undefined) return;
    const destination = new URL(to, window.location.href);
    if (destination.origin !== window.location.origin) return;
    event.preventDefault();
    navigate(to);
  };
  return <a href={to} onClick={handle} {...rest} />;
}
