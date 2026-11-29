// SPDX-License-Identifier: Apache-2.0
//
// How it works, as a pinned stage: the ring stays put while the four parties'
// steps scroll past, and each step adds its layer. A rail fills with scroll.
// Under reduced motion the stage shows every layer and nothing pins.

import { useRef, useState } from 'react';
import { StoryStage } from '../components/StoryStage';
import { MOTION_OK, ScrollTrigger, gsap, useGSAP } from '../motion/gsap';
import { useMotionAllowed } from '../motion/hooks';

const STEPS = [
  {
    who: 'Certificate registry',
    title: 'Issues hourly certificates',
    body: 'One granular certificate per production hour, with EnergyTag-style fields, inserted into a commitment tree. Only the commitment goes on chain.',
    circuit: 'issueCertificateBatch',
  },
  {
    who: 'Meter-data provider',
    title: 'Attests the day',
    body: 'The party that already reads the meter commits the 24 hourly readings, salted, so the commitment reveals nothing about the curve.',
    circuit: 'attestMeterDay',
  },
  {
    who: 'Factory',
    title: 'Proves the match',
    body: 'On its own machine, the factory proves that the readings were attested and that each certificate was issued to it, for that hour, from a renewable source, and never used before. The circuit computes the match and publishes only the figure, and spends 24 nullifiers, real or padding.',
    circuit: 'claimDay',
  },
  {
    who: 'Auditor',
    title: 'Checks the openings',
    body: 'For assurance, the factory gives its auditor the openings behind one claim. The auditor checks each one against the public ledger, so the numbers cannot differ from what was proved.',
    circuit: 'verifyAuditPackage',
  },
] as const;

export const PartiesStory = () => {
  const root = useRef<HTMLElement>(null);
  const motion = useMotionAllowed();
  const [step, setStep] = useState(1);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const q = gsap.utils.selector(root);
        q('.story-step').forEach((el, i) =>
          ScrollTrigger.create({
            trigger: el,
            start: 'top 62%',
            end: 'bottom 62%',
            onToggle: (self) => {
              if (self.isActive) setStep(i + 1);
            },
          }),
        );
        gsap.fromTo(
          q('.rail-fill'),
          { scaleY: 0 },
          { scaleY: 1, ease: 'none', scrollTrigger: { trigger: q('.story-steps')[0], start: 'top 62%', end: 'bottom 62%', scrub: true } },
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const shown = motion ? step : STEPS.length;
  return (
    <section className="section story" id="how" aria-labelledby="how-title" ref={root}>
      <div className="container">
        <div className="section-head">
          <p className="eyebrow">Four parties, one contract</p>
          <h2 id="how-title" data-reveal="heading">
            How a claim is built
          </h2>
        </div>
        <div className="story-grid">
          <StoryStage step={shown} />
          <div className="story-rail" aria-hidden="true">
            <span className="rail-fill" />
          </div>
          <ol className="story-steps">
            {STEPS.map((s, i) => (
              <li key={s.title} className="story-step" data-active={i + 1 === shown || !motion}>
                <span className="step-number mono" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <p className="eyebrow">{s.who}</p>
                <h3>{s.title}</h3>
                <p className="muted">{s.body}</p>
                <code className="circuit-name">{s.circuit}</code>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};
