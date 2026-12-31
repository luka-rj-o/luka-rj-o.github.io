import { useEffect, useState } from 'react';

export type Route =
  | { view: 'home'; anchor?: string }
  | { view: 'work'; slug: string }
  | { view: 'gantry' };

export function parseHash(rawHash: string): Route {
  const hash = rawHash.replace(/^#/, '');
  if (!hash || hash === '/') {
    return { view: 'home' };
  }
  if (hash === '/gantry') {
    return { view: 'gantry' };
  }
  if (hash.startsWith('/work/')) {
    const slug = hash.slice('/work/'.length).replace(/\/+$/, '');
    if (slug) return { view: 'work', slug };
  }
  // In-page home anchors like #work, #experience, #archive, #about
  return { view: 'home', anchor: hash };
}

export function navigate(target: string): void {
  if (target.startsWith('#')) {
    window.location.hash = target;
  } else {
    window.location.hash = `#${target}`;
  }
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));

  useEffect(() => {
    const onHash = () => {
      const next = parseHash(window.location.hash);
      setRoute(next);
      if (next.view === 'home' && next.anchor) {
        requestAnimationFrame(() => {
          const el = document.getElementById(next.anchor!);
          if (el) {
            const target = el.querySelector(':scope > .container') ?? el;
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        });
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  return route;
}
