// SPDX-License-Identifier: Apache-2.0
import type { ReactNode } from 'react';
import { publishedAudits } from '../data/auditPackages';
import { LOCAL, NETWORK_TITLE, PUBLIC_RUN, type DeploymentRecord } from '../data/evidence';
import { dayLabel, shortHex } from '../lib/format';
import { LIVE_INDEXERS } from '../live/liveLedger';
import { useLiveLedger } from '../live/useLiveLedger';
import { LiveAudit } from './LiveAudit';
import { LiveLedger } from './LiveLedger';

/** For development only: VITE_LOCAL_INDEXER lets the page read the local network live. */
const LOCAL_INDEXER = import.meta.env.VITE_LOCAL_INDEXER as string | undefined;

const liveSource = (record: DeploymentRecord | undefined): { indexer: string; address: string } | undefined => {
  if (!record?.contractAddress) return undefined;
  const indexer = record.network === 'local' ? LOCAL_INDEXER : LIVE_INDEXERS[record.network];
  return indexer ? { indexer, address: record.contractAddress } : undefined;
};

const CIRCUIT_LABEL: Readonly<Record<string, string>> = {
  deploy: 'Deploy contract',
  addIssuer: 'Register issuer',
  addAttestor: 'Register attestor',
  issueCertificateBatch: 'Issue certificates',
  attestMeterDay: 'Attest meter-day',
  claimDay: 'Claim day',
};

type RunProps = { readonly record: DeploymentRecord; readonly title: string; readonly note: string };
type LiveSource = { readonly indexer: string; readonly address: string };

const TxTable = ({ record }: { readonly record: DeploymentRecord }) => (
  <div className="table-scroll">
    <table className="tx-table">
      <thead>
        <tr>
          <th scope="col">Step</th>
          <th scope="col">Block</th>
          <th scope="col">Transaction hash</th>
        </tr>
      </thead>
      <tbody>
        {record.transactions.map((tx) => (
          <tr key={tx.txHash}>
            <th scope="row">{CIRCUIT_LABEL[tx.circuit] ?? tx.circuit}</th>
            <td className="mono">{tx.blockHeight}</td>
            <td className="mono">
              <span title={tx.txHash}>{shortHex(tx.txHash, 24)}</span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const ClaimList = ({ record }: { readonly record: DeploymentRecord }) => (
  <ul className="claim-list">
    {record.claims.map((c) => (
      <li key={c.claimId}>
        <span className="chip ok">Accepted</span> {dayLabel(c.date)}:{' '}
        <strong className="mono">{(c.matchBps / 100).toFixed(2)}%</strong> hourly, {c.fullHours} of 24 hours in full
      </li>
    ))}
    {record.doubleClaimAttempt && (
      <li>
        <span className="chip refused">Refused</span> {dayLabel(record.doubleClaimAttempt.date)}: same certificates for a
        second supply point. Contract message:{' '}
        <code>{record.doubleClaimAttempt.message.replace(/^failed assert: /, '')}</code>
      </li>
    )}
  </ul>
);

type BodyProps = RunProps & { readonly top?: ReactNode; readonly bottom?: ReactNode };

const RunBody = ({ record, title, note, top, bottom }: BodyProps) => (
  <div className="card evidence-card">
    {top}
    <div className="evidence-head">
      <h3>{title}</h3>
      <p className="muted small-text">{note}</p>
      {record.contractAddress && (
        <p className="mono small-text break">
          Contract <span title={record.contractAddress}>{record.contractAddress}</span>
        </p>
      )}
    </div>
    <TxTable record={record} />
    <ClaimList record={record} />
    {bottom}
  </div>
);

/** One read of the ledger, shared by the live figures and the audit card. */
const LiveRunRecord = ({ source, ...props }: RunProps & { readonly source: LiveSource }) => {
  const { state, refresh } = useLiveLedger(source.indexer, source.address);
  const data = state.status === 'ready' ? state.data : state.last;
  const audits = publishedAudits(props.record.network);
  return (
    <RunBody
      {...props}
      top={<LiveLedger state={state} refresh={refresh} networkTitle={props.title} />}
      bottom={
        audits.length > 0 && (
          <LiveAudit
            live={data}
            readStatus={state.status}
            address={source.address}
            audits={audits}
            networkTitle={props.title}
            network={props.record.network}
          />
        )
      }
    />
  );
};

const RunRecord = (props: RunProps) => {
  const source = liveSource(props.record);
  return source ? <LiveRunRecord {...props} source={source} /> : <RunBody {...props} />;
};

export const Evidence = () => (
  <section className="section" id="evidence" aria-labelledby="evidence-title">
    <div className="container">
      <div className="section-head">
        <p className="eyebrow">Proved, not simulated</p>
        <h2 id="evidence-title">On a real Midnight network</h2>
        <p className="lead">
          The browser demo skips proof generation. These runs did not: each step was proved on a Midnight proof server
          and accepted by the network. A refused claim never reaches the chain, because no valid proof for it exists.
        </p>
      </div>
      {PUBLIC_RUN ? (
        <RunRecord
          record={PUBLIC_RUN}
          title={NETWORK_TITLE[PUBLIC_RUN.network] ?? PUBLIC_RUN.network}
          note="Public Midnight test network on ledger 9, the same ledger as mainnet. Anyone can look these transactions up through its indexer."
        />
      ) : (
        <div className="card empty-state">
          <h3>Public-network run pending</h3>
          <p className="muted">
            The run on a public Midnight test network is next. Until it lands, the rehearsal below on a local Midnight
            network shows the same steps with real proofs.
          </p>
        </div>
      )}
      {LOCAL && (
        <RunRecord
          record={LOCAL}
          title={NETWORK_TITLE.local!}
          note="Node 2.1, indexer 4.4 and proof server 9.0 in Docker on a laptop. Real proofs, but not publicly verifiable."
        />
      )}
    </div>
  </section>
);
