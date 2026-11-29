// SPDX-License-Identifier: Apache-2.0
import { formatBps } from '@hourmark/sdk';
import { STORY } from '../data/grid';

export const Hero = () => (
  <section className="hero" aria-labelledby="hero-title">
    <div className="container hero-grid">
      <div className="hero-copy">
        <p className="eyebrow">Hourly clean-power proofs on Midnight</p>
        <h1 id="hero-title">Prove every hour was clean. Keep the load curve private.</h1>
        <p className="lead">
          Buyers and regulators are starting to ask whether a factory&rsquo;s power was renewable in the hour it was
          used, not just over the year. Hourmark lets a factory prove its hourly match, and that no certificate was
          counted twice, without publishing when its lines run.
        </p>
        <div className="hero-actions">
          <a className="button" href="#/demo">
            Run the demo factory
          </a>
          <a className="button secondary" href="#evidence">
            See the on-chain runs
          </a>
        </div>
        <p className="muted small-text">The demo runs the real contract in your browser. No wallet, no sign-up.</p>
      </div>
      <dl className="hero-figures" aria-label="The demo week in two numbers">
        <div className="figure-block">
          <dt>Renewable by yearly-style volume matching</dt>
          <dd className="figure">{formatBps(STORY.volumeBps)}</dd>
        </div>
        <div className="figure-block solar">
          <dt>Renewable in the same hour it was used</dt>
          <dd className="figure">{formatBps(STORY.hourlyBps)}</dd>
        </div>
        <p className="figure-note muted">
          Same factory, same certificates, one week in November. Grid solar is real TEPCO data; the factory is
          synthetic.
        </p>
      </dl>
    </div>
  </section>
);
