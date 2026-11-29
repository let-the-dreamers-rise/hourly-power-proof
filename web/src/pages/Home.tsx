// SPDX-License-Identifier: Apache-2.0
//
// The story page, in the Daylight direction: the night-and-day contrast of
// hourly matching carries the whole page. Order: the claim, the proof it ran
// on a public network, the gap, how a claim is built, what the contract
// enforces, what stays private, a toy, live evidence, numbers, who it is for,
// integration, objections, and the close.

import { useRef } from 'react';
import { useReveal, useScrollRefresh } from '../motion/useReveal';
import { BeforeAfter } from '../sections/BeforeAfter';
import { ClosingCta } from '../sections/ClosingCta';
import { DaylightHero } from '../sections/DaylightHero';
import { Evidence } from '../sections/Evidence';
import { Guarantees } from '../sections/Guarantees';
import { HiddenPublic } from '../sections/HiddenPublic';
import { Integrate } from '../sections/Integrate';
import { JapanFirst } from '../sections/JapanFirst';
import { Objections } from '../sections/Objections';
import { PartiesStory } from '../sections/PartiesStory';
import { Playground } from '../sections/Playground';
import { ProofMarquee } from '../sections/ProofMarquee';
import { Stats } from '../sections/Stats';

export const Home = () => {
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);
  useScrollRefresh(root);
  return (
    <div className="story-page" ref={root}>
      <DaylightHero />
      <ProofMarquee />
      <BeforeAfter />
      <PartiesStory />
      <Guarantees />
      <HiddenPublic />
      <Playground />
      <Evidence />
      <Stats />
      <JapanFirst />
      <Integrate />
      <Objections />
      <ClosingCta />
    </div>
  );
};
