// SPDX-License-Identifier: Apache-2.0
// The close: the ring completes its day as the section scrolls in.

import { useRef } from 'react';
import { DayRing } from '../components/DayRing';
import { STORY } from '../data/grid';
import { REPO_URL } from '../data/project';
import { hourOfDayShare } from '../lib/daylight';
import { MOTION_OK, gsap, useGSAP } from '../motion/gsap';

const SHARES = hourOfDayShare(STORY.days);

export const ClosingCta = () => {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const q = gsap.utils.selector(root);
        gsap.from(q('.tick-light'), {
          opacity: 0,
          ease: 'none',
          stagger: 0.5,
          // Ends at the section's bottom, which is always reachable: the footer follows it.
          scrollTrigger: { trigger: root.current, start: 'top 85%', end: 'bottom bottom', scrub: 0.6 },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section className="section closing night" aria-labelledby="closing-title" ref={root}>
      <div className="container closing-grid">
        <DayRing shares={SHARES} className="closing-ring" />
        <div className="closing-copy">
          <p className="eyebrow">About two minutes, no wallet</p>
          <h2 id="closing-title" data-reveal="heading">
            Run the day yourself, then try to cheat
          </h2>
          <p className="lead">
            Play all four parties with the real contract in your browser. Then try the six ways to cheat and watch the
            contract refuse each one.
          </p>
          <div className="hero-actions">
            <a className="button glow" href="#/demo">
              Run the demo factory
            </a>
            <a className="button secondary" href="#evidence">
              Audit the real claim
            </a>
            <a className="button secondary" href={REPO_URL}>
              Read the code
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
