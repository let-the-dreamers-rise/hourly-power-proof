// SPDX-License-Identifier: Apache-2.0
import { DEMO_STEPS, PARTY_LABEL } from '../demo/steps';

type Props = { readonly completed: number; readonly busyIndex: number | null };

export const StepRail = ({ completed, busyIndex }: Props) => (
  <ol className="step-rail" aria-label="Walkthrough steps">
    {DEMO_STEPS.map((s, i) => {
      const status = i < completed ? 'done' : i === completed ? 'current' : 'todo';
      return (
        <li key={s.id} className={`rail-item ${status}`} aria-current={status === 'current' ? 'step' : undefined}>
          <span className="rail-index mono" aria-hidden="true">
            {i < completed ? '✓' : i + 1}
          </span>
          <span className="rail-text">
            <span className="rail-party">{PARTY_LABEL[s.party]}</span>
            <span className="rail-title">{s.title}</span>
          </span>
          <span className="visually-hidden">
            {status === 'done' ? '(done)' : busyIndex === i ? '(running)' : status === 'current' ? '(next)' : ''}
          </span>
        </li>
      );
    })}
  </ol>
);
