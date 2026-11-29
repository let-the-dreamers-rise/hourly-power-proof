// SPDX-License-Identifier: Apache-2.0
// Audit the real claim: the factory's audit package for one day of the public
// run, checked in this browser against the ledger just read from the network.

import { useState } from 'react';
import type { Ledger } from '@hourmark/contract';
import { ChartLegend, HourChart } from '../components/HourChart';
import { AuditPanel } from '../demo-ui/AuditPanel';
import { dayLabel, longDayLabel } from '../lib/format';
import { auditAgainstLedger, certificateWhByHour, type LiveAuditResult, type PublishedAudit } from '../live/liveAudit';
import type { LiveLedger } from '../live/liveLedger';
import type { LiveState } from '../live/useLiveLedger';

type Props = {
  /** The latest good read of the ledger, if any. */
  readonly live: LiveLedger | undefined;
  readonly readStatus: LiveState['status'];
  readonly address: string;
  readonly audits: readonly PublishedAudit[];
  readonly networkTitle: string;
  /** Used in the download file name and the CLI hint. */
  readonly network?: string;
};

/** A result belongs to one day and one read of the ledger; a new read clears it. */
type Checked = { readonly date: string; readonly ledger: Ledger; readonly result: LiveAuditResult };

const buttonLabel = (ready: boolean, status: LiveState['status']): string => {
  if (ready) return 'Check against the live ledger';
  return status === 'error' ? 'No ledger read to check against' : 'Waiting for the ledger read…';
};

const Result = ({ result, date, onCheck }: { readonly result: LiveAuditResult; readonly date: string; readonly onCheck: (t: boolean) => void }) => {
  if (result.status === 'error') {
    return (
      <p className="error-box small-text" role="alert">
        {result.message}
      </p>
    );
  }
  const { pkg, report, tampered } = result;
  return (
    <div className="live-audit-result">
      <figure className="live-audit-chart">
        <HourChart
          loadWh={pkg.meterDay.loadWh}
          certificateWh={certificateWhByHour(pkg)}
          label={`The factory's 24 hourly readings for ${longDayLabel(date)} and the ${pkg.certificates.length} certificates it used, as disclosed to the auditor`}
        />
        <ChartLegend />
        <figcaption className="muted small-text">
          Only the auditor sees this: the factory&rsquo;s 24 hourly readings and the {pkg.certificates.length}{' '}
          certificates behind the claim{tampered ? ', with the 02:00 reading halved' : ''}. The public ledger holds
          commitments to them and the one figure above.
        </figcaption>
      </figure>
      <AuditPanel audit={{ report, tampered }} onCheck={onCheck} level={3} titleId="live-audit-panel-title" />
    </div>
  );
};

type DayPickerProps = {
  readonly audits: readonly PublishedAudit[];
  readonly index: number;
  readonly live: LiveLedger | undefined;
  readonly onPick: (i: number) => void;
};

const DayPicker = ({ audits, index, live, onPick }: DayPickerProps) => (
  <div role="group" aria-label="Choose a claimed day" className="day-picker two">
    {audits.map((a, i) => {
      const onLedger = live?.view.claims.find((c) => c.date === a.date);
      return (
        <button key={a.date} type="button" className="day-button" aria-pressed={i === index} onClick={() => onPick(i)}>
          <span>{dayLabel(a.date)}</span>
          <span className="mono">{onLedger ? onLedger.match : ' '}</span>
        </button>
      );
    })}
  </div>
);

const PublicFigure = ({ live, date, readStatus }: { readonly live: LiveLedger | undefined; readonly date: string; readonly readStatus: LiveState['status'] }) => {
  const figure = live?.view.claims.find((c) => c.date === date);
  if (figure) {
    return (
      <p className="small-text">
        Public on the ledger for {longDayLabel(date)}: <strong className="mono">{figure.match}</strong> hourly,{' '}
        {figure.fullHours} of 24 hours in full, claimed by <span className="mono">{figure.claimant}</span>.
      </p>
    );
  }
  if (readStatus !== 'error' || live) return null;
  return (
    <p className="error-box small-text">
      The ledger could not be read, so there is nothing to check against yet. Use Read again above.
    </p>
  );
};

export const LiveAudit = ({ live, readStatus, address, audits, networkTitle, network = 'preview' }: Props) => {
  const [index, setIndex] = useState(0);
  const [checked, setChecked] = useState<Checked | undefined>();
  const chosen = audits[index];
  if (!chosen) return null;

  const ready = live !== undefined;
  const current = checked?.date === chosen.date && checked.ledger === live?.ledger ? checked.result : undefined;
  const fileName = `hourmark-${network}-audit-${chosen.date}.json`;
  const run = (tampered: boolean) => {
    if (!live) return;
    setChecked({ date: chosen.date, ledger: live.ledger, result: auditAgainstLedger(live.ledger, address, chosen, tampered) });
  };

  return (
    <section className="card live-audit" aria-labelledby="live-audit-title">
      <div>
        <p className="eyebrow">Audit the real claim yourself</p>
        <h3 id="live-audit-title">Check the factory&rsquo;s audit file against {networkTitle}</h3>
        <p className="muted small-text">
          A factory gives its auditor one file per claim: the hourly readings and the certificates behind the public
          figure. This factory is synthetic, so its files are published here. Your browser checks every opening in the
          file against the ledger it has just read from the network, so the file cannot show different numbers from
          the ones that were proved.
        </p>
      </div>
      <DayPicker audits={audits} index={index} live={live} onPick={setIndex} />
      <PublicFigure live={live} date={chosen.date} readStatus={readStatus} />
      <div className="step-actions">
        {/* aria-disabled rather than disabled, so the button stays focusable while the ledger loads */}
        <button type="button" className="button small" aria-disabled={!ready} onClick={() => run(false)}>
          {buttonLabel(ready, readStatus)}
        </button>
        {chosen.url && (
          <a className="button small secondary" href={chosen.url} download={fileName}>
            Download this audit package
          </a>
        )}
      </div>
      <div aria-live="polite">{current && <Result result={current} date={chosen.date} onCheck={run} />}</div>
      <p className="muted small-text">
        The same check from a terminal: <code>{`hourmark --network ${network} audit ${fileName}`}</code>
      </p>
    </section>
  );
};
