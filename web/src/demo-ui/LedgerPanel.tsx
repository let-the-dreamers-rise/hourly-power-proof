// SPDX-License-Identifier: Apache-2.0
// The contract's whole public state. If it is not shown here, it is not on chain.

import type { DemoWorld } from '../demo/engine';
import { ledgerView, type LedgerField } from '../demo/ledgerView';
import { dayLabel } from '../lib/format';

type Props = { readonly world?: DemoWorld; readonly changed: readonly LedgerField[] };

const Row = ({
  label,
  field,
  changed,
  children,
}: {
  readonly label: string;
  readonly field: LedgerField | readonly LedgerField[];
  readonly changed: readonly LedgerField[];
  readonly children: React.ReactNode;
}) => {
  const fields = Array.isArray(field) ? field : [field];
  const isChanged = fields.some((f) => changed.includes(f));
  return (
    <div className={isChanged ? 'ledger-row changed' : 'ledger-row'}>
      <dt>
        {label}
        {isChanged && <span className="visually-hidden"> (changed by the last step)</span>}
      </dt>
      <dd>{children}</dd>
    </div>
  );
};

export const LedgerPanel = ({ world, changed }: Props) => {
  const view = world ? ledgerView(world.sim.ledger) : undefined;
  return (
    <section className="card panel public-panel" aria-labelledby="ledger-title">
      <header className="panel-head">
        <div>
          <h2 id="ledger-title">Public ledger</h2>
          <p className="muted small-text">What anyone can read from the contract on Midnight.</p>
        </div>
        <span className="chip">Public</span>
      </header>
      {!view ? (
        <div className="empty-state">
          <p>No contract yet.</p>
          <p className="muted small-text">Run the first step to deploy one.</p>
        </div>
      ) : (
        <>
          <dl className="ledger">
            <Row label="Operator" field="operator" changed={changed}>
              <span className="mono">{view.operator}</span>
            </Row>
            <Row label="Issuers" field="issuers" changed={changed}>
              <span className="mono">{view.issuers.join(', ') || 'none'}</span>
            </Row>
            <Row label="Attestors" field="attestors" changed={changed}>
              <span className="mono">{view.attestors.join(', ') || 'none'}</span>
            </Row>
            <Row label="Certificate commitments" field={['certificatesIssued', 'certificateRoot']} changed={changed}>
              <span className="mono">{view.certificatesIssued}</span> <span className="muted">root</span>{' '}
              <span className="mono">{view.certificateRoot}</span>
            </Row>
            <Row label="Meter-day commitments" field={['meterDaysAttested', 'meterDayRoot']} changed={changed}>
              <span className="mono">{view.meterDaysAttested}</span> <span className="muted">root</span>{' '}
              <span className="mono">{view.meterDayRoot}</span>
            </Row>
            <Row label="Spent nullifiers" field="nullifiers" changed={changed}>
              <span className="mono">{view.nullifiers.length}</span>
              {view.nullifiers.length > 0 && (
                <span className="muted small-text"> one per hour slot; real and padding look the same</span>
              )}
              {view.nullifiers.length > 0 && (
                <span className="nullifier-strip mono" aria-label="First nullifiers">
                  {view.nullifiers.slice(0, 4).join(' ')} {view.nullifiers.length > 4 ? '…' : ''}
                </span>
              )}
            </Row>
          </dl>
          <div className={changed.includes('claims') ? 'claims changed' : 'claims'}>
            <h3 className="eyebrow">Claims</h3>
            {view.claims.length === 0 ? (
              <p className="muted small-text">No claims yet.</p>
            ) : (
              <table className="claims-table">
                <thead>
                  <tr>
                    <th scope="col">Claimant</th>
                    <th scope="col">Day</th>
                    <th scope="col">Hourly match</th>
                    <th scope="col">Full hours</th>
                  </tr>
                </thead>
                <tbody>
                  {view.claims.map((c) => (
                    <tr key={c.id}>
                      <td className="mono">{c.claimant}</td>
                      <td>{dayLabel(c.date)}</td>
                      <td className="mono strong">{c.match}</td>
                      <td className="mono">{c.fullHours} / 24</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          <p className="small-text muted">
            Not on the ledger: the 24 readings, which hours had certificates, any certificate&rsquo;s size, device or
            holder, and the supply point.
          </p>
        </>
      )}
    </section>
  );
};
