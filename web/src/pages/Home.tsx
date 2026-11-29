// SPDX-License-Identifier: Apache-2.0
import { Evidence } from '../sections/Evidence';
import { Hero } from '../sections/Hero';
import { HiddenPublic } from '../sections/HiddenPublic';
import { HowItWorks } from '../sections/HowItWorks';
import { Integrate } from '../sections/Integrate';
import { JapanFirst } from '../sections/JapanFirst';
import { Objections } from '../sections/Objections';
import { TwoAnswers } from '../sections/TwoAnswers';

export const Home = () => (
  <>
    <Hero />
    <TwoAnswers />
    <HowItWorks />
    <HiddenPublic />
    <section className="section cta-band" aria-labelledby="cta-title">
      <div className="container cta-row">
        <div>
          <h2 id="cta-title">Play the factory, then try to cheat</h2>
          <p className="muted">Six steps, four parties, the real contract. About two minutes.</p>
        </div>
        <a className="button" href="#/demo">
          Run the demo factory
        </a>
      </div>
    </section>
    <Evidence />
    <JapanFirst />
    <Integrate />
    <Objections />
  </>
);
