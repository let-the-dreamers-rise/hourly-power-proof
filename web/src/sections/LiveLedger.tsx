// SPDX-License-Identifier: Apache-2.0
// The deployed contract's ledger, read now from the network's indexer.

import { clockTime, dayLabel, shortHex } from '../lib/format';
import type { LiveLedger as Live } from '../live/liveLedger';
import type { LiveState } from '../live/useLiveLedger';

/** The read itself lives in the Evidence section, shared with the audit card. */
type Props = { readonly state: LiveState; readonly refresh: () => Promise<void>; readonly networkTitle: string };

const Skeleton = () => (
  <div className="live-skeleton" aria-hidden="true">
    <span />
    <span />
    <span />
  </div>
);

/** One short line for screen readers; the figures stay out of the live region. */
const statusText = (state: LiveState): string => {
  if (state.status === 'loading') return 'Reading the ledger…';
  if (state.status === 'ready') return `Read at ${clockTime(state.at)}`;
  return state.last && state.at !== undefined
    ? `Could not read the ledger: ${state.message}. Showing the read from ${clockTime(state.at)}.`
    : `Could not read the ledger: ${state.message}.`;
};

const Figures = ({ data }: { readonly data: Live }) => (
  <>
    <dl className="live-figures">
      <div>
        <dt>Certificates issued</dt>
        <dd className="mono">{data.view.certificatesIssued}</dd>
      </div>
      <div>
        <dt>Meter-days attested</dt>
        <dd className="mono">{data.view.meterDaysAttested}</dd>
      </div>
      <div>
        <dt>Claims</dt>
        <dd className="mono">{data.view.claims.length}</dd>
      </div>
      <div>
        <dt>Nullifiers spent</dt>
        <dd className="mono">{data.view.nullifiers.length}</dd>
      </div>
    </dl>
    {data.view.claims.length === 0 ? (
      <p className="muted small-text">No claims recorded yet.</p>
    ) : (
      <ul className="claim-list">
        {data.view.claims.map((c) => (
          <li key={c.id}>
            <span className="chip ok">On chain</span> <span className="mono">{c.claimant}</span> {dayLabel(c.date)}:{' '}
            <strong className="mono">{c.match}</strong> hourly, {c.fullHours} of 24 hours in full
          </li>
        ))}
      </ul>
    )}
    <p className="muted small-text mono">
      Last contract transaction {shortHex(data.lastTxHash, 16)} at block {data.blockHeight}
    </p>
  </>
);

export const LiveLedger = ({ state, refresh, networkTitle }: Props) => {
  const loading = state.status === 'loading';
  const data = state.status === 'ready' ? state.data : state.last;
  return (
    <div className="card live-card" aria-busy={loading}>
      <div className="live-head">
        <div>
          <p className="eyebrow">Live from the {networkTitle} indexer</p>
          <h3>The contract&rsquo;s ledger right now</h3>
          <p className="muted small-text">
            Read by this page directly from the network, decoded with the contract&rsquo;s compiled ledger layout.
          </p>
        </div>
        {/* aria-disabled rather than disabled, so keyboard focus stays on the button while it reads */}
        <button
          type="button"
          className="button small secondary"
          aria-disabled={loading}
          onClick={() => {
            if (!loading) void refresh();
          }}
        >
          {loading ? 'Reading…' : 'Read again'}
        </button>
      </div>
      <p className={state.status === 'error' ? 'error-box small-text' : 'muted small-text'} role="status">
        {statusText(state)}
        {state.status === 'error' && ' The recorded transactions below are unaffected.'}
      </p>
      {!data && loading && <Skeleton />}
      {data && <Figures data={data} />}
    </div>
  );
};
