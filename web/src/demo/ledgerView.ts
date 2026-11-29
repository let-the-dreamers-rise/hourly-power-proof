// SPDX-License-Identifier: Apache-2.0
//
// Everything the public ledger shows, turned into plain display rows. This is
// the complete public state of the contract: if it is not here, it is not on
// chain.

import type { Ledger } from '@hourmark/contract';
import { formatBps, localDate, pseudonym, toHex } from '@hourmark/sdk';
import { shortHex } from '../lib/format';

export type LedgerClaim = {
  readonly id: string;
  readonly claimant: string;
  readonly date: string;
  readonly match: string;
  readonly fullHours: string;
};

export type LedgerView = {
  readonly operator: string;
  readonly issuers: readonly string[];
  readonly attestors: readonly string[];
  readonly certificatesIssued: string;
  readonly certificateRoot: string;
  readonly meterDaysAttested: string;
  readonly meterDayRoot: string;
  readonly nullifiers: readonly string[];
  readonly claims: readonly LedgerClaim[];
};

const rootHex = (tree: Ledger['certificates']): string => shortHex(tree.root().field.toString(16).padStart(64, '0'), 12);

export const ledgerView = (ledger: Ledger): LedgerView => ({
  operator: pseudonym(ledger.operator, 'OP'),
  issuers: [...ledger.issuers].map((k) => pseudonym(k, 'IS')),
  attestors: [...ledger.attestors].map((k) => pseudonym(k, 'AT')),
  certificatesIssued: String(ledger.certificatesIssued),
  certificateRoot: rootHex(ledger.certificates),
  meterDaysAttested: String(ledger.meterDaysAttested),
  meterDayRoot: rootHex(ledger.meterDays),
  nullifiers: [...ledger.spent].map(([n]) => shortHex(n, 12)),
  claims: [...ledger.claims].map(([id, r]) => ({
    id: toHex(id),
    claimant: pseudonym(r.claimant),
    date: localDate(r.startHour),
    match: formatBps(r.matchBps),
    fullHours: String(r.fullHours),
  })),
});

export type LedgerField = keyof LedgerView;

/** Which fields differ between two views, to mark what a step changed. */
export const changedFields = (before: LedgerView | undefined, after: LedgerView): readonly LedgerField[] => {
  if (!before) return [];
  return (Object.keys(after) as LedgerField[]).filter((k) => JSON.stringify(before[k]) !== JSON.stringify(after[k]));
};
