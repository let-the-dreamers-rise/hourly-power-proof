// SPDX-License-Identifier: Apache-2.0
//
// What the contract enforces, one card per rule, with the exact message the
// contract refuses a breaking claim with. The demo lets a visitor try each.

import { useRef, type ComponentType } from 'react';
import {
  ExactFigureArt,
  NeverTwiceArt,
  OwnAccountArt,
  PaddingArt,
  RenewableArt,
  SameHourArt,
} from '../components/GuaranteeArt';
import { useInView } from '../motion/hooks';

type Card = {
  readonly title: string;
  readonly body: string;
  readonly refusal: string | null;
  readonly Art: ComponentType;
  readonly size: 'wide' | 'narrow';
};

const CARDS: readonly Card[] = [
  {
    title: 'Only the same hour counts',
    body: 'A certificate from 14:00 fills 14:00 and nothing else, so midday surplus cannot cover the night shift.',
    refusal: 'certificate is for another hour',
    Art: SameHourArt,
    size: 'wide',
  },
  {
    title: 'Only certificates issued to the factory',
    body: 'Each certificate names its holder. Another company’s certificates do not open for this factory’s key.',
    refusal: 'certificate belongs to another account',
    Art: OwnAccountArt,
    size: 'narrow',
  },
  {
    title: 'Only renewable sources',
    body: 'Solar, wind, hydro, geothermal and biomass count. A certificate from a gas plant does not.',
    refusal: 'certificate is not from a renewable source',
    Art: RenewableArt,
    size: 'narrow',
  },
  {
    title: 'Never counted twice',
    body: 'Using a certificate spends its nullifier on the public ledger, across every buyer and every meter.',
    refusal: 'certificate already claimed',
    Art: NeverTwiceArt,
    size: 'narrow',
  },
  {
    title: '24 slots in every claim',
    body: 'Every claim spends 24 nullifiers, real or padding, so nobody learns which hours had certificates.',
    refusal: null,
    Art: PaddingArt,
    size: 'narrow',
  },
  {
    title: 'The figure is exactly what the readings give',
    body: 'The circuit recomputes the hourly match from the attested readings and the certificates. Round it up and no proof exists.',
    refusal: 'match is overstated',
    Art: ExactFigureArt,
    size: 'wide',
  },
];

export const Guarantees = () => {
  const ref = useRef<HTMLUListElement>(null);
  const inView = useInView(ref);
  return (
    <section className="section night" id="rules" aria-labelledby="rules-title">
      <div className="container">
        <div className="section-head">
          <p className="eyebrow">What the contract enforces</p>
          <h2 id="rules-title" data-reveal="heading">
            Six rules a claim cannot break
          </h2>
          <p className="lead">
            Each rule is checked inside the proof. A claim that breaks one has no valid proof, so it never reaches the
            ledger. The demo lets you try every one.
          </p>
        </div>
        <ul className="bento" ref={ref} data-inview={inView}>
          {CARDS.map(({ title, body, refusal, Art, size }) => (
            <li key={title} className={`card bento-card ${size}`} data-reveal="item">
              <Art />
              <h3>{title}</h3>
              <p className="muted">{body}</p>
              {refusal ? (
                <p className="bento-refusal small-text">
                  <span className="chip refused">Refused</span> <code>{refusal}</code>
                </p>
              ) : (
                <p className="bento-refusal small-text">
                  <span className="chip ok">Always</span> <code>24 nullifiers per claim</code>
                </p>
              )}
            </li>
          ))}
        </ul>
        <p className="source-note muted">
          One more: a certificate must open a leaf in the registry&rsquo;s commitment tree, so an invented one is
          refused with <code>certificate path has an unknown root</code>.
        </p>
      </div>
    </section>
  );
};
