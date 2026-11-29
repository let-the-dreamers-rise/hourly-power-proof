// SPDX-License-Identifier: Apache-2.0

const STEPS = [
  {
    who: 'Certificate registry',
    title: 'Issues hourly certificates',
    body: 'One granular certificate per production hour, with EnergyTag-style fields, inserted into a commitment tree. Only the commitment goes on chain.',
    circuit: 'issueCertificateBatch',
  },
  {
    who: 'Meter-data provider',
    title: 'Attests the day',
    body: 'The party that already reads the meter commits the 24 hourly readings, salted, so the commitment reveals nothing about the curve.',
    circuit: 'attestMeterDay',
  },
  {
    who: 'Factory',
    title: 'Proves the match',
    body: 'On its own machine, the factory proves that the readings were attested and that each certificate was issued to it, for that hour, from a renewable source, and never used before. The circuit computes the match and publishes only the figure.',
    circuit: 'claimDay',
  },
  {
    who: 'Auditor',
    title: 'Checks the openings',
    body: 'For assurance, the factory gives its auditor the openings behind one claim. The auditor checks each one against the public ledger, so the numbers cannot differ from what was proved.',
    circuit: 'verifyAuditPackage',
  },
] as const;

export const HowItWorks = () => (
  <section className="section" id="how" aria-labelledby="how-title">
    <div className="container">
      <div className="section-head">
        <p className="eyebrow">Four parties, one contract</p>
        <h2 id="how-title">How it works</h2>
      </div>
      <ol className="steps-grid">
        {STEPS.map((s, i) => (
          <li key={s.title} className="card step-card">
            <span className="step-number mono" aria-hidden="true">
              {String(i + 1).padStart(2, '0')}
            </span>
            <p className="eyebrow">{s.who}</p>
            <h3>{s.title}</h3>
            <p className="muted">{s.body}</p>
            <code className="circuit-name">{s.circuit}</code>
          </li>
        ))}
      </ol>
    </div>
  </section>
);
