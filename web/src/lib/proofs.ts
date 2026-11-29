// SPDX-License-Identifier: Apache-2.0
// What a public run proves, in the words the page uses for it.

import type { ClaimRecordJson, DeploymentRecord } from '../data/evidence';

export const CIRCUIT_LABEL: Readonly<Record<string, string>> = {
  deploy: 'Deploy contract',
  addIssuer: 'Register issuer',
  addAttestor: 'Register attestor',
  issueCertificateBatch: 'Issue certificates',
  attestMeterDay: 'Attest meter-day',
  claimDay: 'Claim day',
};

export type ProofItem = { readonly step: string; readonly block: number; readonly hash: string };

export type RunStats = {
  readonly transactions: number;
  readonly claims: number;
  /** Every claim spends 24 nullifiers, real or padding. */
  readonly nullifiers: number;
  readonly firstClaim: ClaimRecordJson | undefined;
};

export const proofItems = (record: DeploymentRecord): readonly ProofItem[] =>
  record.transactions.map((t) => ({ step: CIRCUIT_LABEL[t.circuit] ?? t.circuit, block: t.blockHeight, hash: t.txHash }));

export const runStats = (record: DeploymentRecord): RunStats => ({
  transactions: record.transactions.length,
  claims: record.claims.length,
  nullifiers: record.claims.length * 24,
  firstClaim: record.claims[0],
});
