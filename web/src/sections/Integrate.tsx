// SPDX-License-Identifier: Apache-2.0

const SDK = `import {
  importGcBundle, parseMeterCsv, buildMeterDay,
  planClaim, preflightClaim, parseAuditPackage, verifyAuditPackage,
} from '@hourmark/sdk';

// Registry export (EnergyTag-style GC bundle, one hour each)
const held = await Promise.all(bundles.map((b) => importGcBundle(b)));

// Smart-meter export: 48 half-hour kWh rows or 24 hourly rows
const readings = parseMeterCsv(csv, '2026-11-16');

// Pick one certificate per hour and run the circuit's checks off-chain
const plan = planClaim({ meterDay, meterDayIndex, holdings: held, ledger });
const problems = preflightClaim(plan, ledger); // [] means go

// Auditor side: the file is untrusted input, the contract address is the auditor's own
const pkg = parseAuditPackage(fileText);
const report = verifyAuditPackage(ledger, pkg, { contractAddress });`;

const CLI = `# a local Midnight network in Docker (node, indexer, proof server)
./scripts/local-network.sh up

# the whole scenario: deploy, register, issue, attest, claim, refused double claim
pnpm --filter @hourmark/cli hourmark --network preview demo --days 2

# read-only, no wallet: the public ledger, and a published audit file checked against it
pnpm --filter @hourmark/cli hourmark --network preview status
pnpm --filter @hourmark/cli hourmark --network preview audit ../deployments/preview-audit/2026-11-16.json`;

const PIECES = [
  { name: '@hourmark/contract', body: 'The Compact contract, its compiled circuits, witnesses, and an in-memory simulator.' },
  { name: '@hourmark/sdk', body: 'Adapters for registry GC bundles and meter CSVs, claim planning, preflight, audit packages.' },
  { name: '@hourmark/cli', body: 'Operator tooling over Midnight.js: deploy, register, issue, attest, claim, status, audit.' },
  { name: '@hourmark/demo', body: 'The demo scenario and data, shared by the CLI and this page.' },
] as const;

export const Integrate = () => (
  <section className="section" id="integrate" aria-labelledby="integrate-title">
    <div className="container">
      <div className="section-head">
        <p className="eyebrow">For registries, utilities and ESG platforms</p>
        <h2 id="integrate-title" data-reveal="heading">Integrate with the data you already export</h2>
        <p className="lead">
          Nothing here needs a new data format. Registries export certificate bundles, meters export interval CSVs,
          and the SDK turns both into what the contract checks.
        </p>
      </div>
      <ul className="pieces">
        {PIECES.map((p) => (
          <li key={p.name} className="card piece" data-reveal="item">
            <code>{p.name}</code>
            <p className="muted">{p.body}</p>
          </li>
        ))}
      </ul>
      <div className="code-grid">
        <figure className="code-block">
          <figcaption>TypeScript SDK</figcaption>
          <pre tabIndex={0}>
            <code>{SDK}</code>
          </pre>
        </figure>
        <figure className="code-block">
          <figcaption>Command line</figcaption>
          <pre tabIndex={0}>
            <code>{CLI}</code>
          </pre>
        </figure>
      </div>
    </div>
  </section>
);
