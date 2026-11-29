// SPDX-License-Identifier: Apache-2.0
// The next step to run, and the outcome of the one just run.

import { doubleClaimRefusal, lastEvent, type DemoEvent, type DemoWorld } from '../demo/engine';
import { DEMO_STEPS, PARTY_LABEL } from '../demo/steps';
import type { DemoState } from '../demo/useDemo';
import { formatMs } from '../lib/format';
import { Refusal } from './Refusal';

type Props = {
  readonly state: DemoState;
  readonly onNext: () => void;
  readonly onAll: () => void;
  readonly onReset: () => void;
};

const Outcome = ({ world }: { readonly world: DemoWorld }) => {
  const event = lastEvent(world);
  const refusal = doubleClaimRefusal(world);
  if (!event) return null;
  return (
    <>
      {refusal && <Refusal message={refusal.error ?? 'refused'} />}
      {event !== refusal && <EventLine event={event} />}
    </>
  );
};

const EventLine = ({ event }: { readonly event: DemoEvent }) => {
  return (
    <p className="outcome" role="status">
      <span className={event.ok ? 'chip ok' : 'chip refused'}>{event.ok ? 'Accepted' : 'Refused'}</span>{' '}
      {event.summary}.{' '}
      <span className="muted">
        Circuit ran in {formatMs(event.ms)} in this browser; on Preprod this step is also proved and submitted.
      </span>
    </p>
  );
};

export const StepCard = ({ state, onNext, onAll, onReset }: Props) => {
  const step = DEMO_STEPS[state.completed];
  const finished = !step;
  return (
    <section className="card step-panel" aria-labelledby="step-title">
      {finished ? (
        <>
          <p className="eyebrow">Walkthrough complete</p>
          <h2 id="step-title">Every rule held</h2>
          <p className="muted">
            The honest claim was accepted, the double claim was refused, and the auditor confirmed the figure. Try the
            cheats below, or start over with fresh keys.
          </p>
        </>
      ) : (
        <>
          <p className="eyebrow">
            Step {state.completed + 1} of {DEMO_STEPS.length} &middot; {PARTY_LABEL[step.party]}
          </p>
          <h2 id="step-title">{step.title}</h2>
          <p className="muted">{step.body}</p>
        </>
      )}
      <div className="step-actions">
        {!finished && (
          <button type="button" className="button" onClick={onNext} disabled={state.busy !== null}>
            {state.busy ? 'Running the circuit…' : step.action}
          </button>
        )}
        {!finished && state.completed === 0 && (
          <button type="button" className="button secondary" onClick={onAll} disabled={state.busy !== null}>
            Run all six steps
          </button>
        )}
        {state.completed > 0 && (
          <button type="button" className="button secondary" onClick={onReset} disabled={state.busy !== null}>
            Start over
          </button>
        )}
      </div>
      {state.error && (
        <div className="error-box" role="alert">
          <p>
            <strong>That step did not run.</strong> {state.error}
          </p>
          <button type="button" className="button small secondary" onClick={onNext}>
            Try again
          </button>
        </div>
      )}
      {state.world && !state.error && <Outcome world={state.world} />}
    </section>
  );
};
