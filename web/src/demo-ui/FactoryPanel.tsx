// SPDX-License-Identifier: Apache-2.0
// The factory's own machine. Everything here stays off the ledger.

import { dayStartHour, formatBps, parseMeterCsv, pseudonym, toHex } from '@hourmark/sdk';
import { meterCsv, SYNTHETIC_NOTICE } from '@hourmark/demo';
import { ChartLegend, HourChart } from '../components/HourChart';
import type { DemoWorld } from '../demo/engine';
import { formatEnergy, hourLabel, shortHex } from '../lib/format';

type Props = { readonly world?: DemoWorld; readonly date: string };

const sum = (xs: readonly bigint[]) => xs.reduce((a, b) => a + b, 0n);

export const FactoryPanel = ({ world, date }: Props) => {
  const loadWh = parseMeterCsv(meterCsv(date), date).loadWh;
  const bundles = world?.bundles ?? [];
  const start = dayStartHour(date);
  const hourOf = (productionHour: bigint) => Number(productionHour - start);
  const certificateWh = Array.from({ length: 24 }, (_, h) => {
    const b = bundles.find((x) => hourOf(x.certificate.productionHour) === h);
    return b?.certificate.bundleQuantityWh ?? 0n;
  });
  const attested = world?.meterDays[0];
  const plan = world?.plan;
  const label = plan
    ? `Factory view: ${formatBps(plan.match.matchBps)} matched hour by hour`
    : 'Factory view: hourly load and certificates held';

  return (
    <section className="card panel private-panel" aria-labelledby="factory-title">
      <header className="panel-head">
        <div>
          <h2 id="factory-title">Factory device</h2>
          <p className="muted small-text">Only the factory sees this panel.</p>
        </div>
        <span className="chip ok">Private</span>
      </header>
      <dl className="facts">
        <div>
          <dt>Claimant key</dt>
          <dd className="mono">{world ? pseudonym(world.ids.factory.publicKey) : '–'}</dd>
        </div>
        <div>
          <dt>Secret key</dt>
          <dd className="mono">{world ? `${toHex(world.ids.factory.secretKey).slice(0, 4)}••••••` : '–'}</dd>
        </div>
        <div>
          <dt>Consumption</dt>
          <dd className="mono">{formatEnergy(sum(loadWh))}</dd>
        </div>
        <div>
          <dt>Certificates held</dt>
          <dd className="mono">
            {bundles.length > 0 ? `${bundles.length}, ${formatEnergy(sum(bundles.map((b) => b.certificate.bundleQuantityWh)))}` : 'None yet'}
          </dd>
        </div>
      </dl>
      <HourChart loadWh={loadWh} certificateWh={certificateWh} label={label} />
      <ChartLegend />
      <p className="synthetic-note small-text">{SYNTHETIC_NOTICE}</p>
      {bundles.length > 0 && (
        <details className="held-list">
          <summary>Certificate openings ({bundles.length})</summary>
          <ul>
            {bundles.map((b) => (
              <li key={b.bundleId} className="mono small-text">
                {hourLabel(hourOf(b.certificate.productionHour))}{' '}
                {formatEnergy(b.certificate.bundleQuantityWh)} &middot; leaf {String(b.treeIndex)} &middot; secret{' '}
                {shortHex(b.certificate.bundleSecret, 6)}
              </li>
            ))}
          </ul>
        </details>
      )}
      {attested && (
        <p className="small-text muted">
          Meter-day attested at leaf <span className="mono">{String(attested.index)}</span>, salt{' '}
          <span className="mono">{shortHex(attested.meterDay.salt, 6)}</span>.
        </p>
      )}
    </section>
  );
};
