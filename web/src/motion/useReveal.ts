// SPDX-License-Identifier: Apache-2.0
//
// Page-wide entrances for the story page:
//   [data-reveal="heading"]  masked line reveal (SplitText), once, as it scrolls in
//   [data-reveal="item"]     staggered rise, batched, once
//   [data-reveal="month"]    one month splitting into its hours
// Content is fully visible without JavaScript and under reduced motion; the
// starting states are set only when motion is allowed.

import { useEffect, type RefObject } from 'react';
import { DURATION, EASE, MOTION_OK, ScrollTrigger, SplitText, gsap, useGSAP } from './gsap';

// SplitText replaces a heading's text nodes with its own line wrappers, so a
// heading marked for reveal must hold static text: React would not be able to
// update a value inside it afterwards.
const revealHeadings = (headings: readonly HTMLElement[]) =>
  headings.forEach((el) =>
    SplitText.create(el, {
      type: 'lines',
      mask: 'lines',
      autoSplit: true,
      onSplit: (self) =>
        gsap.from(self.lines, {
          yPercent: 110,
          duration: DURATION.medium * 1.5,
          ease: EASE.enter,
          stagger: 0.09,
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        }),
    }),
  );

const revealItems = (items: readonly HTMLElement[]) => {
  if (items.length === 0) return;
  gsap.set(items, { autoAlpha: 0, y: 28 });
  ScrollTrigger.batch(items, {
    start: 'top 92%',
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, { autoAlpha: 1, y: 0, duration: DURATION.medium, ease: EASE.enter, stagger: 0.08, overwrite: true }),
  });
};

const revealMonths = (figures: readonly HTMLElement[]) =>
  figures.forEach((fig) => {
    const q = gsap.utils.selector(fig);
    gsap
      .timeline({ scrollTrigger: { trigger: fig, start: 'top 80%', once: true } })
      .from(q('.month-bar'), { opacity: 1, duration: DURATION.medium, ease: EASE.enter })
      .from(
        q('.month-day'),
        { scaleY: 0, transformOrigin: '50% 50%', duration: DURATION.medium, ease: EASE.enter, stagger: { each: 0.025, from: 'center' } },
        '<0.15',
      );
  });

export const useReveal = (scope: RefObject<HTMLElement | null>): void => {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        revealHeadings(gsap.utils.toArray<HTMLElement>('[data-reveal="heading"]'));
        revealItems(gsap.utils.toArray<HTMLElement>('[data-reveal="item"]'));
        revealMonths(gsap.utils.toArray<HTMLElement>('[data-reveal="month"]'));
      });
      return () => mm.revert();
    },
    { scope },
  );
};

/**
 * The page changes height after load (the live ledger read, the audit result,
 * fonts), so scroll positions are measured again whenever it does.
 */
export const useScrollRefresh = (scope: RefObject<HTMLElement | null>): void => {
  useEffect(() => {
    const el = scope.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    let frame = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    });
    observer.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [scope]);
};
