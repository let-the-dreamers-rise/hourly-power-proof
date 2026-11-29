// SPDX-License-Identifier: Apache-2.0
//
// Daylight motion. One place registers GSAP's plugins and holds the rules every
// section follows: one easing family (expo), three durations, transform and
// opacity only, and nothing moves under prefers-reduced-motion: reduce.

import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

export const EASE = { enter: 'expo.out', travel: 'expo.inOut' } as const;

/** Seconds. Fast for state changes, medium for entrances, slow for the day passing. */
export const DURATION = { fast: 0.2, medium: 0.6, slow: 1.6 } as const;

export const MOTION_OK = '(prefers-reduced-motion: no-preference)';
export const WIDE = '(min-width: 900px)';
export const FINE_POINTER = '(hover: hover) and (pointer: fine)';

export const motionAllowed = (): boolean =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(MOTION_OK).matches;

export { gsap, ScrollTrigger, SplitText, useGSAP };
