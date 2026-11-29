// SPDX-License-Identifier: Apache-2.0
// Small hooks the animated sections share.

import { useEffect, useState, useSyncExternalStore, type RefObject } from 'react';
import { MOTION_OK, motionAllowed } from './gsap';

const subscribe = (onChange: () => void): (() => void) => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return () => undefined;
  const query = window.matchMedia(MOTION_OK);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
};

/** True unless the visitor asked for reduced motion. */
export const useMotionAllowed = (): boolean => useSyncExternalStore(subscribe, motionAllowed, () => false);

/**
 * Whether an element is on screen, so looping animations can pause when it is
 * not. Without IntersectionObserver the element counts as visible.
 */
export const useInView = (ref: RefObject<Element | null>, rootMargin = '80px'): boolean => {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return undefined;
    }
    const observer = new IntersectionObserver(([entry]) => setInView(Boolean(entry?.isIntersecting)), { rootMargin });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, rootMargin]);
  return inView;
};
