// SPDX-License-Identifier: Apache-2.0
import type { DemoEvent } from '../demo/engine';
import { PARTY_LABEL } from '../demo/steps';
import { formatMs } from '../lib/format';

export const EventLog = ({ events }: { readonly events: readonly DemoEvent[] }) => (
  <details className="card event-log">
    <summary>Every contract call so far ({events.length})</summary>
    {events.length === 0 ? (
      <p className="muted small-text">Nothing has run yet.</p>
    ) : (
      <ol>
        {events.map((e) => (
          <li key={e.seq}>
            <span className={e.ok ? 'chip ok' : 'chip refused'}>{e.ok ? 'ok' : 'refused'}</span>
            <code>{e.action}</code>
            <span>
              {PARTY_LABEL[e.party]}: {e.summary}
              {e.error ? ` (${e.error})` : ''}
            </span>
            <span className="mono muted small-text">{formatMs(e.ms)}</span>
          </li>
        ))}
      </ol>
    )}
  </details>
);
