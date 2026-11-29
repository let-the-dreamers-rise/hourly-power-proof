// SPDX-License-Identifier: Apache-2.0
// Modified factory software against the unmodified contract.

import { ATTACKS, type AttackId } from '../demo/attacks';
import type { AttackState } from '../demo/useDemo';

type Props = {
  readonly attacks: Partial<Readonly<Record<AttackId, AttackState>>>;
  readonly onTry: (id: AttackId) => void;
};

const Result = ({ state }: { readonly state?: AttackState }) => {
  if (!state) return null;
  if (state.status === 'running') return <p className="small-text muted">Running the claim circuit&hellip;</p>;
  if (state.status === 'error') return <p className="small-text error-text">Could not set up this attempt: {state.message}</p>;
  if (!state.refused) {
    return (
      <p className="attack-result error-text" role="alert">
        The contract accepted this attempt. That is a bug; please report it.
      </p>
    );
  }
  return (
    <p className="attack-result" role="status">
      <span className="chip refused">Refused</span> <code>{state.error}</code>
      <span className="muted small-text unchanged">
        {state.asExpected
          ? 'No proof can exist for this claim, so nothing reaches the ledger.'
          : 'Refused by a different check than the one this attempt targets.'}
      </span>
    </p>
  );
};

export const CheatPanel = ({ attacks, onTry }: Props) => (
  <section className="section-tight" aria-labelledby="cheat-title">
    <div className="section-head">
      <p className="eyebrow">Now be the dishonest factory</p>
      <h2 id="cheat-title">Try to inflate the claim</h2>
      <p className="muted">
        Each attempt runs the real claim circuit with the factory&rsquo;s own software changed to cheat. The contract
        does not trust the factory&rsquo;s software, so every attempt fails before a proof can exist.
      </p>
    </div>
    <ul className="attack-grid">
      {ATTACKS.map((a) => {
        const state = attacks[a.id];
        return (
          <li key={a.id} className="card attack-card">
            <h3>{a.title}</h3>
            <p>{a.cheat}</p>
            <p className="muted small-text">{a.rule}</p>
            <button
              type="button"
              className="button small secondary"
              onClick={() => onTry(a.id)}
              disabled={state?.status === 'running'}
            >
              {state?.status === 'done' ? 'Try again' : 'Try it'}
            </button>
            <Result state={state} />
          </li>
        );
      })}
    </ul>
  </section>
);
