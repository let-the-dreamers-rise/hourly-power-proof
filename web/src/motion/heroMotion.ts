// SPDX-License-Identifier: Apache-2.0
//
// The hero's signature moment: scroll is the clock. On wide screens the stage
// pins and scrolling moves a sun once round the 24-hour ring; each hour lights
// by the share of its load its own certificates covered, and the running
// hourly figure falls from the volume label to the week's true figure. On
// narrow screens the same day plays once when the ring scrolls into view.
// React renders the finished day; this only runs when motion is allowed.

import { formatBps } from '@hourmark/sdk';
import { useRef, type RefObject } from 'react';
import { DURATION, EASE, FINE_POINTER, MOTION_OK, ScrollTrigger, SplitText, WIDE, gsap, useGSAP } from './gsap';
import { litOpacity } from '../components/DayRing';

type Day = { readonly shares: readonly number[]; readonly running: readonly bigint[] };

const clock = (t: number): string => `${String(Math.min(24, Math.floor(t))).padStart(2, '0')}:00`;

const dayRenderer = (root: HTMLElement, day: Day) => {
  const q = gsap.utils.selector(root);
  const lights = Array.from(root.querySelectorAll<SVGElement>('.tick-light'));
  const [sun] = q('.sun');
  const [time] = q('.ring-clock');
  const [figure] = q('.ring-figure');
  const [sold] = q('.claim-sold');
  const [hint] = q('.scroll-hint');
  // React renders these nodes once with a single text child and a fixed style,
  // and never rewrites them, so writing to them directly here is safe. Keep it
  // that way: a style prop on DayRing's lines would fight these writes.
  // NaN never equals an hour, so the first frame always writes (after a
  // StrictMode remount the nodes may still hold the finished day).
  let shownHour = Number.NaN;
  return (p: number) => {
    const t = p * 24;
    lights.forEach((line, h) => {
      line.style.opacity = String(litOpacity(day.shares[h] ?? 0, t, h));
    });
    if (sun) gsap.set(sun, { rotation: p * 360, svgOrigin: '200 200' });
    const hour = p <= 0 ? -1 : Math.min(24, Math.floor(t));
    if (hour !== shownHour) {
      shownHour = hour;
      if (time) time.textContent = clock(t);
      if (figure) figure.textContent = p <= 0 ? '0.00%' : formatBps(day.running[Math.min(23, Math.floor(t))] ?? 0n);
    }
    if (sold) sold.style.opacity = String(1 - 0.55 * p);
    if (hint) hint.style.opacity = String(Math.max(0, 1 - p * 5));
  };
};

const intro = (root: HTMLElement) => {
  const q = gsap.utils.selector(root);
  const [title] = q('h1');
  if (title) {
    SplitText.create(title, {
      type: 'lines',
      mask: 'lines',
      autoSplit: true,
      onSplit: (self) => gsap.from(self.lines, { yPercent: 110, duration: 1, ease: EASE.enter, stagger: 0.1, delay: 0.1 }),
    });
  }
  gsap.from(q('.hero-copy > :not(h1), .hero-visual'), {
    autoAlpha: 0,
    y: 24,
    duration: DURATION.medium * 1.4,
    ease: EASE.enter,
    stagger: 0.08,
    delay: 0.3,
  });
};

/** Cursor depth: the glow, the ticks and the readout sit at three depths. */
const depth = (root: HTMLElement) => {
  const q = gsap.utils.selector(root);
  const wrap = root.querySelector<HTMLElement>('.ring-wrap');
  if (!wrap) return undefined;
  const layers = [
    { el: q('.ring-glow')[0], d: 18 },
    { el: q('.ring-ticks')[0], d: 7 },
    { el: q('.ring-readout')[0], d: -6 },
  ].flatMap(({ el, d }) =>
    el ? [{ d, x: gsap.quickTo(el, 'x', { duration: DURATION.medium, ease: EASE.enter }), y: gsap.quickTo(el, 'y', { duration: DURATION.medium, ease: EASE.enter }) }] : [],
  );
  const move = (e: PointerEvent) => {
    const box = wrap.getBoundingClientRect();
    const nx = (e.clientX - box.left) / box.width - 0.5;
    const ny = (e.clientY - box.top) / box.height - 0.5;
    layers.forEach((l) => {
      l.x(nx * l.d);
      l.y(ny * l.d);
    });
  };
  const leave = () => layers.forEach((l) => (l.x(0), l.y(0)));
  wrap.addEventListener('pointermove', move);
  wrap.addEventListener('pointerleave', leave);
  return () => {
    wrap.removeEventListener('pointermove', move);
    wrap.removeEventListener('pointerleave', leave);
  };
};

export const useHeroMotion = (root: RefObject<HTMLElement | null>, day: Day): void => {
  const introPlayed = useRef(false);
  useGSAP(
    () => {
      const el = root.current;
      if (!el) return undefined;
      const render = dayRenderer(el, day);
      const mm = gsap.matchMedia();
      mm.add({ motion: MOTION_OK, wide: WIDE, fine: FINE_POINTER }, (ctx) => {
        const { motion, wide, fine } = ctx.conditions ?? {};
        if (!motion) return undefined;
        // The entrance plays once per visit, not again when a media query flips.
        if (!introPlayed.current) {
          introPlayed.current = true;
          intro(el);
        }
        render(0);
        const [track] = gsap.utils.selector(el)('.hero-track');
        if (wide && track) {
          ScrollTrigger.create({ trigger: track, start: 'top top', end: 'bottom bottom', scrub: 0.8, onUpdate: (s) => render(s.progress) });
        } else {
          const clockState = { p: 0 };
          gsap.to(clockState, {
            p: 1,
            duration: DURATION.slow * 2,
            ease: EASE.travel,
            delay: 0.4,
            scrollTrigger: { trigger: gsap.utils.selector(el)('.ring-wrap')[0], start: 'top 85%', once: true },
            onUpdate: () => render(clockState.p),
          });
        }
        const undoDepth = fine ? depth(el) : undefined;
        return () => {
          undoDepth?.();
          render(1);
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );
};
