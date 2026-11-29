// SPDX-License-Identifier: Apache-2.0
import { useMemo } from 'react';
import { GRID, SHARE } from '../data/grid';
import { DEMO_STEPS } from '../demo/steps';
import { useDemo } from '../demo/useDemo';
import { AuditPanel } from '../demo-ui/AuditPanel';
import { CheatPanel } from '../demo-ui/CheatPanel';
import { EventLog } from '../demo-ui/EventLog';
import { FactoryPanel } from '../demo-ui/FactoryPanel';
import { LedgerPanel } from '../demo-ui/LedgerPanel';
import { StepCard } from '../demo-ui/StepCard';
import { StepRail } from '../demo-ui/StepRail';
import { longDayLabel } from '../lib/format';

const DATE = '2026-11-16';

export const Demo = () => {
  const ctx = useMemo(() => ({ date: DATE, share: SHARE, grid: GRID }), []);
  const { state, runNext, runAll, reset, tryAttack, reaudit } = useDemo(ctx);
  const busyIndex = state.busy ? DEMO_STEPS.findIndex((s) => s.id === state.busy) : null;
  const claimed = Boolean(state.world?.beforeClaim);

  return (
    <div className="demo-page">
      <div className="container">
        <header className="demo-head">
          <p className="eyebrow">No wallet needed</p>
          <h1>Run the demo factory</h1>
          <p className="lead">
            A synthetic two-shift auto-parts plant in the Tokyo area claims {longDayLabel(DATE)}. You play every party. Each step runs the
            compiled Hourmark contract in this browser; only the zero-knowledge proof and the network are skipped.
          </p>
        </header>
        <StepRail completed={state.completed} busyIndex={busyIndex} />
        <StepCard
          state={state}
          onNext={() => void runNext()}
          onAll={() => void runAll()}
          onReset={reset}
        />
        <div className="split">
          <FactoryPanel world={state.world} date={DATE} />
          <LedgerPanel world={state.world} changed={state.changed} />
        </div>
        {state.audit && <AuditPanel audit={state.audit} onCheck={reaudit} />}
        {claimed && <CheatPanel attacks={state.attacks} onTry={(id) => void tryAttack(id)} />}
        <EventLog events={state.world?.events ?? []} />
      </div>
    </div>
  );
};
