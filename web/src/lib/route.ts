// SPDX-License-Identifier: Apache-2.0
// Two routes on a static host: the story page and the demo. Hash routing
// keeps deep links working without server rewrites.

import { useEffect, useState } from 'react';

export type Route = 'home' | 'demo';

export const routeFromHash = (hash: string): Route => (hash.startsWith('#/demo') ? 'demo' : 'home');

/** A plain fragment such as "#evidence" names a section on the home page. */
export const sectionFromHash = (hash: string): string | null =>
  hash.length > 1 && !hash.startsWith('#/') ? decodeURIComponent(hash.slice(1)) : null;

export const useRoute = (): Route => {
  const [route, setRoute] = useState<Route>(() => routeFromHash(window.location.hash));
  useEffect(() => {
    const onChange = () => {
      const hash = window.location.hash;
      const next = routeFromHash(hash);
      setRoute((prev) => {
        if (prev === next) return prev;
        const section = sectionFromHash(hash);
        // The section only exists once the home page has rendered.
        requestAnimationFrame(() => {
          const target = section ? document.getElementById(section) : null;
          if (target) target.scrollIntoView();
          else window.scrollTo({ top: 0 });
        });
        return next;
      });
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
};
