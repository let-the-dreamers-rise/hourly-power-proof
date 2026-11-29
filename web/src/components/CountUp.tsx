// SPDX-License-Identifier: Apache-2.0
//
// A figure that counts up from zero the first time it scrolls into view.
// Screen readers get the final value once; the counting copy is hidden from
// them. Under reduced motion the final value is simply shown.

import { useRef } from 'react';
import { DURATION, EASE, MOTION_OK, gsap, useGSAP } from '../motion/gsap';

type Props = {
  readonly value: number;
  readonly decimals?: number;
  readonly suffix?: string;
};

const text = (v: number, decimals: number, suffix: string): string => `${v.toFixed(decimals)}${suffix}`;

export const CountUp = ({ value, decimals = 0, suffix = '' }: Props) => {
  const ref = useRef<HTMLSpanElement>(null);
  const counted = useRef(false);
  const final = text(value, decimals, suffix);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return undefined;
      el.textContent = final;
      if (counted.current) return undefined;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const state = { v: 0 };
        el.textContent = text(0, decimals, suffix);
        gsap.to(state, {
          v: value,
          duration: DURATION.slow,
          ease: EASE.enter,
          scrollTrigger: { trigger: el, start: 'top 92%', once: true },
          onUpdate: () => {
            el.textContent = text(state.v, decimals, suffix);
          },
          onComplete: () => {
            counted.current = true;
          },
        });
        return () => {
          el.textContent = final;
        };
      });
      return () => mm.revert();
    },
    { dependencies: [final, value, decimals, suffix] },
  );

  return (
    <>
      <span ref={ref} className="count" aria-hidden="true" />
      <span className="visually-hidden">{final}</span>
    </>
  );
};
