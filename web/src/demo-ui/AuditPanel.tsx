// SPDX-License-Identifier: Apache-2.0
// The auditor's view: openings in, a check list out.

import { formatBps } from '@hourmark/sdk';
import type { AuditState } from '../demo/useDemo';

type Props = {
  readonly audit: AuditState;
  readonly onCheck: (tampered: boolean) => void;
  /** Heading level, so the panel fits the outline of the page it sits in. */
  readonly level?: 2 | 3;
  readonly titleId?: string;
};

type Check = AuditState['report']['checks'][number];

const CheckRow = ({ check }: { readonly check: Check }) => (
  <li className={check.ok ? 'check ok' : 'check failed'}>
    <span className="check-mark" aria-hidden="true">
      {check.ok ? '✓' : '✕'}
    </span>
    <span className="check-name">{check.name}</span>
    <span className="check-detail mono small-text">{check.detail}</span>
    <span className="visually-hidden">{check.ok ? 'passed' : 'failed'}</span>
  </li>
);

const isCertificateCheck = (c: Check) => c.name.startsWith('certificate at index');

/** Check names come from the package and can repeat, so rows are keyed by position. */
const rowKey = (c: Check, i: number) => `${i}:${c.name}`;

const CertificateGroup = ({ checks }: { readonly checks: readonly Check[] }) => {
  const failed = checks.filter((c) => !c.ok).length;
  const certificates = new Set(checks.map((c) => c.name.split(':')[0])).size;
  return (
    <li className={failed === 0 ? 'check ok' : 'check failed'}>
      <span className="check-mark" aria-hidden="true">
        {failed === 0 ? '✓' : '✕'}
      </span>
      <details className="check-group">
        <summary className="check-name">
          {certificates} certificates: issued on the ledger, held by the claimant, one per hour, spent by this claim
        </summary>
        <ul className="check-list nested">
          {checks.map((c, i) => (
            <CheckRow key={rowKey(c, i)} check={c} />
          ))}
        </ul>
      </details>
      <span className="check-detail mono small-text">
        {checks.length - failed} of {checks.length} checks passed
      </span>
    </li>
  );
};

export const AuditPanel = ({ audit, onCheck, level = 2, titleId = 'audit-title' }: Props) => {
  const { report, tampered } = audit;
  const Heading = level === 3 ? 'h3' : 'h2';
  const failed = report.checks.filter((c) => !c.ok).length;
  const certChecks = report.checks.filter(isCertificateCheck);
  const firstCert = report.checks.findIndex(isCertificateCheck);
  const before = report.checks.slice(0, firstCert < 0 ? report.checks.length : firstCert);
  const after = firstCert < 0 ? [] : report.checks.filter((c, i) => i > firstCert && !isCertificateCheck(c));
  return (
    <section className="card audit-panel" aria-labelledby={titleId}>
      <header className="panel-head">
        <div>
          <p className="eyebrow">Auditor</p>
          <Heading id={titleId}>{tampered ? 'An altered package' : 'The factory’s audit package'}</Heading>
          <p className="muted small-text">
            The factory shares the meter-day and certificate openings with its auditor only. The auditor checks each
            one against the public ledger.
          </p>
        </div>
        <span className={report.ok ? 'chip ok' : 'chip refused'}>{report.ok ? 'Verified' : `${failed} checks failed`}</span>
      </header>
      <ul className="check-list">
        {before.map((c, i) => (
          <CheckRow key={rowKey(c, i)} check={c} />
        ))}
        {certChecks.length > 0 && <CertificateGroup checks={certChecks} />}
        {after.map((c, i) => (
          <CheckRow key={rowKey(c, before.length + 1 + i)} check={c} />
        ))}
      </ul>
      {report.recomputed && (
        <p className="small-text">
          Recomputed from the openings: <strong className="mono">{formatBps(report.recomputed.matchBps)}</strong>,{' '}
          {String(report.recomputed.fullHours)} of 24 hours in full.
        </p>
      )}
      <div className="step-actions">
        {tampered ? (
          <button type="button" className="button small secondary" onClick={() => onCheck(false)}>
            Check the real package again
          </button>
        ) : (
          <button type="button" className="button small secondary" onClick={() => onCheck(true)}>
            Halve the 02:00 reading and check again
          </button>
        )}
      </div>
    </section>
  );
};
