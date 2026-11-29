// SPDX-License-Identifier: Apache-2.0
// The run on a public network, in five numbers, each from the run record.

import { CountUp } from '../components/CountUp';
import { NETWORK_TITLE, PUBLIC_RUN } from '../data/evidence';
import { TEST_COUNT } from '../data/project';
import { dayLabel } from '../lib/format';
import { runStats } from '../lib/proofs';

export const Stats = () => {
  if (!PUBLIC_RUN) return null;
  const stats = runStats(PUBLIC_RUN);
  const network = NETWORK_TITLE[PUBLIC_RUN.network] ?? PUBLIC_RUN.network;
  const claim = stats.firstClaim;
  return (
    <section className="section stats night" aria-labelledby="stats-title">
      <div className="container">
        <h2 id="stats-title" className="eyebrow">
          The run on {network}, counted
        </h2>
        <dl className="stats-grid">
          {claim && (
            <>
              <div data-reveal="item">
                <dt>hourly match claimed for {dayLabel(claim.date)}, accepted on chain</dt>
                <dd className="stat-figure solar-text">
                  <CountUp value={claim.matchBps / 100} decimals={2} suffix="%" />
                </dd>
              </div>
              <div data-reveal="item">
                <dt>of 24 hours matched in full that day</dt>
                <dd className="stat-figure">
                  <CountUp value={claim.fullHours} />
                </dd>
              </div>
            </>
          )}
          <div data-reveal="item">
            <dt>nullifiers spent across {stats.claims} claims, 24 per claim</dt>
            <dd className="stat-figure">
              <CountUp value={stats.nullifiers} />
            </dd>
          </div>
          <div data-reveal="item">
            <dt>transactions proved and accepted</dt>
            <dd className="stat-figure">
              <CountUp value={stats.transactions} />
            </dd>
          </div>
          <div data-reveal="item">
            <dt>tests across the contract, SDK, CLI and app</dt>
            <dd className="stat-figure">
              <CountUp value={TEST_COUNT} />
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
};
