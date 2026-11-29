// SPDX-License-Identifier: Apache-2.0
import { SYNTHETIC_NOTICE, TEPCO_SOURCE } from '@hourmark/demo';
import { REPO_URL } from '../data/project';
import { Wordmark } from './Brand';
import { HourStrip } from './HourStrip';

export const Footer = () => (
  <footer className="site-footer night">
    <div className="container">
      <HourStrip />
      <div className="footer-grid">
        <div>
          <Wordmark />
          <p className="muted">
            Hourly clean-power proofs on Midnight. Open source under Apache-2.0. A Midnight Buildathon project; no
            production users yet.
          </p>
          <p className="muted small-text">
            <a href={REPO_URL}>Source code on GitHub</a>
          </p>
        </div>
        <div>
          <h2 className="eyebrow">Data used here</h2>
          <p className="muted small-text">
            Grid solar and demand: {TEPCO_SOURCE.publisher}, {TEPCO_SOURCE.dataset}, Tokyo area, 16 to 22 November
            2026, retrieved {TEPCO_SOURCE.retrieved}. <a href={TEPCO_SOURCE.url}>Source</a>.
          </p>
          <p className="muted small-text">{SYNTHETIC_NOTICE}</p>
          <p className="muted small-text">
            Certificates: demo issuance by a demo registry key. They model a hypothetical solar PPA whose output follows
            the real TEPCO-area curve.
          </p>
        </div>
      </div>
    </div>
  </footer>
);
